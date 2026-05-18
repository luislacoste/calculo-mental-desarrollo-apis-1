import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { COLORS } from '../constants/theme';

export default function TimerBar({ timeLeft, maxTime }) {
  const progress = maxTime > 0 ? timeLeft / maxTime : 0;
  const seconds = Math.ceil(timeLeft / 1000);

  let barColor = COLORS.success;
  if (progress < 0.25) barColor = COLORS.error;
  else if (progress < 0.5) barColor = COLORS.warning;

  return (
    <View style={styles.container}>
      <View style={styles.barBackground}>
        <View
          style={[
            styles.barFill,
            { width: `${progress * 100}%`, backgroundColor: barColor },
          ]}
        />
      </View>
      <Text style={[styles.timeText, { color: barColor }]}>{seconds}s</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    paddingHorizontal: 4,
  },
  barBackground: {
    flex: 1,
    height: 10,
    backgroundColor: COLORS.border,
    borderRadius: 5,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 5,
  },
  timeText: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: 'bold',
    minWidth: 36,
    textAlign: 'right',
  },
});
