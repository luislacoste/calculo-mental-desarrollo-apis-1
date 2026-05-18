import { useState, useRef, useCallback, useEffect } from 'react';
import {
  generateOperation,
  generateMultipleChoices,
  generateTrueFalseQuestion,
  calculateScore,
} from '../utils/mathEngine';
import { DIFFICULTIES, SCORING, TIME_ATTACK_TOTAL_TIME } from '../constants/game';
import { saveGameResult } from '../utils/storage';

export function useGameEngine({ mode, difficulty, totalRounds }) {
  const [currentRound, setCurrentRound] = useState(0);
  const [question, setQuestion] = useState(null);
  const [choices, setChoices] = useState([]);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState([]);
  const [gameOver, setGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalTimeLeft, setTotalTimeLeft] = useState(TIME_ATTACK_TOTAL_TIME);
  const [gameStarted, setGameStarted] = useState(false);
  const [answered, setAnswered] = useState(false);

  const startTimeRef = useRef(null);
  const timerRef = useRef(null);
  const totalTimerRef = useRef(null);
  const questionRef = useRef(null);
  const resultsRef = useRef([]);
  const scoreRef = useRef(0);
  const roundRef = useRef(0);
  const answeredRef = useRef(false);
  const gameOverRef = useRef(false);
  const maxTime = DIFFICULTIES[difficulty].timePerQuestion;

  // Keep refs in sync
  useEffect(() => { questionRef.current = question; }, [question]);
  useEffect(() => { resultsRef.current = results; }, [results]);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { roundRef.current = currentRound; }, [currentRound]);
  useEffect(() => { answeredRef.current = answered; }, [answered]);
  useEffect(() => { gameOverRef.current = gameOver; }, [gameOver]);

  const clearTimers = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (totalTimerRef.current) { clearInterval(totalTimerRef.current); totalTimerRef.current = null; }
  }, []);

  const finishGame = useCallback(
    async (finalResults) => {
      if (gameOverRef.current) return;
      clearTimers();
      setGameOver(true);
      gameOverRef.current = true;

      const correct = finalResults.filter((r) => r.isCorrect).length;
      const total = finalResults.length;
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
      const totalScore = finalResults.reduce((sum, r) => sum + r.points, 0);
      const avgTime =
        total > 0
          ? Math.round(
              finalResults.reduce((sum, r) => sum + r.responseTime, 0) / total
            )
          : 0;

      await saveGameResult({
        mode,
        difficulty,
        score: totalScore,
        totalQuestions: total,
        correctAnswers: correct,
        accuracy,
        averageTime: avgTime,
        results: finalResults,
      });
    },
    [mode, difficulty, clearTimers]
  );

  const advanceOrFinish = useCallback((newResults, nextRound) => {
    if (mode === 'timeAttack') {
      setCurrentRound(nextRound);
      roundRef.current = nextRound;
    } else if (nextRound >= totalRounds) {
      finishGame(newResults);
      return;
    } else {
      setCurrentRound(nextRound);
      roundRef.current = nextRound;
    }
  }, [mode, totalRounds, finishGame]);

  const generateNewQuestion = useCallback(() => {
    let q;
    let ch = [];

    if (mode === 'trueFalse') {
      q = generateTrueFalseQuestion(difficulty);
    } else {
      q = generateOperation(difficulty);
      if (mode === 'multipleChoice') {
        ch = generateMultipleChoices(q.correctAnswer);
      }
    }

    setQuestion(q);
    questionRef.current = q;
    setChoices(ch);
    setAnswered(false);
    answeredRef.current = false;
    startTimeRef.current = Date.now();
    setTimeLeft(maxTime);

    // Start per-question timer
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (answeredRef.current || gameOverRef.current) {
        clearInterval(timerRef.current);
        return;
      }

      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, maxTime - elapsed);
      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(timerRef.current);
        timerRef.current = null;

        if (answeredRef.current || gameOverRef.current) return;
        answeredRef.current = true;
        setAnswered(true);

        const q = questionRef.current;
        const roundResult = {
          question: q?.expression || '',
          correctAnswer: q?.correctAnswer,
          userAnswer: null,
          isCorrect: false,
          responseTime: maxTime,
          points: SCORING.timeout,
          timedOut: true,
        };

        const newResults = [...resultsRef.current, roundResult];
        setScore((prev) => prev + SCORING.timeout);
        setResults(newResults);
        resultsRef.current = newResults;

        if (mode === 'timeAttack') {
          finishGame(newResults);
        } else {
          const nextRound = roundRef.current + 1;
          if (nextRound >= totalRounds) {
            finishGame(newResults);
          } else {
            setCurrentRound(nextRound);
            roundRef.current = nextRound;
            setTimeout(() => generateNewQuestion(), 400);
          }
        }
      }
    }, 100);
  }, [mode, difficulty, maxTime, totalRounds, finishGame]);

  const submitAnswer = useCallback(
    (userAnswer) => {
      if (answeredRef.current || gameOverRef.current) return;
      answeredRef.current = true;
      setAnswered(true);

      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }

      const responseTime = Date.now() - startTimeRef.current;
      const q = questionRef.current;

      let isCorrect;
      if (mode === 'trueFalse') {
        isCorrect = userAnswer === q.isCorrectDisplay;
      } else {
        isCorrect = Number(userAnswer) === q.correctAnswer;
      }

      const points = isCorrect
        ? calculateScore(true, responseTime, maxTime)
        : SCORING.incorrect;

      const roundResult = {
        question: q.expression,
        correctAnswer: q.correctAnswer,
        userAnswer,
        isCorrect,
        responseTime,
        points,
        timedOut: false,
      };

      const newResults = [...resultsRef.current, roundResult];
      const newScore = scoreRef.current + points;

      setScore(newScore);
      scoreRef.current = newScore;
      setResults(newResults);
      resultsRef.current = newResults;

      if (mode === 'timeAttack') {
        if (!isCorrect) {
          finishGame(newResults);
          return;
        }
        const nextRound = roundRef.current + 1;
        setCurrentRound(nextRound);
        roundRef.current = nextRound;
        setTimeout(() => generateNewQuestion(), 400);
      } else {
        const nextRound = roundRef.current + 1;
        if (nextRound >= totalRounds) {
          finishGame(newResults);
        } else {
          setCurrentRound(nextRound);
          roundRef.current = nextRound;
          setTimeout(() => generateNewQuestion(), 400);
        }
      }
    },
    [mode, totalRounds, maxTime, finishGame, generateNewQuestion]
  );

  const startGame = useCallback(() => {
    setGameStarted(true);
    setCurrentRound(0);
    roundRef.current = 0;
    setScore(0);
    scoreRef.current = 0;
    setResults([]);
    resultsRef.current = [];
    setGameOver(false);
    gameOverRef.current = false;
    setTotalTimeLeft(TIME_ATTACK_TOTAL_TIME);

    if (mode === 'timeAttack') {
      const start = Date.now();
      totalTimerRef.current = setInterval(() => {
        const elapsed = Date.now() - start;
        const remaining = Math.max(0, TIME_ATTACK_TOTAL_TIME - elapsed);
        setTotalTimeLeft(remaining);
        if (remaining <= 0) {
          clearInterval(totalTimerRef.current);
          totalTimerRef.current = null;
          finishGame(resultsRef.current);
        }
      }, 100);
    }

    setTimeout(() => generateNewQuestion(), 100);
  }, [mode, generateNewQuestion, finishGame]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return {
    currentRound,
    question,
    choices,
    score,
    results,
    gameOver,
    timeLeft,
    totalTimeLeft,
    maxTime,
    gameStarted,
    totalRounds: mode === 'timeAttack' ? '∞' : totalRounds,
    submitAnswer,
    startGame,
  };
}
