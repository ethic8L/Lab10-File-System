import * as FileSystem from "expo-file-system/legacy";

// Demo remote API. It returns a product with a title, description and image.
// The response is converted into game weapon data for this laboratory.
const REMOTE_WEAPON_URL = "https://dummyjson.com/products/1";

export async function downloadNewWeapon() {
  try {
    const response = await fetch(REMOTE_WEAPON_URL);
    if (!response.ok) {
      throw new Error(`Server returned HTTP ${response.status}`);
    }

    const product = await response.json();
    if (!product || !product.title || !product.thumbnail) {
      throw new Error("The server response does not contain weapon data and an image.");
    }

    const imageFolder = `${FileSystem.documentDirectory}weapons/`;
    await FileSystem.makeDirectoryAsync(imageFolder, { intermediates: true });

    const imageUri = `${imageFolder}remote-weapon.jpg`;
    const imageInfo = await FileSystem.getInfoAsync(imageUri);

    // Reuse the local image after the first successful download.
    if (!imageInfo.exists) {
      const imageDownload = await FileSystem.downloadAsync(product.thumbnail, imageUri);
      if (imageDownload.status < 200 || imageDownload.status >= 300) {
        throw new Error(`Image download failed with HTTP ${imageDownload.status}`);
      }
    }

    const weapon = {
      id: `remote-${product.id}`,
      name: "Crimson Relic",
      description: product.description || "A weapon downloaded from the remote server.",
      attackBonus: 12,
      defenseBonus: 4,
      imageUri,
      source: REMOTE_WEAPON_URL,
      downloadedAt: new Date().toISOString(),
    };

    // Save the weapon definition as a separate local JSON file as well.
    const weaponFile = `${imageFolder}weapon.json`;
    await FileSystem.writeAsStringAsync(weaponFile, JSON.stringify(weapon, null, 2), {
      encoding: FileSystem.EncodingType.UTF8,
    });

    return {
      ok: true,
      weapon,
      message: "New weapon and image downloaded and stored locally.",
    };
  } catch (error) {
    return {
      ok: false,
      message: `Could not download weapon. Check your internet connection and try again. Details: ${error.message}`,
    };
  }
}
