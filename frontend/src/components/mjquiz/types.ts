export type TamilOptionLetter = 'அ' | 'ஆ' | 'இ' | 'ஈ';

export interface CourseDefinition {
  classNum: number;
  title: string;
  subtitle: string;
  examGroup?: string;
  examTitle?: string;
}

export interface McqQuestion {
  id: string;
  classNum: number;
  group: string;
  groupLabel: string;
  ch: number;
  question: string;
  options: string[];
  answerIndex: number;
  answerLetter: TamilOptionLetter;
  answerNote?: string;
  explanation: string;
}

export interface PlanetDefinition {
  id: string;
  ta: string;
  short: string;
  en: string;
}

export interface PlanetPuzzle {
  id: string;
  classNum: number;
  title: string;
  subtitle: string;
  ch: number;
  planets: string[];
  meaning: string;
}

export interface ChapterSummary {
  ch: number;
  classNum: number;
  group: string;
  title: string;
  count: number;
}

export interface ParsedAnswerEntry {
  key: string;
  letter: TamilOptionLetter;
  index: number;
  note?: string;
}

export interface QuizDataStats {
  totalQuestions: number;
  matchedAnswers: number;
  unmatchedQuestions: number;
  totalPuzzles: number;
  liveClassesCount: number;
  totalCoursesCount: number;
  sourceMode: 'server-txt' | 'custom-txt';
  sourceLabel: string;
  loadedAt: string;
}

export interface McqHistoryItem {
  id: string;
  ch: number;
  groupLabel: string;
  question: string;
  options: string[];
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export interface PlanetHistoryItem {
  id: string;
  ch: number;
  title: string;
  subtitle: string;
  userSelection: string[];
  correctPlanets: string[];
  isPerfect: boolean;
  isPartial: boolean;
  meaning: string;
}

export interface ChapterProgressRecord {
  bestPercent: number;
  attempts: number;
  lastScore: number;
  total: number;
}

export interface QuizContextMeta {
  classNum?: number;
  group?: string;
  returnToClass?: number;
}

export type ActiveView =
  | { type: 'home' }
  | { type: 'class'; classNum: number }
  | { type: 'practice-lab' }
  | {
      type: 'mcq';
      title: string;
      questions: McqQuestion[];
      examMode: boolean;
      context?: QuizContextMeta;
    }
  | {
      type: 'planet';
      title: string;
      puzzles: PlanetPuzzle[];
      context?: QuizContextMeta;
    }
  | {
      type: 'mcq-results';
      title: string;
      score: number;
      history: McqHistoryItem[];
      originalQuestions: McqQuestion[];
      elapsedSeconds: number;
      examMode: boolean;
      context?: QuizContextMeta;
    }
  | {
      type: 'planet-results';
      title: string;
      score: number;
      history: PlanetHistoryItem[];
      originalPuzzles: PlanetPuzzle[];
      context?: QuizContextMeta;
    };
