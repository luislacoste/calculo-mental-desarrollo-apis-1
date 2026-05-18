import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = '@mathgame_history';
const BEST_SCORES_KEY = '@mathgame_best_scores';

export async function saveGameResult(result) {
  try {
    const history = await getHistory();
    const entry = {
      ...result,
      id: Date.now().toString(),
      date: new Date().toISOString(),
    };
    history.unshift(entry);
    // Keep last 100 games
    if (history.length > 100) history.length = 100;
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));

    // Update best scores
    await updateBestScores(entry);

    return entry;
  } catch (e) {
    console.error('Error saving game result:', e);
  }
}

export async function getHistory() {
  try {
    const data = await AsyncStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error reading history:', e);
    return [];
  }
}

async function updateBestScores(entry) {
  try {
    const best = await getBestScores();
    const key = `${entry.mode}_${entry.difficulty}`;

    if (!best[key] || entry.score > best[key].score) {
      best[key] = {
        score: entry.score,
        date: entry.date,
        mode: entry.mode,
        difficulty: entry.difficulty,
        accuracy: entry.accuracy,
      };
    }

    await AsyncStorage.setItem(BEST_SCORES_KEY, JSON.stringify(best));
  } catch (e) {
    console.error('Error updating best scores:', e);
  }
}

export async function getBestScores() {
  try {
    const data = await AsyncStorage.getItem(BEST_SCORES_KEY);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    console.error('Error reading best scores:', e);
    return {};
  }
}

export async function clearAllData() {
  try {
    await AsyncStorage.multiRemove([HISTORY_KEY, BEST_SCORES_KEY]);
  } catch (e) {
    console.error('Error clearing data:', e);
  }
}
