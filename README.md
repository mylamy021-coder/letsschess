# Chess Academy
Offline chess lessons, practice and Stockfish play. Needs Node 20.

- `npm install`, then `npm run dev` (development) or `npm run build`.
- APK: push to `main`, open Actions > Build APK, download the artifact. No Android Studio needed.
- Local Android project (needs JDK 17 and Android SDK): `npx cap add android && npx cap sync`.
- New lesson/opening/gambit: add one JSON file under `content/`. Add variations in its `variations` array (full line from the start).
- Bot strength and default settings: `src/config.js`.
- Stockfish is GPLv3: keep this source public and include its licence if you share the APK.

## Not yet included
The rest of the opening/gambit list, tactics, mates and endgames, other practice formats, drag-and-drop, animation, sound, redo, FEN/PGN import, custom icon/splash, signed release build.
Threefold and fifty-move draws end the game automatically, so fivefold and 75-move are never reached.
