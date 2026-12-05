import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

const SKIP_INTRO_KEY = 'triples.skipIntro';
const SKIP_INTRO_THRESHOLD = 5;
const RUN_KEY = 'triples.activeRun.v1';
const BEST_MOVES_KEY = 'triples.bestMoves.v1';
const EDITOR_KEY = 'triples.boardEditor.v1';
const HOLE_EDITOR_KEY = EDITOR_KEY + '.holes';
let initialFrameLoad = true;

@Component({
  selector: 'app-root',
  host: { '(window:message)': 'handleGameMessage($event)' },
  template: `
    <iframe
      #gameFrame
      [src]="gameUrl"
      (load)="restoreGame()"
      [title]="gameTitle"
      sandbox="allow-scripts"
    ></iframe>
  `,
  styles: `
    :host,
    iframe {
      display: block;
      width: 100%;
      height: 100%;
    }

    iframe {
      border: 0;
    }
  `,
})
export class TriplesPage {
  private readonly gameFrame = viewChild<ElementRef<HTMLIFrameElement>>('gameFrame');
  private readonly pagePath = window.location.pathname.replace(/\/$/, '');
  private readonly holePlayground = this.pagePath === '/playground2';
  private readonly boardEditor = this.holePlayground || this.pagePath === '/playground' || this.pagePath === '/playground4';
  private readonly editorKey = this.holePlayground ? HOLE_EDITOR_KEY : EDITOR_KEY;
  private readonly colorPlayground = this.pagePath === '/colorplayground';
  protected readonly gameTitle = this.colorPlayground ? 'Color Playground'
    : this.holePlayground ? 'Hole Playground'
    : this.boardEditor ? 'Board Editor Playground' : 'Slide & Match: Triples';
  protected readonly gameUrl = inject(DomSanitizer).bypassSecurityTrustResourceUrl(
    this.colorPlayground ? '/mini-games/triples/colorplayground.html'
      : this.holePlayground ? '/mini-games/triples/index.html?playground=holes'
      : this.boardEditor ? '/mini-games/triples/index.html?playground=board-editor'
      : this.mainGameUrl(),
  );

  private mainGameUrl(): string {
    return this.introSkipCount() >= SKIP_INTRO_THRESHOLD
      ? 'mini-games/triples/index.html?skipIntro=1'
      : 'mini-games/triples/index.html';
  }

  protected restoreGame(): void {
    if (this.colorPlayground) return;
    if (this.boardEditor) {
      let snapshot: string | null = null;
      try {
        snapshot = localStorage.getItem(this.editorKey);
      } catch {
        // Storage may be disabled.
      }
      this.gameFrame()?.nativeElement.contentWindow?.postMessage(
        { type: 'triples:restore-editor', snapshot }, '*',
      );
      return;
    }
    const navigation = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    const freshBoard = initialFrameLoad && navigation?.type === 'reload' &&
      new URL(navigation.name).pathname === window.location.pathname;
    initialFrameLoad = false;
    let snapshot: string | null = null;
    let bestMoves: string | null = null;
    let holeAppearance: string | null = null;
    try {
      snapshot = sessionStorage.getItem(RUN_KEY);
    } catch {
      // Storage may be disabled for this tab.
    }
    try {
      bestMoves = localStorage.getItem(BEST_MOVES_KEY);
      holeAppearance = localStorage.getItem(HOLE_EDITOR_KEY);
    } catch {
      // Play remains available without saved records.
    }
    this.gameFrame()?.nativeElement.contentWindow?.postMessage(
      { type: 'triples:restore-run', snapshot, freshBoard, bestMoves, holeAppearance }, '*',
    );
  }

  protected handleGameMessage(event: MessageEvent): void {
    if (this.colorPlayground) return;
    if (event.source !== this.gameFrame()?.nativeElement.contentWindow) return;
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
        sessionStorage.removeItem(RUN_KEY);
        window.location.reload();
      } else if (event.data === 'triples:skip-intro' || event.data === 'triples:complete-intro') {
        const count = event.data === 'triples:complete-intro'
          ? SKIP_INTRO_THRESHOLD
          : Math.min(this.introSkipCount() + 1, SKIP_INTRO_THRESHOLD);
        localStorage.setItem(SKIP_INTRO_KEY, String(count));
      } else if (event.data?.type === 'triples:save-run' &&
                 typeof event.data.snapshot === 'string' && event.data.snapshot.length < 16_384) {
        sessionStorage.setItem(RUN_KEY, event.data.snapshot);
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
      const saved = JSON.parse(localStorage.getItem(BEST_MOVES_KEY) ?? '{}');
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) scores = saved;
    } catch {
      // Start a new score table if the old one could not be read.
    }
    const previous = scores[difficulty];
    if (typeof previous !== 'number' || !Number.isSafeInteger(previous) || previous < 2 || moves < previous) {
      scores[difficulty] = moves;
      localStorage.setItem(BEST_MOVES_KEY, JSON.stringify(scores));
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
