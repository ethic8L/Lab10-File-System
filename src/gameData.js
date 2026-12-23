export function createInitialGameState() {
  return {
    version: 1,
    heroName: "Artemis",
    level: 5,
    experience: 1240,
    lastScreen: "hero",
    baseStats: {
      attack: 18,
      defense: 12,
      health: 100,
    },
    weapon: {
      id: "training-sword",
      name: "Training Sword",
      description: "A basic weapon for a new adventure.",
      attackBonus: 2,
      defenseBonus: 0,
      imageUri: null,
    },
  };
}

export function getWeaponBonuses(weapon) {
  return {
    attack: Number(weapon?.attackBonus) || 0,
    defense: Number(weapon?.defenseBonus) || 0,
  };
}

export function isValidGameState(data) {
  return Boolean(
    data &&
    typeof data === "object" &&
    data.version === 1 &&
    typeof data.heroName === "string" &&
    Number.isFinite(data.level) &&
    Number.isFinite(data.experience) &&
    data.baseStats &&
    Number.isFinite(data.baseStats.attack) &&
    Number.isFinite(data.baseStats.defense) &&
    Number.isFinite(data.baseStats.health) &&
    data.weapon &&
    typeof data.weapon.name === "string"
  );
}
