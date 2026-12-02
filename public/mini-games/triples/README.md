# Slide & Match

TileSchool opens Triples directly. The Angular shell loads this game in a sandboxed iframe with its own document, styles, and input handlers.

| File | Settings |
| --- | --- |
| `settings.js` → `rules` | Board size, move budget, minimum starting empty spaces, distance-based scoring, the black tile's gray-tile rule, shuffle sampling, color spacing, and drag threshold. |
| `settings.js` → `copy` | Title, interface labels, accessibility labels, and status messages. Keep any named placeholders such as `{limit}` and `{groups}` where you want their values inserted. |
| `tile-families.js` | Define six-digit hex swatches in `TILE_COLORS`. Set each family's `tileColor` and optional `canvasColor` to a swatch, and edit its `actor` filename and `facts` in the same entry. Put animal images in `public/assets/triples/animals/` and use a unique ID for each new family. |
| `theme.css` | Font import and families, font sizes, weights, gaps, margins, board width, colors, corners, active scale, and animation timings. |
| `game.js`, `game.css`, `index.html` | Game rules, presentation selectors, and page structure. |

## Game mechanics

- Select a tile and then tap or click an empty cell in the same row or column. Every cell along that line must be clear. Tapping another occupied movable tile changes the selection.
- During a drag, a translucent ghost follows the pointer while the real tile stays in its starting cell. Touch dragging finds the shortest legal route from the starting cell to the cell under your finger. It can turn through empty cells. Release on a reachable empty cell to move, or release over an invalid destination to cancel. Mouse dragging can trace a route through empty cells.
- By default, each cell traveled costs one move. Moves that exceed the remaining budget are blocked. Merging the final family wins, including on the last move. Running out of moves or legal slides before then ends the run.
- When all tiles of a family connect horizontally or vertically, they merge into one fixed gray tile. The black tile absorbs neighboring gray tiles for two extra moves each. It can also absorb a gray tile formed next to it by a merge.
- Regular uses 6 columns and 5 rows, nine groups of three, and a 90-move budget. Normal starts on a 6×6 board with a 100-move budget. With the default minimum of one empty space, a 6×6 board fits 11 groups of three or 8 groups of four. Harder uses four-tile groups on a 7×7 board. Hard introduces blocked cells and a golden diamond. Moving the black tile onto the diamond removes the extra move cost of absorbing gray tiles.

## Playground

Run `npm start` and open `/playground`. The fixed 6×6 layout starts with three blue tiles, three purple tiles, one red tile, one black tile, and three yellow tiles named Fattie, Shorty, and Tallie. Fattie is wide and thick, Shorty has half a cell's width and length, and Tallie is narrow and tall. The yellow tiles share the standard movement and matching rules. It has no move limit, and you can keep playing after merging families to test black-tile absorption. **Reset board** restores the starting layout.

With WebGL 2, the selected tile lifts and animated rays rise in circular walls around the selected family's grid cells. During a drag, a translucent 3D ghost follows the pointer while the real tile stays raised over its starting cell. A valid drop animates the real tile along the highlighted route. Selecting a tile and tapping a clear destination animates a straight slide. **Free camera** lets you drag to orbit and scroll or pinch to zoom. It pauses tile moves until you return to the play view. The playground uses the standard board if WebGL 2 is unavailable.

The starting layout includes a square black hole at row 3, column 6 and two perpendicular fences along the top and right edges of the red tile's starting cell. To move these obstacles, edit `playground.holes` and `playground.edges` in `settings.js`. Cell indices start at zero and run left to right, top to bottom. `holes: [14]` blocks cell 14. `edges: [{ from: 7, to: 8, kind: 'fence' }]` blocks crossing between cells 7 and 8 in either direction. Use `river` for a water barrier with the same crossing rule.

## Math notebook playground

Open `/playground2` for a graph-paper version of the 6-by-6 HTML board. It uses the same starting pieces, with flat marker fills and an ink outline for selection. Tap or drag to move, and use **Reset board** to return to the starting layout.

Image-backed cells use a `texture` filename in the `notebookPieces` layout in `game.js`. Set a texture by color in `notebookFamilyTextures` to apply it to every cell of that color. Add images under `public/assets/triples/textures/`. The lime sample starts at row 5, column 1 and moves with its texture.

## Color blocks playground

Open `/playground3` for a flat HTML board with a grainy color-block palette and black seams. Each board uses 11 families from the full roster, one black tile, and two empty cells. Reset board shuffles a fresh layout. Edit each family's `colorBlockColor` in `tile-families.js`. The paper styling is in `color-blocks.css`.

## Board editor playground

Open `/playground4` to edit the background, grid line color and thickness, tile width and height, and individual family colors. Each board has nine triples sampled from the roster, a flamingo pair, a jellyfish triple, one black tile, one fixed gray tile, and two empty cells. The flamingos merge when adjacent. Two jellyfish bond when adjacent and slide together if both have a clear route. A third connected jellyfish completes the merge. Reset board reshuffles the layout while keeping the current appearance.
