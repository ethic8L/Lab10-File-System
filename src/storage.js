import * as FileSystem from "expo-file-system/legacy";
import { createInitialGameState, isValidGameState } from "./gameData";

const SAVE_FILE = `${FileSystem.documentDirectory}game-progress.json`;

export async function saveGame(gameState) {
  try {
    const json = JSON.stringify(gameState, null, 2);
    await FileSystem.writeAsStringAsync(SAVE_FILE, json, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    return { ok: true, message: "Game progress successfully saved to game-progress.json." };
  } catch (error) {
    return { ok: false, message: `Could not save game: ${error.message}` };
  }
}

export async function loadGame() {
  try {
    const info = await FileSystem.getInfoAsync(SAVE_FILE);
    if (!info.exists) {
      return {
        ok: false,
        data: createInitialGameState(),
        message: "No save file found. A new game has been started.",
      };
    }

    const contents = await FileSystem.readAsStringAsync(SAVE_FILE, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    const parsed = JSON.parse(contents);

    if (!isValidGameState(parsed)) {
      return {
        ok: false,
        data: createInitialGameState(),
        message: "Save file has an invalid structure. A new game has been started.",
      };
    }

    // If the downloaded image was deleted, keep the weapon and show the placeholder.
    if (parsed.weapon.imageUri) {
      const imageInfo = await FileSystem.getInfoAsync(parsed.weapon.imageUri);
      if (!imageInfo.exists) parsed.weapon.imageUri = null;
    }

    return { ok: true, data: parsed, message: "Game progress successfully loaded." };
  } catch (error) {
    return {
      ok: false,
      data: createInitialGameState(),
      message: `Save file is missing or corrupted. A new game has been started. (${error.message})`,
    };
  }
}

export async function clearSave() {
  try {
    const info = await FileSystem.getInfoAsync(SAVE_FILE);
    if (info.exists) await FileSystem.deleteAsync(SAVE_FILE, { idempotent: true });
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error.message };
  }
}
