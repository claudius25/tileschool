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

The default 6×6 board fits 11 families in 3-tile mode and 8 in 4-tile mode. Changing Group size starts a fresh board. After reserving a black tile and the configured minimum empty spaces, the game fits as many complete families as possible. Any remaining spaces stay empty. A slide that would exceed the move budget is blocked. Completing the final group on the last move wins.
