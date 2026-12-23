import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  createInitialGameState,
  getWeaponBonuses,
} from "./src/gameData";
import {
  loadGame,
  saveGame,
  clearSave,
} from "./src/storage";
import { downloadNewWeapon } from "./src/weaponService";

export default function App() {
  const [game, setGame] = useState(createInitialGameState());
  const [status, setStatus] = useState("New game. No save file has been created yet.");
  const [busy, setBusy] = useState(false);
  const [loadedOnce, setLoadedOnce] = useState(false);

  useEffect(() => {
    // First launch is allowed: if there is no save file, start a new game.
    (async () => {
      const result = await loadGame();
      if (result.ok) {
        setGame(result.data);
        setStatus("Save loaded automatically.");
      } else {
        setGame(createInitialGameState());
        setStatus(result.message);
      }
      setLoadedOnce(true);
    })();
  }, []);

  const runAction = async (action, callback) => {
    if (busy) return;
    setBusy(true);
    try {
      await callback();
    } catch (error) {
      setStatus(`${action} failed: ${error.message || "Unknown error"}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSave = () =>
    runAction("Save", async () => {
      const result = await saveGame(game);
      setStatus(result.message);
    });

  const handleLoad = () =>
    runAction("Load", async () => {
      const result = await loadGame();
      if (result.ok) {
        setGame(result.data);
        setStatus(result.message);
      } else {
        setStatus(result.message);
      }
    });

  const handleDownloadWeapon = () =>
    runAction("Weapon download", async () => {
      const result = await downloadNewWeapon();
      if (result.ok) {
        const updated = {
          ...game,
          weapon: result.weapon,
          lastScreen: "hero",
        };
        setGame(updated);
        const saved = await saveGame(updated);
        setStatus(`${result.message} ${saved.ok ? "Game progress saved." : saved.message}`);
      } else {
        setStatus(result.message);
      }
    });

  const handleReset = () =>
    runAction("Reset", async () => {
      await clearSave();
      setGame(createInitialGameState());
      setStatus("Save file removed. A new game is ready.");
    });

  const bonuses = getWeaponBonuses(game.weapon);
  const totalAttack = game.baseStats.attack + bonuses.attack;
  const totalDefense = game.baseStats.defense + bonuses.defense;

  if (!loadedOnce) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#9b87f5" />
        <Text style={styles.loadingText}>Loading game...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>LABORATORY 10</Text>
          <Text style={styles.title}>HERO SAVE SYSTEM</Text>
          <Text style={styles.subtitle}>Saving and loading game progress</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>YOUR HERO</Text>
            <View style={styles.levelPill}>
              <Text style={styles.levelText}>LEVEL {game.level}</Text>
            </View>
          </View>
          <Text style={styles.heroName}>{game.heroName}</Text>
          <Text style={styles.muted}>Experience points: {game.experience}</Text>
          <View style={styles.statsGrid}>
            <Stat label="ATTACK" value={totalAttack} />
            <Stat label="DEFENSE" value={totalDefense} />
            <Stat label="HEALTH" value={game.baseStats.health} />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>CURRENT WEAPON</Text>
          <View style={styles.weaponRow}>
            {game.weapon?.imageUri ? (
              <Image source={{ uri: game.weapon.imageUri }} style={styles.weaponImage} />
            ) : (
              <View style={styles.weaponPlaceholder}>
                <Text style={styles.weaponEmoji}>⚔️</Text>
              </View>
            )}
            <View style={styles.weaponInfo}>
              <Text style={styles.weaponName}>{game.weapon?.name || "Training Sword"}</Text>
              <Text style={styles.muted}>{game.weapon?.description || "Your starting weapon."}</Text>
              <Text style={styles.weaponBonus}>
                ATK +{game.weapon?.attackBonus || 0}  ·  DEF +{game.weapon?.defenseBonus || 0}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.button, styles.purpleButton]}
            onPress={handleDownloadWeapon}
            disabled={busy}
          >
            <Text style={styles.buttonText}>DOWNLOAD NEW WEAPON</Text>
          </TouchableOpacity>
          <Text style={styles.smallNote}>
            Downloads weapon data from a remote demo API and stores its image locally.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>SAVE / LOAD MENU</Text>
          <Text style={styles.muted}>Current screen: {game.lastScreen}</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.greenButton, styles.halfButton]}
              onPress={handleSave}
              disabled={busy}
            >
              <Text style={styles.buttonText}>SAVE GAME</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.blueButton, styles.halfButton]}
              onPress={handleLoad}
              disabled={busy}
            >
              <Text style={styles.buttonText}>LOAD GAME</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleReset}
            disabled={busy}
          >
            <Text style={styles.buttonText}>DELETE SAVE / NEW GAME</Text>
          </TouchableOpacity>
          {busy ? <ActivityIndicator color="#9b87f5" style={{ marginTop: 12 }} /> : null}
        </View>

        <View style={styles.statusCard}>
          <Text style={styles.sectionTitle}>OPERATION STATUS</Text>
          <Text style={styles.statusText}>{status}</Text>
        </View>

        <Text style={styles.footer}>Expo · React Native · expo-file-system</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#10111b" },
  centered: { flex: 1, backgroundColor: "#10111b", alignItems: "center", justifyContent: "center" },
  loadingText: { color: "#c5c6d6", marginTop: 12 },
  container: { padding: 18, paddingBottom: 36 },
  header: { marginTop: 14, marginBottom: 20 },
  eyebrow: { color: "#9b87f5", fontSize: 11, fontWeight: "800", letterSpacing: 2 },
  title: { color: "#fff", fontSize: 27, fontWeight: "900", marginTop: 5 },
  subtitle: { color: "#a6a8bb", marginTop: 5, fontSize: 13 },
  card: { backgroundColor: "#1b1d2b", borderRadius: 18, padding: 17, marginBottom: 14, borderWidth: 1, borderColor: "#292c40" },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { color: "#aeb0c4", fontSize: 11, fontWeight: "800", letterSpacing: 1.4, marginBottom: 12 },
  levelPill: { backgroundColor: "#30294f", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  levelText: { color: "#c9bcff", fontSize: 10, fontWeight: "800" },
  heroName: { color: "#fff", fontSize: 23, fontWeight: "800", marginBottom: 3 },
  muted: { color: "#9da0b4", fontSize: 12, lineHeight: 18 },
  statsGrid: { flexDirection: "row", marginTop: 17, gap: 9 },
  statBox: { flex: 1, backgroundColor: "#25283a", padding: 12, borderRadius: 12, alignItems: "center" },
  statValue: { color: "#fff", fontSize: 21, fontWeight: "900" },
  statLabel: { color: "#9699ae", fontSize: 9, fontWeight: "800", marginTop: 4, letterSpacing: 1 },
  weaponRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  weaponImage: { width: 82, height: 82, borderRadius: 13, backgroundColor: "#292c40" },
  weaponPlaceholder: { width: 82, height: 82, borderRadius: 13, backgroundColor: "#292c40", alignItems: "center", justifyContent: "center" },
  weaponEmoji: { fontSize: 36 },
  weaponInfo: { flex: 1, marginLeft: 13 },
  weaponName: { color: "#fff", fontSize: 17, fontWeight: "800", marginBottom: 4 },
  weaponBonus: { color: "#b9aaff", fontSize: 11, fontWeight: "800", marginTop: 7 },
  button: { minHeight: 46, borderRadius: 11, alignItems: "center", justifyContent: "center", paddingHorizontal: 12, marginTop: 10 },
  purpleButton: { backgroundColor: "#7258dc" },
  greenButton: { backgroundColor: "#238b68" },
  blueButton: { backgroundColor: "#3569b8" },
  secondaryButton: { backgroundColor: "#34374b" },
  buttonText: { color: "#fff", fontSize: 11, fontWeight: "900", letterSpacing: 0.6 },
  buttonRow: { flexDirection: "row", gap: 10, marginTop: 5 },
  halfButton: { flex: 1 },
  smallNote: { color: "#777b91", fontSize: 10, lineHeight: 15, marginTop: 9 },
  statusCard: { backgroundColor: "#222437", borderRadius: 14, padding: 16, borderLeftWidth: 3, borderLeftColor: "#9b87f5" },
  statusText: { color: "#d7d8e5", fontSize: 12, lineHeight: 19 },
  footer: { color: "#55596e", textAlign: "center", fontSize: 10, marginTop: 20 },
});
