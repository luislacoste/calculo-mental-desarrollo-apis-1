import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SHADOWS } from '../constants/theme';
import { GAME_MODES, DIFFICULTIES } from '../constants/game';
import { getHistory, getBestScores, clearAllData } from '../utils/storage';
import Button from '../components/Button';

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);
  const [bestScores, setBestScores] = useState({});
  const [tab, setTab] = useState('history'); // 'history' | 'best'

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const h = await getHistory();
    const b = await getBestScores();
    setHistory(h);
    setBestScores(b);
  };

  const handleClear = () => {
    Alert.alert(
      'Borrar Datos',
      '¿Estás seguro de que querés borrar todo el historial y puntajes?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            await loadData();
          },
        },
      ]
    );
  };

  const formatDate = (iso) => {
    const d = new Date(iso);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} ${d
      .getHours()
      .toString()
      .padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  const renderHistoryItem = ({ item }) => {
    const modeInfo = GAME_MODES[item.mode] || {};
    const diffInfo = DIFFICULTIES[item.difficulty] || {};
    return (
      <View style={styles.historyCard}>
        <View style={styles.historyHeader}>
          <Text style={styles.historyMode}>
            {modeInfo.icon || ''} {modeInfo.label || item.mode}
          </Text>
          <Text
            style={[
              styles.historyScore,
              { color: item.score >= 0 ? COLORS.success : COLORS.error },
            ]}
          >
            {item.score} pts
          </Text>
        </View>
        <View style={styles.historyDetails}>
          <Text style={styles.historyDetail}>
            {diffInfo.emoji || ''} {diffInfo.label || item.difficulty}
          </Text>
          <Text style={styles.historyDetail}>
            ✓ {item.correctAnswers}/{item.totalQuestions}
          </Text>
          <Text style={styles.historyDetail}>{item.accuracy}% precisión</Text>
        </View>
        <Text style={styles.historyDate}>{formatDate(item.date)}</Text>
      </View>
    );
  };

  const bestList = Object.values(bestScores).sort((a, b) => b.score - a.score);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <Text style={styles.title}>Historial</Text>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, tab === 'history' && styles.tabActive]}
            onPress={() => setTab('history')}
          >
            <Text
              style={[styles.tabText, tab === 'history' && styles.tabTextActive]}
            >
              Recientes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tab === 'best' && styles.tabActive]}
            onPress={() => setTab('best')}
          >
            <Text
              style={[styles.tabText, tab === 'best' && styles.tabTextActive]}
            >
              Mejores Puntajes
            </Text>
          </TouchableOpacity>
        </View>

        {tab === 'history' ? (
          <FlatList
            data={history}
            keyExtractor={(item) => item.id}
            renderItem={renderHistoryItem}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyEmoji}>📝</Text>
                <Text style={styles.emptyText}>
                  Todavía no hay partidas registradas
                </Text>
              </View>
            }
            contentContainerStyle={history.length === 0 && styles.emptyContainer}
          />
        ) : (
          <FlatList
            data={bestList}
            keyExtractor={(item, idx) => `${item.mode}_${item.difficulty}_${idx}`}
            renderItem={({ item, index }) => {
              const modeInfo = GAME_MODES[item.mode] || {};
              const diffInfo = DIFFICULTIES[item.difficulty] || {};
              const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '';
              return (
                <View style={styles.bestCard}>
                  <Text style={styles.bestMedal}>{medal}</Text>
                  <View style={styles.bestInfo}>
                    <Text style={styles.bestMode}>
                      {modeInfo.icon} {modeInfo.label} - {diffInfo.label}
                    </Text>
                    <Text style={styles.bestAccuracy}>{item.accuracy}% precisión</Text>
                  </View>
                  <Text style={styles.bestScore}>{item.score}</Text>
                </View>
              );
            }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyEmoji}>🏆</Text>
                <Text style={styles.emptyText}>
                  Jugá una partida para registrar tu mejor puntaje
                </Text>
              </View>
            }
            contentContainerStyle={bestList.length === 0 && styles.emptyContainer}
          />
        )}

        {history.length > 0 && (
          <Button
            title="Borrar Todo"
            variant="danger"
            size="small"
            onPress={handleClear}
            style={{ marginTop: 12, marginBottom: 20 }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text, marginBottom: 16 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 14, fontWeight: '600', color: COLORS.textLight },
  tabTextActive: { color: '#FFF' },
  historyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    ...SHADOWS.small,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  historyMode: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  historyScore: { fontSize: 18, fontWeight: 'bold' },
  historyDetails: { flexDirection: 'row', gap: 12, marginBottom: 4 },
  historyDetail: { fontSize: 12, color: COLORS.textLight },
  historyDate: { fontSize: 11, color: COLORS.textMuted },
  bestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    ...SHADOWS.small,
  },
  bestMedal: { fontSize: 24, marginRight: 12, width: 32 },
  bestInfo: { flex: 1 },
  bestMode: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  bestAccuracy: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  bestScore: { fontSize: 22, fontWeight: 'bold', color: COLORS.primary },
  empty: { alignItems: 'center', paddingTop: 40 },
  emptyContainer: { flex: 1, justifyContent: 'center' },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: COLORS.textLight, textAlign: 'center' },
});
