import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';

export default function ScoreDisplay({ score, currentRound, totalRounds }) {
  return (
    <View style={styles.container}>
      <View style={styles.item}>
        <Text style={styles.label}>Pregunta</Text>
        <Text style={styles.value}>
          {currentRound + 1} / {totalRounds}
        </Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.item}>
        <Text style={styles.label}>Puntaje</Text>
        <Text style={[styles.value, { color: score >= 0 ? COLORS.success : COLORS.error }]}>
          {score}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    ...SHADOWS.small,
  },
  item: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  label: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  value: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
});
