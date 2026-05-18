import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SHADOWS } from '../constants/theme';
import { GAME_MODES, DIFFICULTIES } from '../constants/game';
import { getHistory } from '../utils/storage';

function StatBar({ label, value, maxValue, color }) {
  const width = maxValue > 0 ? (value / maxValue) * 100 : 0;
  return (
    <View style={styles.statBarContainer}>
      <Text style={styles.statBarLabel}>{label}</Text>
      <View style={styles.statBarBg}>
        <View
          style={[styles.statBarFill, { width: `${Math.min(width, 100)}%`, backgroundColor: color }]}
        />
      </View>
      <Text style={styles.statBarValue}>{value}</Text>
    </View>
  );
}

export default function StatsScreen() {
  const [stats, setStats] = useState(null);

  useFocusEffect(
    useCallback(() => {
      computeStats();
    }, [])
  );

  const computeStats = async () => {
    const history = await getHistory();
    if (history.length === 0) {
      setStats(null);
      return;
    }

    const totalGames = history.length;
    const totalScore = history.reduce((s, g) => s + g.score, 0);
    const totalCorrect = history.reduce((s, g) => s + g.correctAnswers, 0);
    const totalQuestions = history.reduce((s, g) => s + g.totalQuestions, 0);
    const avgAccuracy =
      totalGames > 0
        ? Math.round(history.reduce((s, g) => s + g.accuracy, 0) / totalGames)
        : 0;
    const avgTime =
      totalGames > 0
        ? Math.round(history.reduce((s, g) => s + g.averageTime, 0) / totalGames)
        : 0;
    const bestScore = Math.max(...history.map((g) => g.score));

    // Per mode stats
    const byMode = {};
    Object.keys(GAME_MODES).forEach((m) => {
      const games = history.filter((g) => g.mode === m);
      byMode[m] = {
        count: games.length,
        avgScore: games.length > 0 ? Math.round(games.reduce((s, g) => s + g.score, 0) / games.length) : 0,
        avgAccuracy: games.length > 0 ? Math.round(games.reduce((s, g) => s + g.accuracy, 0) / games.length) : 0,
      };
    });

    // Per difficulty stats
    const byDifficulty = {};
    Object.keys(DIFFICULTIES).forEach((d) => {
      const games = history.filter((g) => g.difficulty === d);
      byDifficulty[d] = {
        count: games.length,
        avgScore: games.length > 0 ? Math.round(games.reduce((s, g) => s + g.score, 0) / games.length) : 0,
        avgAccuracy: games.length > 0 ? Math.round(games.reduce((s, g) => s + g.accuracy, 0) / games.length) : 0,
      };
    });

    setStats({
      totalGames,
      totalScore,
      totalCorrect,
      totalQuestions,
      avgAccuracy,
      avgTime,
      bestScore,
      byMode,
      byDifficulty,
    });
  };

  if (!stats) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>📊</Text>
          <Text style={styles.emptyText}>
            Jugá al menos una partida para ver tus estadísticas
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const maxModeCount = Math.max(...Object.values(stats.byMode).map((m) => m.count), 1);
  const maxDiffCount = Math.max(...Object.values(stats.byDifficulty).map((d) => d.count), 1);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Estadísticas</Text>

        {/* Global Stats */}
        <View style={styles.globalGrid}>
          <View style={styles.globalItem}>
            <Text style={styles.globalValue}>{stats.totalGames}</Text>
            <Text style={styles.globalLabel}>Partidas</Text>
          </View>
          <View style={styles.globalItem}>
            <Text style={[styles.globalValue, { color: COLORS.primary }]}>{stats.bestScore}</Text>
            <Text style={styles.globalLabel}>Mejor Puntaje</Text>
          </View>
          <View style={styles.globalItem}>
            <Text style={styles.globalValue}>{stats.avgAccuracy}%</Text>
            <Text style={styles.globalLabel}>Precisión Prom.</Text>
          </View>
        </View>

        <View style={styles.globalGrid}>
          <View style={styles.globalItem}>
            <Text style={styles.globalValue}>{stats.totalCorrect}</Text>
            <Text style={styles.globalLabel}>Resp. Correctas</Text>
          </View>
          <View style={styles.globalItem}>
            <Text style={styles.globalValue}>{stats.totalQuestions}</Text>
            <Text style={styles.globalLabel}>Total Preguntas</Text>
          </View>
          <View style={styles.globalItem}>
            <Text style={styles.globalValue}>{(stats.avgTime / 1000).toFixed(1)}s</Text>
            <Text style={styles.globalLabel}>Tiempo Prom.</Text>
          </View>
        </View>

        {/* By Mode */}
        <Text style={styles.sectionTitle}>Partidas por Modo</Text>
        <View style={styles.card}>
          {Object.entries(stats.byMode).map(([key, val]) => (
            <StatBar
              key={key}
              label={`${GAME_MODES[key].icon} ${GAME_MODES[key].label}`}
              value={val.count}
              maxValue={maxModeCount}
              color={COLORS.primary}
            />
          ))}
        </View>

        {/* Mode avg accuracy */}
        <Text style={styles.sectionTitle}>Precisión Promedio por Modo</Text>
        <View style={styles.card}>
          {Object.entries(stats.byMode)
            .filter(([_, val]) => val.count > 0)
            .map(([key, val]) => (
              <StatBar
                key={key}
                label={`${GAME_MODES[key].icon} ${GAME_MODES[key].label}`}
                value={val.avgAccuracy}
                maxValue={100}
                color={val.avgAccuracy >= 70 ? COLORS.success : val.avgAccuracy >= 40 ? COLORS.warning : COLORS.error}
              />
            ))}
        </View>

        {/* By Difficulty */}
        <Text style={styles.sectionTitle}>Partidas por Dificultad</Text>
        <View style={styles.card}>
          {Object.entries(stats.byDifficulty).map(([key, val]) => (
            <StatBar
              key={key}
              label={`${DIFFICULTIES[key].emoji} ${DIFFICULTIES[key].label}`}
              value={val.count}
              maxValue={maxDiffCount}
              color={DIFFICULTIES[key].color}
            />
          ))}
        </View>

        {/* Difficulty avg score */}
        <Text style={styles.sectionTitle}>Puntaje Promedio por Dificultad</Text>
        <View style={styles.card}>
          {Object.entries(stats.byDifficulty)
            .filter(([_, val]) => val.count > 0)
            .map(([key, val]) => (
              <View key={key} style={styles.diffScoreRow}>
                <Text style={styles.diffScoreLabel}>
                  {DIFFICULTIES[key].emoji} {DIFFICULTIES[key].label}
                </Text>
                <Text
                  style={[
                    styles.diffScoreValue,
                    { color: val.avgScore >= 0 ? COLORS.success : COLORS.error },
                  ]}
                >
                  {val.avgScore} pts
                </Text>
              </View>
            ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text, marginBottom: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: COLORS.textLight, textAlign: 'center' },
  globalGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  globalItem: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  globalValue: { fontSize: 20, fontWeight: 'bold', color: COLORS.text },
  globalLabel: { fontSize: 11, color: COLORS.textLight, marginTop: 4, textAlign: 'center' },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 20,
    marginBottom: 10,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    ...SHADOWS.small,
  },
  statBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statBarLabel: {
    fontSize: 13,
    color: COLORS.text,
    width: 120,
  },
  statBarBg: {
    flex: 1,
    height: 10,
    backgroundColor: COLORS.border,
    borderRadius: 5,
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  statBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  statBarValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    width: 30,
    textAlign: 'right',
  },
  diffScoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  diffScoreLabel: { fontSize: 14, color: COLORS.text },
  diffScoreValue: { fontSize: 16, fontWeight: 'bold' },
});
