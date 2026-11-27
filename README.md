# TileSchool

TileSchool is an Angular app that opens the Triples game directly. The game runs in a sandboxed frame, with its source in `public/mini-games/triples` and its organ artwork in `public/assets/triples/organs`.

## Web

Run `npm ci` and then `npm start`. For a production build, run `npm run build`. Capacitor uses `dist/tileschool/browser` as its web directory.

## Mobile

Run `npm run mobile:sync` after changing the web code. Use `npm run android:open` to open Android Studio or `npm run ios:open` to open Xcode on macOS.

If generating the platform directories from scratch, run `npm run build`, `npx cap add android`, and `npx cap add ios`. Use macOS with Xcode to build and sign the iOS app.

The initial application ID is `com.tileschool.game`. Set the desired application ID before publishing.
