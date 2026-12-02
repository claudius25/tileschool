# Slide & Match

TileSchool opens Triples directly. The Angular shell loads this game in a sandboxed iframe with its own document, styles, and input handlers.

| File | Settings |
| --- | --- |
| `settings.js` → `rules` | Board size, move budget, minimum starting empty spaces, distance-based scoring, the black tile's gray-tile rule, shuffle sampling, color spacing, and drag threshold. |
| `settings.js` → `copy` | Title, interface labels, accessibility labels, and status messages. Keep any named placeholders such as `{limit}` and `{groups}` where you want their values inserted. |
| `organ-statements.js` | Edit the `facts` list under each organ to change its in-game statements. Each entry includes the organ name, a color, and an artwork filename. Use unique IDs and six-digit hex colors. Use `\n` to break a tile label across lines. |
| `settings.js` → `art` | Black and gray tile colors. |
| `theme.css` | Font import and families, font sizes, weights, gaps, margins, board width, colors, corners, active scale, and animation timings. |
| `game.js`, `game.css`, `index.html` | Game rules, presentation selectors, and page structure. |

## Game mechanics

- Select a tile and then tap or click an empty cell in the same row or column. Every cell along that line must be clear. Tapping another occupied movable tile changes the selection.
- During a drag, a translucent ghost follows the pointer while the real tile stays in its starting cell. Touch dragging finds the shortest legal route from the starting cell to the cell under your finger. It can turn through empty cells. Release on a reachable empty cell to move, or release over an invalid destination to cancel. Mouse dragging can trace a route through empty cells.
- By default, each cell traveled costs one move. Moves that exceed the remaining budget are blocked. Merging the final family wins, including on the last move. Running out of moves or legal slides before then ends the run.
- When all tiles of a family connect horizontally or vertically, they merge into one fixed gray tile. The black tile absorbs neighboring gray tiles for two extra moves each. It can also absorb a gray tile formed next to it by a merge.
- Regular uses 7 columns and 5 rows, 11 groups of three, and a 90-move budget. Normal starts on a 6×6 board with a 100-move budget. With the default minimum of one empty space, a 6×6 board fits 11 groups of three or 8 groups of four. Harder uses four-tile groups on a 7×7 board. Hard introduces blocked cells and a golden diamond. Moving the black tile onto the diamond removes the extra move cost of absorbing gray tiles.

## Playground

Run `npm start` and open `/playground`. The fixed 6×6 layout starts with three blue tiles, three purple tiles, one red tile, one black tile, and three yellow tiles named Fattie, Shorty, and Tallie. Fattie is wide and thick, Shorty has half a cell's width and length, and Tallie is narrow and tall. The yellow tiles share the standard movement and matching rules. It has no move limit, and you can keep playing after merging families to test black-tile absorption. **Reset board** restores the starting layout.

With WebGL 2, the selected tile lifts and animated rays rise in circular walls around the selected family's grid cells. During a drag, a translucent 3D ghost follows the pointer while the real tile stays raised over its starting cell. A valid drop animates the real tile along the highlighted route. Selecting a tile and tapping a clear destination animates a straight slide. **Free camera** lets you drag to orbit and scroll or pinch to zoom. It pauses tile moves until you return to the play view. The playground uses the standard board if WebGL 2 is unavailable.

The starting layout includes a square black hole at row 3, column 6 and two perpendicular fences along the top and right edges of the red tile's starting cell. To move these obstacles, edit `playground.holes` and `playground.edges` in `settings.js`. Cell indices start at zero and run left to right, top to bottom. `holes: [14]` blocks cell 14. `edges: [{ from: 7, to: 8, kind: 'fence' }]` blocks crossing between cells 7 and 8 in either direction. Use `river` for a water barrier with the same crossing rule.

## Math notebook playground

Open `/playground2` for a graph-paper version of the 6-by-6 HTML board. It uses the same starting pieces, with flat marker fills and an ink outline for selection. Tap or drag to move, and use **Reset board** to return to the starting layout.

Image-backed cells use a `texture` filename in the `notebookPieces` layout in `game.js`. Set a texture by color in `notebookFamilyTextures` to apply it to every cell of that color. Add images under `public/assets/triples/textures/`. The lime sample starts at row 5, column 1 and moves with its texture.

## Color blocks playground

Open `/playground3` for a flat HTML board with a grainy color-block palette and black seams. It uses all 11 families, one black tile, and two empty cells. Reset board shuffles a fresh layout. The palette lives in `colorBlockPalette` in `game.js` and the paper styling is in `color-blocks.css`.

## Board editor playground

Open `/playground4` to play all 11 families while editing the background, grid line color and thickness, tile width and height, and individual family colors. The sliders apply immediately, and their minus and plus buttons change one pixel at a time. The board starts with nine triples, one circular Heart pair, three diamond-shaped Spleen tiles at 80% size, one black tile, one fixed gray tile, and two empty cells. The two Heart tiles merge into a fixed gray circle when adjacent. Two Spleen diamonds bond when adjacent and slide together without rotating, provided both have a clear route. When a third diamond connects, the group merges into one fixed gray diamond. Merges use a short slide and color transition. Reset board reshuffles the layout while keeping the current appearance.
