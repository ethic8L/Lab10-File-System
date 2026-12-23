# Lab 10 – Saving and Loading Files

React Native + Expo application demonstrating persistent game progress and downloading a weapon from a remote server.

## 1. Install dependencies

In the root of your Expo project, run:

```bash
npx expo install expo-file-system
```

The app imports the backwards-compatible API from `expo-file-system/legacy`.

## 2. Add the files

Copy `App.js` into the project root and copy the `src` folder into the project root. Replace the existing `App.js`.

Your project should look like this:

```text
Lab10-File-System/
├── App.js
├── src/
│   ├── gameData.js
│   ├── storage.js
│   └── weaponService.js
├── package.json
└── ...
```

## 3. Run

```bash
npx expo start
```

Open the app in Expo Go or an emulator.

## 4. Test the requirements

1. First launch: app starts even though no save file exists.
2. Tap **DOWNLOAD NEW WEAPON** while connected to the internet.
3. The app downloads weapon data from DummyJSON and its image, then stores them under the app's document directory.
4. Tap **SAVE GAME**.
5. Reload the app and tap **LOAD GAME**. The weapon and stats should remain.
6. Turn off internet and tap **DOWNLOAD NEW WEAPON**: a readable network error is displayed. The rest of the app continues to work.
7. The save file is `game-progress.json` in the app's document directory.
8. The downloaded weapon definition and image are stored in `weapons/weapon.json` and `weapons/remote-weapon.jpg`.
9. To test corrupted data, modify `game-progress.json` to invalid JSON using a development file inspector. The app catches the error and starts a new game.

## Notes

- Save data and downloaded files are stored in the app's private document directory.
- The demo endpoint is `https://dummyjson.com/products/1`. Its product response is used as remote sample data; the app converts it into a fictional game weapon.
- The image is downloaded only once. Subsequent requests reuse the local image.
- This is a lab demonstration, not a production game backend.
