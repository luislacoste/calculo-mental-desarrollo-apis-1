import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../constants/theme';
import Button from '../components/Button';

export default function HomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.emoji}>🧮</Text>
          <Text style={styles.title}>MathGame</Text>
          <Text style={styles.subtitle}>Cálculo Mental</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Jugar</Text>
          <Text style={styles.cardDesc}>
            Poné a prueba tu velocidad y precisión resolviendo operaciones matemáticas
          </Text>
          <Button
            title="Nueva Partida"
            onPress={() => navigation.navigate('GameConfig')}
            size="large"
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.miniCard, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.miniEmoji}>🏆</Text>
            <Text style={styles.miniTitle}>Mejores Puntajes</Text>
            <Button
              title="Ver"
              variant="secondary"
              size="small"
              onPress={() => navigation.navigate('HistoryTab')}
            />
          </View>
          <View style={[styles.miniCard, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.miniEmoji}>📊</Text>
            <Text style={styles.miniTitle}>Estadísticas</Text>
            <Button
              title="Ver"
              variant="secondary"
              size="small"
              onPress={() => navigation.navigate('StatsTab')}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 32,
  },
  emoji: { fontSize: 64, marginBottom: 8 },
  title: { fontSize: 36, fontWeight: 'bold', color: COLORS.primary },
  subtitle: { fontSize: 18, color: COLORS.textLight, marginTop: 4 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    ...SHADOWS.medium,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 20,
    lineHeight: 20,
  },
  row: { flexDirection: 'row', marginBottom: 20 },
  miniCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  miniEmoji: { fontSize: 32, marginBottom: 8 },
  miniTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
    textAlign: 'center',
  },
});
