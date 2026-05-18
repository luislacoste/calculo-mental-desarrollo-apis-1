import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Animated,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../constants/theme';
import { GAME_MODES, DIFFICULTIES } from '../constants/game';
import { useGameEngine } from '../hooks/useGameEngine';
import TimerBar from '../components/TimerBar';
import ScoreDisplay from '../components/ScoreDisplay';
import Button from '../components/Button';

export default function GameScreen({ route, navigation }) {
  const { difficulty, mode, rounds } = route.params;
  const engine = useGameEngine({ mode, difficulty, totalRounds: rounds });
  const [inputValue, setInputValue] = useState('');
  const [feedback, setFeedback] = useState(null); // { correct: bool }
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const inputRef = useRef(null);

  useEffect(() => {
    engine.startGame();
  }, []);

  useEffect(() => {
    if (engine.gameOver) {
      navigation.replace('Results', {
        results: engine.results,
        score: engine.score,
        mode,
        difficulty,
        totalRounds: engine.results.length,
      });
    }
  }, [engine.gameOver]);

  useEffect(() => {
    if (engine.question) {
      setInputValue('');
      setFeedback(null);
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      if ((mode === 'classic' || mode === 'timeAttack') && inputRef.current) {
        setTimeout(() => inputRef.current?.focus(), 150);
      }
    }
  }, [engine.question]);

  const showFeedback = (isCorrect) => {
    setFeedback({ correct: isCorrect });
  };

  const handleClassicSubmit = () => {
    if (!inputValue.trim()) return;
    Keyboard.dismiss();
    const isCorrect = Number(inputValue) === engine.question.correctAnswer;
    showFeedback(isCorrect);
    engine.submitAnswer(Number(inputValue));
  };

  const handleTrueFalse = (answer) => {
    const isCorrect = answer === engine.question.isCorrectDisplay;
    showFeedback(isCorrect);
    engine.submitAnswer(answer);
  };

  const handleMultipleChoice = (choice) => {
    const isCorrect = choice === engine.question.correctAnswer;
    showFeedback(isCorrect);
    engine.submitAnswer(choice);
  };

  if (!engine.question || !engine.gameStarted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Preparando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.modeLabel}>
            {GAME_MODES[mode].icon} {GAME_MODES[mode].label} -{' '}
            {DIFFICULTIES[difficulty].label}
          </Text>
        </View>

        <ScoreDisplay
          score={engine.score}
          currentRound={engine.currentRound}
          totalRounds={engine.totalRounds}
        />

        <TimerBar timeLeft={engine.timeLeft} maxTime={engine.maxTime} />

        {mode === 'timeAttack' && (
          <View style={styles.totalTimeContainer}>
            <Text style={styles.totalTimeLabel}>Tiempo total: </Text>
            <Text style={styles.totalTimeValue}>
              {Math.ceil(engine.totalTimeLeft / 1000)}s
            </Text>
          </View>
        )}

        {/* Question */}
        <Animated.View style={[styles.questionCard, { opacity: fadeAnim }]}>
          {mode === 'trueFalse' ? (
            <>
              <Text style={styles.questionExpression}>
                {engine.question.expression}
              </Text>
              <Text style={styles.questionEquals}>=</Text>
              <Text style={styles.questionAnswer}>
                {engine.question.displayedAnswer}
              </Text>
              <Text style={styles.questionHint}>
                ¿Es correcto este resultado?
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.questionExpression}>
                {engine.question.expression}
              </Text>
              <Text style={styles.questionEquals}>= ?</Text>
            </>
          )}
        </Animated.View>

        {/* Feedback flash */}
        {feedback && (
          <Text
            style={[
              styles.feedbackText,
              { color: feedback.correct ? COLORS.success : COLORS.error },
            ]}
          >
            {feedback.correct ? '¡Correcto!' : 'Incorrecto'}
          </Text>
        )}

        {/* Input area */}
        <View style={styles.inputArea}>
          {mode === 'classic' || mode === 'timeAttack' ? (
            <View style={styles.classicInput}>
              <TextInput
                ref={inputRef}
                style={styles.textInput}
                value={inputValue}
                onChangeText={setInputValue}
                keyboardType="number-pad"
                placeholder="Tu respuesta"
                placeholderTextColor={COLORS.textMuted}
                onSubmitEditing={handleClassicSubmit}
                returnKeyType="done"
              />
              <Button
                title="Enviar"
                onPress={handleClassicSubmit}
                disabled={!inputValue.trim()}
                style={{ marginLeft: 12, paddingHorizontal: 24 }}
              />
            </View>
          ) : mode === 'trueFalse' ? (
            <View style={styles.tfRow}>
              <TouchableOpacity
                style={[styles.tfButton, { backgroundColor: COLORS.success }]}
                onPress={() => handleTrueFalse(true)}
                activeOpacity={0.7}
              >
                <Text style={styles.tfEmoji}>✅</Text>
                <Text style={styles.tfText}>Verdadero</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tfButton, { backgroundColor: COLORS.error }]}
                onPress={() => handleTrueFalse(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.tfEmoji}>❌</Text>
                <Text style={styles.tfText}>Falso</Text>
              </TouchableOpacity>
            </View>
          ) : mode === 'multipleChoice' ? (
            <View style={styles.choicesGrid}>
              {engine.choices.map((choice, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.choiceButton}
                  onPress={() => handleMultipleChoice(choice)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.choiceText}>{choice}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, padding: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: 18, color: COLORS.textLight },
  header: { alignItems: 'center', marginBottom: 12 },
  modeLabel: { fontSize: 16, fontWeight: '600', color: COLORS.primary },
  totalTimeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 4,
  },
  totalTimeLabel: { fontSize: 14, color: COLORS.textLight },
  totalTimeValue: { fontSize: 14, fontWeight: 'bold', color: COLORS.primary },
  questionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    marginVertical: 16,
    ...SHADOWS.medium,
  },
  questionExpression: {
    fontSize: 42,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  questionEquals: {
    fontSize: 28,
    color: COLORS.textLight,
    marginTop: 8,
  },
  questionAnswer: {
    fontSize: 42,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 4,
  },
  questionHint: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 12,
  },
  feedbackText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  inputArea: { marginTop: 'auto', paddingBottom: 20 },
  classicInput: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.text,
    borderWidth: 2,
    borderColor: COLORS.border,
    textAlign: 'center',
  },
  tfRow: {
    flexDirection: 'row',
    gap: 12,
  },
  tfButton: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  tfEmoji: { fontSize: 28, marginBottom: 4 },
  tfText: { fontSize: 16, fontWeight: '700', color: '#FFF' },
  choicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  choiceButton: {
    width: '47%',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
    ...SHADOWS.small,
  },
  choiceText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});
