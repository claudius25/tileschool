import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { HOME_DOODLES } from './home-doodles';

const SKIP_INTRO_KEY = 'triples.skipIntro';
const SKIP_INTRO_THRESHOLD = 5;
const RUN_KEY = 'triples.activeRun.v1';
const BEST_MOVES_KEY = 'triples.bestMoves.v1';
const EDITOR_KEY = 'triples.boardEditor.v1';
const HOLE_EDITOR_KEY = EDITOR_KEY + '.holes';
type TileDomain = 'animals' | 'cars' | 'fruit';
let initialFrameLoad = true;

@Component({
  selector: 'app-root',
  host: { '(window:message)': 'handleGameMessage($event)' },
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class TriplesPage {
  private readonly gameFrame = viewChild<ElementRef<HTMLIFrameElement>>('gameFrame');
  private readonly wallpaper = viewChild<ElementRef<HTMLDivElement>>('wallpaper');
  private readonly pagePath = window.location.pathname.replace(/\/$/, '');
  private readonly hasHome = this.pagePath === '';
  protected readonly homeVisible = signal(this.hasHome);
  protected readonly doodleLayout = signal<{ spacing: number; columns: number; items: string[] }>({
    spacing: 48, columns: 1, items: [],
  });
  protected readonly savedMoves = signal<number | null>(null);
  protected readonly bestMoves = signal<number | null>(null);
  private startMode: 'new' | 'resume' | null = null;
  private startDomain: TileDomain | null = null;
  private readonly holePlayground = this.pagePath === '/playground2';
  private readonly canvasPlayground = this.pagePath === '/playground3';
  private readonly linesPage = this.pagePath === '/lines';
  private readonly gameStorageSuffix = this.linesPage ? '.lines' : this.canvasPlayground ? '.canvas2d' : '';
  private readonly runKey = RUN_KEY + this.gameStorageSuffix;
  private readonly bestMovesKey = BEST_MOVES_KEY + this.gameStorageSuffix;
  private readonly fourthPlayground = this.pagePath === '/playground4';
  private readonly fifthPlayground = this.pagePath === '/playground5';
  private readonly factPlayground = this.pagePath === '/playground6';
  private readonly factsPage = this.pagePath === '/facts';
  private readonly settingsPreview = this.pagePath === '/settings';
  private readonly boardEditor = this.holePlayground || this.fourthPlayground || this.pagePath === '/playground';
  private readonly editorKey = this.holePlayground ? HOLE_EDITOR_KEY
    : this.fourthPlayground ? EDITOR_KEY + '.outlined' : EDITOR_KEY;
  private readonly colorPlayground = this.pagePath === '/colorplayground';
  protected readonly gameTitle = this.colorPlayground ? 'Color Playground'
    : this.fifthPlayground ? 'Black Tile Animation Playground'
    : this.factPlayground ? 'Description Playground'
    : this.factsPage ? 'Explore Facts'
    : this.settingsPreview ? 'Tile School Settings Preview'
    : this.linesPage ? 'Tile School Lines'
    : this.holePlayground ? 'Hole Playground'
    : this.canvasPlayground ? 'Triples Canvas 2D Playground'
    : this.boardEditor ? 'Board Editor Playground' : 'Slide & Match: Triples';
  protected readonly gameUrl = inject(DomSanitizer).bypassSecurityTrustResourceUrl(
    this.colorPlayground ? '/mini-games/triples/colorplayground.html'
      : this.fifthPlayground ? '/mini-games/triples/animation-playground.html'
      : this.factPlayground ? '/mini-games/triples/index.html?playground=facts'
      : this.factsPage ? '/mini-games/triples/facts.html'
      : this.settingsPreview ? 'mini-games/triples/index.html?skipIntro=1&home=1'
      : this.linesPage ? 'mini-games/triples/index.html?lines=1&skipIntro=1&home=1'
      : this.holePlayground ? '/mini-games/triples/index.html?playground=holes'
      : this.canvasPlayground ? '/mini-games/triples/index.html?playground=canvas2d'
      : this.fourthPlayground ? '/mini-games/triples/index.html?playground=board-editor-4'
      : this.boardEditor ? '/mini-games/triples/index.html?playground=board-editor'
      : this.hasHome ? 'mini-games/triples/index.html?home=1&skipIntro=1'
      : this.mainGameUrl(),
  );

  constructor() {
    if (this.hasHome) this.refreshHome();
    effect(onCleanup => {
      const wallpaper = this.wallpaper()?.nativeElement;
      if (!wallpaper) return;
      const observer = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        const spacing = Math.round(Math.min(58, Math.max(43, width * .095)));
        const columns = Math.ceil(width / spacing);
        const rows = Math.ceil(height / spacing);
        const items = Array.from({ length: columns * rows }, (_, index) =>
          HOME_DOODLES[(index * 37) % HOME_DOODLES.length]);
        this.doodleLayout.set({ spacing, columns, items });
      });
      observer.observe(wallpaper);
      onCleanup(() => observer.disconnect());
    });
  }

  protected dismissThemePicker(event: MouseEvent, dialog: HTMLDialogElement): void {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom) {
      dialog.close();
    }
  }

  protected startNewGame(domain: TileDomain, dialog: HTMLDialogElement): void {
    dialog.close();
    this.startMode = 'new';
    this.startDomain = domain;
    this.homeVisible.set(false);
  }

  protected resumeGame(): void {
    if (this.savedMoves() === null) return;
    this.startMode = 'resume';
    this.homeVisible.set(false);
  }

  private refreshHome(): void {
    try {
      const saved = JSON.parse(sessionStorage.getItem(this.runKey) ?? 'null');
      this.savedMoves.set(
        !saved?.result && Number.isSafeInteger(saved?.moves) && saved.moves >= 0 ? saved.moves : null,
      );
    } catch {
      this.savedMoves.set(null);
    }
    try {
      const records = JSON.parse(localStorage.getItem(this.bestMovesKey) ?? '{}');
      let best = Infinity;
      if (records && typeof records === 'object' && !Array.isArray(records)) {
        for (const value of Object.values(records)) {
          if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 2) {
            best = Math.min(best, value);
          }
        }
      }
      this.bestMoves.set(Number.isFinite(best) ? best : null);
    } catch {
      this.bestMoves.set(null);
    }
  }

  private mainGameUrl(): string {
    return this.introSkipCount() >= SKIP_INTRO_THRESHOLD
      ? 'mini-games/triples/index.html?skipIntro=1'
      : 'mini-games/triples/index.html';
  }

  protected restoreEditor(): void {
    if (!this.boardEditor) return;
    let snapshot: string | null = null;
    try {
      snapshot = localStorage.getItem(this.editorKey);
    } catch {
      // Storage may be disabled.
    }
    this.gameFrame()?.nativeElement.contentWindow?.postMessage(
      { type: 'triples:restore-editor', snapshot }, '*',
    );
  }

  private restoreGame(): void {
    const navigation = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    const freshBoard = this.startMode ? this.startMode === 'new'
      : initialFrameLoad && navigation?.type === 'reload' &&
        new URL(navigation.name).pathname === window.location.pathname;
    const domain = this.startDomain;
    this.startMode = null;
    this.startDomain = null;
    initialFrameLoad = false;
    let snapshot: string | null = null;
    let bestMoves: string | null = null;
    let holeAppearance: string | null = null;
    try {
      snapshot = sessionStorage.getItem(this.runKey);
    } catch {
      // Storage may be disabled for this tab.
    }
    try {
      bestMoves = localStorage.getItem(this.bestMovesKey);
      holeAppearance = localStorage.getItem(HOLE_EDITOR_KEY);
    } catch {
      // Play remains available without saved records.
    }
    this.gameFrame()?.nativeElement.contentWindow?.postMessage(
      { type: 'triples:restore-run', snapshot, freshBoard, domain, bestMoves, holeAppearance }, '*',
    );
  }

  protected handleGameMessage(event: MessageEvent): void {
    if (this.colorPlayground) return;
    if (event.source !== this.gameFrame()?.nativeElement.contentWindow) return;
    if (this.factsPage) {
      if (event.data === 'tileschool:facts-home') window.location.assign('/');
      return;
    }
    if (!this.boardEditor && event.data === 'triples:ready') {
      this.restoreGame();
      return;
    }
    if ((this.settingsPreview || this.linesPage) && event.data === 'triples:home') {
      window.location.assign('/');
      return;
    }
    if (this.hasHome && event.data === 'triples:home') {
      this.refreshHome();
      this.homeVisible.set(true);
      return;
    }
    if (this.boardEditor) {
      if (event.data?.type === 'triples:save-editor' &&
          typeof event.data.snapshot === 'string' && event.data.snapshot.length < 4096) {
        try {
          localStorage.setItem(this.editorKey, event.data.snapshot);
        } catch {
          // The editor still works when storage is unavailable.
        }
      }
      return;
    }
    try {
      if (event.data === 'triples:reset-storage') {
        localStorage.removeItem(SKIP_INTRO_KEY);
        sessionStorage.removeItem(this.runKey);
        window.location.reload();
      } else if (event.data === 'triples:skip-intro' || event.data === 'triples:complete-intro') {
        const count = event.data === 'triples:complete-intro'
          ? SKIP_INTRO_THRESHOLD
          : Math.min(this.introSkipCount() + 1, SKIP_INTRO_THRESHOLD);
        localStorage.setItem(SKIP_INTRO_KEY, String(count));
      } else if (event.data?.type === 'triples:save-run' &&
                 typeof event.data.snapshot === 'string' && event.data.snapshot.length < 16_384) {
        sessionStorage.setItem(this.runKey, event.data.snapshot);
      } else if (event.data?.type === 'triples:record-best-moves') {
        this.recordBestMoves(event.data.difficulty, event.data.moves);
      }
    } catch {
      // The game still opens when browser storage is unavailable.
    }
  }

  private recordBestMoves(difficulty: unknown, moves: unknown): void {
    if (typeof difficulty !== 'string' || !/^[a-z][a-z-]{0,31}$/.test(difficulty) ||
        typeof moves !== 'number' || !Number.isSafeInteger(moves) || moves < 2) return;
    let scores: Record<string, unknown> = {};
    try {
      const saved = JSON.parse(localStorage.getItem(this.bestMovesKey) ?? '{}');
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) scores = saved;
    } catch {
      // Start a new score table if the old one could not be read.
    }
    const previous = scores[difficulty];
    if (typeof previous !== 'number' || !Number.isSafeInteger(previous) || previous < 2 || moves < previous) {
      scores[difficulty] = moves;
      localStorage.setItem(this.bestMovesKey, JSON.stringify(scores));
    }
  }

  private introSkipCount(): number {
    try {
      return Number(localStorage.getItem(SKIP_INTRO_KEY)) || 0;
    } catch {
      return 0;
    }
  }
}
