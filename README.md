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
