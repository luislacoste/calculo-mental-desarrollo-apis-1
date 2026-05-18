import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../constants/theme';
import { DIFFICULTIES, GAME_MODES, ROUNDS_OPTIONS } from '../constants/game';
import Button from '../components/Button';

export default function GameConfigScreen({ navigation }) {
  const [difficulty, setDifficulty] = useState('easy');
  const [mode, setMode] = useState('classic');
  const [rounds, setRounds] = useState(10);

  const startGame = () => {
    navigation.navigate('Game', { difficulty, mode, rounds });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.sectionTitle}>Modo de Juego</Text>
        <View style={styles.grid}>
          {Object.values(GAME_MODES).map((gm) => (
            <TouchableOpacity
              key={gm.key}
              style={[
                styles.modeCard,
                mode === gm.key && styles.modeCardSelected,
              ]}
              onPress={() => setMode(gm.key)}
              activeOpacity={0.7}
            >
              <Text style={styles.modeIcon}>{gm.icon}</Text>
              <Text
                style={[
                  styles.modeLabel,
                  mode === gm.key && styles.modeLabelSelected,
                ]}
              >
                {gm.label}
              </Text>
              <Text style={styles.modeDesc}>{gm.description}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Dificultad</Text>
        <View style={styles.diffRow}>
          {Object.entries(DIFFICULTIES).map(([key, d]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.diffCard,
                { borderColor: d.color },
                difficulty === key && { backgroundColor: d.color },
              ]}
              onPress={() => setDifficulty(key)}
              activeOpacity={0.7}
            >
              <Text style={styles.diffEmoji}>{d.emoji}</Text>
              <Text
                style={[
                  styles.diffLabel,
                  difficulty === key && { color: '#FFF' },
                ]}
              >
                {d.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {mode !== 'timeAttack' && (
          <>
            <Text style={styles.sectionTitle}>Cantidad de Preguntas</Text>
            <View style={styles.roundsRow}>
              {ROUNDS_OPTIONS.map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.roundBtn,
                    rounds === r && styles.roundBtnSelected,
                  ]}
                  onPress={() => setRounds(r)}
                >
                  <Text
                    style={[
                      styles.roundText,
                      rounds === r && styles.roundTextSelected,
                    ]}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <View style={styles.summary}>
          <Text style={styles.summaryText}>
            {GAME_MODES[mode].icon} {GAME_MODES[mode].label} -{' '}
            {DIFFICULTIES[difficulty].label}
            {mode !== 'timeAttack'
              ? ` - ${rounds} preguntas`
              : ' - 60 segundos'}
          </Text>
          <Text style={styles.summaryTime}>
            Tiempo por pregunta: {DIFFICULTIES[difficulty].timePerQuestion / 1000}s
          </Text>
        </View>

        <Button title="Comenzar" onPress={startGame} size="large" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
    marginTop: 8,
  },
  grid: { marginBottom: 20 },
  modeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOWS.small,
  },
  modeCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#F0EEFF',
  },
  modeIcon: { fontSize: 24, marginBottom: 4 },
  modeLabel: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  modeLabelSelected: { color: COLORS.primary },
  modeDesc: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  diffRow: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  diffCard: {
    flex: 1,
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 2,
    backgroundColor: COLORS.surface,
    ...SHADOWS.small,
  },
  diffEmoji: { fontSize: 24, marginBottom: 4 },
  diffLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  roundsRow: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  roundBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  roundBtnSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#F0EEFF',
  },
  roundText: { fontSize: 18, fontWeight: '600', color: COLORS.text },
  roundTextSelected: { color: COLORS.primary },
  summary: {
    backgroundColor: '#F0EEFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  summaryText: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
  summaryTime: { fontSize: 13, color: COLORS.textLight, marginTop: 4 },
});
