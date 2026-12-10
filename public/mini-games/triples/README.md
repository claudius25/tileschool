# Slide & Match

TileSchool opens Triples directly. The Angular shell loads this game in a sandboxed iframe with its own document, styles, and input handlers.

| File | Settings |
| --- | --- |
| `settings.js` → `rules` | Board size, move budget, minimum starting empty spaces, distance-based scoring, the black tile's gray-tile rule, shuffle sampling, color spacing, and drag threshold. |
| `settings.js` → `copy` | Title, interface labels, accessibility labels, and status messages. Keep any named placeholders such as `{limit}` and `{groups}` where you want their values inserted. |
| `tile-families.js` | Define six-digit hex swatches in `TILE_COLORS`, and set the Animal families' `tileColor` and `actor` filenames. A generated level uses at most one family per color. Put animal images in `public/assets/triples/animals/` and use a unique ID for each new family. |
| `car-families.js` | Define the Cars theme using the shared swatches and artwork from `public/assets/triples/cars/`. Cars and Animals share the same difficulty settings, and each tile in a family shows its main artwork. |
| `fruit-families.js` | Define the Fruit theme using the shared swatches and artwork from `public/assets/triples/fruit/`. |
| `facts.js` | Edit the on-screen facts for Animals, Cars, and Fruit. Find the concept name above its entry and keep the family ID as the key. Write `#key term#` to highlight it. The first sentence of every fact is automatically highlighted. |
| `theme.css` | Font import and families, font sizes, weights, gaps, margins, board width, colors, corners, active scale, and animation timings. |
| `game.js`, `game.css`, `index.html` | Game rules, presentation selectors, and page structure. |

## Game mechanics

- Select a tile and then tap or click an empty cell in the same row or column. Every cell along that line must be clear. Tapping another occupied movable tile changes the selection.
- During a drag, a translucent ghost follows the pointer while the real tile stays in its starting cell. Touch dragging finds the shortest legal route from the starting cell to the cell under your finger. It can turn through empty cells. Release on a reachable empty cell to move, or release over an invalid destination to cancel. Mouse dragging can trace a route through empty cells.
- By default, each cell traveled costs one move. Moves that exceed the remaining budget are blocked. Merging the final family wins, including on the last move. Running out of moves or legal slides before then ends the run.
- When all tiles of a family connect horizontally or vertically, they merge into one fixed gray tile. The black tile absorbs neighboring gray tiles for two extra moves each. It can also absorb a gray tile formed next to it by a merge.
- Regular uses 6 columns and 5 rows, nine groups of three, and a 90-move budget. Normal starts on a 6×6 board with a 100-move budget. With the default minimum of one empty space, a 6×6 board fits 11 groups of three or 8 groups of four. Harder uses four-tile groups on a 7×7 board. Hard introduces blocked cells and a golden diamond. Moving the black tile onto the diamond removes the extra move cost of absorbing gray tiles.

## Board editor playground

Open `/playground4` to edit the background, grid line color and thickness, tile width and height, and individual family colors. Each board has nine triples sampled from the roster, a flamingo pair, a jellyfish triple, one black tile, one fixed gray tile, and two empty cells. The flamingos merge when adjacent. Two jellyfish bond when adjacent and slide together if both have a clear route. A third connected jellyfish completes the merge. Reset board reshuffles the layout while keeping the current appearance.
