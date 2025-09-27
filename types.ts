import { GradingMode, QuizType } from './constants';

export interface Option {
  text: string;
  isCorrect: boolean;
}

export interface Question {
  questionText: string;
  options: Option[];
  explanation: string;
}

export enum AppState {
  UPLOAD = 'UPLOAD',
  HISTORY = 'HISTORY',
  OPTIONS = 'OPTIONS',
  GENERATING = 'GENERATING',
  QUIZ = 'QUIZ',
  RESULTS = 'RESULTS',
  SHARED_RESULTS = 'SHARED_RESULTS',
}

export type SharedResultsData = {
  questions: Question[];
  userAnswers: { [key: number]: number[] };
  score: number;
  totalPossibleScore: number;
  timeTaken: number;
  fileName: string;
  quizType: QuizType;
  gradingMode: GradingMode;
};
