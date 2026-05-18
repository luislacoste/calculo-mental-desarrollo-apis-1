export const DIFFICULTIES = {
  easy: {
    label: 'Fácil',
    emoji: '🟢',
    timePerQuestion: 15000,
    operations: ['+', '-'],
    numberRange: { min: 1, max: 20 },
    color: '#4CAF50',
  },
  medium: {
    label: 'Medio',
    emoji: '🟡',
    timePerQuestion: 12000,
    operations: ['+', '-', '*'],
    numberRange: { min: 1, max: 50 },
    color: '#FF9800',
  },
  hard: {
    label: 'Difícil',
    emoji: '🔴',
    timePerQuestion: 10000,
    operations: ['+', '-', '*', '/'],
    numberRange: { min: 2, max: 100 },
    color: '#F44336',
  },
};

export const GAME_MODES = {
  classic: {
    key: 'classic',
    label: 'Clásico',
    description: 'Escribí el resultado de la operación',
    icon: '✏️',
  },
  trueFalse: {
    key: 'trueFalse',
    label: 'Verdadero / Falso',
    description: 'Indicá si el resultado mostrado es correcto',
    icon: '✅',
  },
  multipleChoice: {
    key: 'multipleChoice',
    label: 'Multiple Choice',
    description: 'Seleccioná la respuesta correcta entre 4 opciones',
    icon: '🔢',
  },
  timeAttack: {
    key: 'timeAttack',
    label: 'Contra Reloj',
    description: 'Respondé de forma continua hasta fallar o que se acabe el tiempo',
    icon: '⏱️',
  },
};

export const SCORING = {
  correctFast: 100,   // < 75% del tiempo
  correctNormal: 70,  // en tiempo
  incorrect: -30,
  timeout: -50,
};

export const DEFAULT_ROUNDS = 10;
export const TIME_ATTACK_TOTAL_TIME = 60000; // 60 seconds
export const ROUNDS_OPTIONS = [5, 10, 15, 20];
