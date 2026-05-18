import { DIFFICULTIES } from '../constants/game';

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateOperation(difficulty) {
  const config = DIFFICULTIES[difficulty];
  const { min, max } = config.numberRange;
  const op = pickRandom(config.operations);

  let a, b, result;

  switch (op) {
    case '+':
      a = randomInt(min, max);
      b = randomInt(min, max);
      result = a + b;
      break;
    case '-':
      a = randomInt(min, max);
      b = randomInt(min, a); // b <= a so result >= 0
      result = a - b;
      break;
    case '*':
      a = randomInt(min, Math.min(max, 12));
      b = randomInt(min, Math.min(max, 12));
      result = a * b;
      break;
    case '/':
      b = randomInt(2, Math.min(max, 12));
      result = randomInt(1, Math.min(max, 12));
      a = b * result; // ensures clean division
      break;
    default:
      a = randomInt(min, max);
      b = randomInt(min, max);
      result = a + b;
  }

  const operationSymbol = op === '*' ? '×' : op === '/' ? '÷' : op;

  return {
    a,
    b,
    operator: op,
    displayOperator: operationSymbol,
    expression: `${a} ${operationSymbol} ${b}`,
    correctAnswer: result,
  };
}

export function generateWrongAnswer(correctAnswer) {
  const offset = randomInt(1, 10);
  const sign = Math.random() > 0.5 ? 1 : -1;
  return correctAnswer + offset * sign;
}

export function generateMultipleChoices(correctAnswer) {
  const choices = new Set([correctAnswer]);

  while (choices.size < 4) {
    const wrong = generateWrongAnswer(correctAnswer);
    if (wrong !== correctAnswer) {
      choices.add(wrong);
    }
  }

  // Shuffle
  return [...choices].sort(() => Math.random() - 0.5);
}

export function generateTrueFalseQuestion(difficulty) {
  const operation = generateOperation(difficulty);
  const showCorrect = Math.random() > 0.5;
  const displayedAnswer = showCorrect
    ? operation.correctAnswer
    : generateWrongAnswer(operation.correctAnswer);

  return {
    ...operation,
    displayedAnswer,
    isCorrectDisplay: showCorrect,
  };
}

export function calculateScore(isCorrect, responseTimeMs, maxTimeMs) {
  if (!isCorrect) return -30;

  const threshold = maxTimeMs * 0.75;
  return responseTimeMs < threshold ? 100 : 70;
}
