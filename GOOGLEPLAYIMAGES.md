Prepare the Google Play store listing images for the current Android build of Tile School. Tile School is an educational sliding-tile puzzle with Animals and Cars themes. Players slide matching tiles together to reveal facts.

Use the current repository as the source of truth. Inspect art/icon.png, art/google-play-feature-1024x500.png, art/google-play/, and public/assets/triples/ for existing branding, screenshots, and game artwork. Keep the warm beige background, colorful tiles, and playful illustrations consistent with the game. Save the finished assets inside art/google-play-release/ so the existing files stay available.

Produce these files and screenshot sets:

1. play-icon.png

   - 512 × 512 px, 32-bit PNG with alpha, at most 1,024 KB.
   - Adapt the existing Tile School mark. Make it recognizable at small sizes and leave the corner mask and shadow to Google Play.

2. feature-graphic.png

   - 1024 × 500 px, opaque 24-bit RGB PNG.
   - Use existing game artwork to show the Animals and Cars themes. Keep the main artwork and any title near the center so they survive cropping.

3. phone/

   - Four screenshots at 1080 × 1920 px, 9:16.
   - In upload order, show Animals gameplay, Cars gameplay, a fact revealed after a match, and the theme picker.

4. 7-inch-tablet/ and 10-inch-tablet/

   - Four screenshots per folder, captured at the corresponding tablet size.
   - Use 1224 × 2176 px for 7-inch tablets and 1620 × 2880 px for 10-inch tablets. Both are 9:16.
   - Show both game themes and the tablet layout.

5. foldables/
   - Unfolded square inner screen at 1600 × 1600 px, 1:1.
   - Unfolded wide inner screen at 1600 × 1200 px, 4:3.
   - Folded outer portrait screen at 1200 × 1920 px, 10:16.

Run the current app and capture real screens. Use Android Emulator profiles for the phone, tablets, and foldables when available. If emulator capture is unavailable, report which images were captured using browser viewport emulation. Never generate mock gameplay or stretch an existing screenshot to fit another device size. Export screenshots as opaque RGB PNGs or JPEGs under 8 MB each. Keep browser chrome, device frames, promotional badges, and added captions out of the screenshots.

Verify every file’s dimensions, aspect ratio, format, transparency, and file size. Visually check that the board and controls fit. Include a short inventory with the recommended upload order and alt text of at most 140 characters per asset. If any asset cannot be captured or verified, identify it in the inventory. Leave the game source and Play Console listing untouched.
