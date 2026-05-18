import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../constants/theme';
import { GAME_MODES, DIFFICULTIES } from '../constants/game';
import Button from '../components/Button';

export default function ResultsScreen({ route, navigation }) {
  const { results, score, mode, difficulty, totalRounds } = route.params;

  const correct = results.filter((r) => r.isCorrect).length;
  const incorrect = results.filter((r) => !r.isCorrect && !r.timedOut).length;
  const timedOut = results.filter((r) => r.timedOut).length;
  const accuracy = totalRounds > 0 ? Math.round((correct / totalRounds) * 100) : 0;
  const avgTime =
    results.length > 0
      ? Math.round(results.reduce((s, r) => s + r.responseTime, 0) / results.length)
      : 0;

  const getPerformanceLabel = () => {
    if (accuracy >= 90) return { text: '¡Excelente!', emoji: '🌟', color: COLORS.gold };
    if (accuracy >= 70) return { text: '¡Muy bien!', emoji: '👏', color: COLORS.success };
    if (accuracy >= 50) return { text: 'Bien', emoji: '👍', color: COLORS.warning };
    return { text: 'Seguí practicando', emoji: '💪', color: COLORS.secondary };
  };

  const perf = getPerformanceLabel();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Performance Header */}
        <View style={styles.perfHeader}>
          <Text style={styles.perfEmoji}>{perf.emoji}</Text>
          <Text style={[styles.perfText, { color: perf.color }]}>{perf.text}</Text>
          <Text style={styles.modeText}>
            {GAME_MODES[mode].icon} {GAME_MODES[mode].label} -{' '}
            {DIFFICULTIES[difficulty].label}
          </Text>
        </View>

        {/* Score Card */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Puntaje Final</Text>
          <Text style={[styles.scoreValue, { color: score >= 0 ? COLORS.primary : COLORS.error }]}>
            {score}
          </Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{correct}</Text>
            <Text style={[styles.statLabel, { color: COLORS.success }]}>Correctas</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{incorrect}</Text>
            <Text style={[styles.statLabel, { color: COLORS.error }]}>Incorrectas</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{timedOut}</Text>
            <Text style={[styles.statLabel, { color: COLORS.warning }]}>Sin respuesta</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{accuracy}%</Text>
            <Text style={styles.statLabel}>Precisión</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{(avgTime / 1000).toFixed(1)}s</Text>
            <Text style={styles.statLabel}>Tiempo Prom.</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{totalRounds}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>

        {/* Accuracy Bar */}
        <View style={styles.accuracyContainer}>
          <Text style={styles.accuracyTitle}>Precisión</Text>
          <View style={styles.accuracyBarBg}>
            <View
              style={[
                styles.accuracyBarFill,
                {
                  width: `${accuracy}%`,
                  backgroundColor:
                    accuracy >= 70 ? COLORS.success : accuracy >= 40 ? COLORS.warning : COLORS.error,
                },
              ]}
            />
          </View>
        </View>

        {/* Detail of each question */}
        <Text style={styles.detailTitle}>Detalle por Pregunta</Text>
        {results.map((r, idx) => (
          <View key={idx} style={styles.detailRow}>
            <View style={styles.detailLeft}>
              <Text style={styles.detailNum}>#{idx + 1}</Text>
              <Text style={styles.detailQuestion}>{r.question}</Text>
            </View>
            <View style={styles.detailRight}>
              <Text
                style={[
                  styles.detailStatus,
                  {
                    color: r.timedOut
                      ? COLORS.warning
                      : r.isCorrect
                      ? COLORS.success
                      : COLORS.error,
                  },
                ]}
              >
                {r.timedOut ? '⏰' : r.isCorrect ? '✓' : '✗'}
              </Text>
              <Text style={styles.detailPoints}>
                {r.points > 0 ? '+' : ''}
                {r.points}
              </Text>
              <Text style={styles.detailTime}>{(r.responseTime / 1000).toFixed(1)}s</Text>
            </View>
          </View>
        ))}

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Jugar de Nuevo"
            onPress={() =>
              navigation.replace('Game', {
                difficulty,
                mode,
                rounds: totalRounds,
              })
            }
            size="large"
            style={{ marginBottom: 12 }}
          />
          <Button
            title="Cambiar Configuración"
            variant="secondary"
            onPress={() => navigation.navigate('GameConfig')}
            style={{ marginBottom: 12 }}
          />
          <Button
            title="Ir al Inicio"
            variant="secondary"
            onPress={() => navigation.popToTop()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 20, paddingBottom: 40 },
  perfHeader: { alignItems: 'center', marginBottom: 20 },
  perfEmoji: { fontSize: 56 },
  perfText: { fontSize: 28, fontWeight: 'bold', marginTop: 8 },
  modeText: { fontSize: 14, color: COLORS.textLight, marginTop: 4 },
  scoreCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    ...SHADOWS.medium,
  },
  scoreLabel: { fontSize: 14, color: COLORS.textLight },
  scoreValue: { fontSize: 48, fontWeight: 'bold' },
  statsGrid: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 10,
  },
  statItem: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  statValue: { fontSize: 22, fontWeight: 'bold', color: COLORS.text },
  statLabel: { fontSize: 11, color: COLORS.textLight, marginTop: 4, textAlign: 'center' },
  accuracyContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    ...SHADOWS.small,
  },
  accuracyTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  accuracyBarBg: {
    height: 12,
    backgroundColor: COLORS.border,
    borderRadius: 6,
    overflow: 'hidden',
  },
  accuracyBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 12,
    marginBottom: 6,
  },
  detailLeft: { flexDirection: 'row', alignItems: 'center' },
  detailNum: { fontSize: 12, color: COLORS.textMuted, marginRight: 8, width: 24 },
  detailQuestion: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  detailRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  detailStatus: { fontSize: 18, fontWeight: 'bold' },
  detailPoints: { fontSize: 14, fontWeight: '600', color: COLORS.text, width: 40, textAlign: 'right' },
  detailTime: { fontSize: 12, color: COLORS.textMuted, width: 36, textAlign: 'right' },
  actions: { marginTop: 24 },
});
