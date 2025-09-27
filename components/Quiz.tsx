import React, { useState, useEffect } from 'react';
import { Question } from '../types';
import { GradingMode, QuizType } from '../constants';
import CheckIcon from './icons/CheckIcon';
import XIcon from './icons/XIcon';

interface QuizProps {
  questions: Question[];
  quizType: QuizType;
  gradingMode: GradingMode;
  onComplete: (
    answers: { [key: number]: number[] },
    score: number,
    totalPossibleScore: number,
    timeTaken: number
  ) => void;
}

const Quiz: React.FC<QuizProps> = ({ questions, quizType, gradingMode, onComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number[] }>({});
  const [answeredQuestions, setAnsweredQuestions] = useState<{ [key: number]: boolean }>({});
  const [correctness, setCorrectness] = useState<{ [key: number]: boolean | null }>({});
  const [runningScore, setRunningScore] = useState(0);
  const [runningMaxScore, setRunningMaxScore] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleOptionSelect = (optionIndex: number) => {
    if (answeredQuestions[currentQuestionIndex]) return;

    setSelectedAnswers(prev => {
      const currentSelections = prev[currentQuestionIndex] || [];
      if (quizType === QuizType.QCU) {
        return { ...prev, [currentQuestionIndex]: [optionIndex] };
      } else {
        const newSelections = currentSelections.includes(optionIndex)
          ? currentSelections.filter(i => i !== optionIndex)
          : [...currentSelections, optionIndex];
        return { ...prev, [currentQuestionIndex]: newSelections };
      }
    });
  };

  const handleCheckAnswer = () => {
    const currentQuestion = questions[currentQuestionIndex];
    const userSelections = selectedAnswers[currentQuestionIndex] || [];
    const correctOptions = currentQuestion.options.map((opt, i) => opt.isCorrect ? i : -1).filter(i => i !== -1);
    
    let questionScore = 0;
    const questionMaxScore = correctOptions.length > 0 ? correctOptions.length : 1;

    if (gradingMode === GradingMode.TOR) {
        const isPerfectMatch = userSelections.length === correctOptions.length && userSelections.every(sel => correctOptions.includes(sel));
        if (isPerfectMatch) {
            questionScore = questionMaxScore;
        }
    } else if (gradingMode === GradingMode.FALSE_ELIMINATES) {
        const hasWrongAnswer = userSelections.some(sel => !correctOptions.includes(sel));
        if (hasWrongAnswer) {
            questionScore = 0;
        } else {
            questionScore = userSelections.filter(sel => correctOptions.includes(sel)).length;
        }
    }
    
    const wasCorrect = questionScore === questionMaxScore && userSelections.length > 0 && userSelections.length === correctOptions.length;
    
    setCorrectness(prev => ({ ...prev, [currentQuestionIndex]: wasCorrect }));
    setAnsweredQuestions(prev => ({ ...prev, [currentQuestionIndex]: true }));
    setRunningScore(prev => prev + questionScore);
    setRunningMaxScore(prev => prev + questionMaxScore);
};

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      onComplete(selectedAnswers, runningScore, runningMaxScore, elapsedTime);
    }
  };
  
  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];
  const currentSelections = selectedAnswers[currentQuestionIndex] || [];
  const isAnswered = answeredQuestions[currentQuestionIndex];
  const isCorrect = correctness[currentQuestionIndex];
  const isCheckButtonDisabled = !currentSelections || currentSelections.length === 0;

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200">
       <div className="flex justify-between items-center mb-6">
        <div>
            <p className="text-sm text-gray-500">Question {currentQuestionIndex + 1} sur {questions.length}</p>
            <h3 className="text-xl font-semibold text-gray-800 mt-2">{currentQuestion.questionText}</h3>
        </div>
        <div className="text-lg font-semibold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-md">
            {formatTime(elapsedTime)}
        </div>
      </div>
      {quizType === QuizType.QCM && !isAnswered && <p className="text-sm text-emerald-700 mt-1 mb-4">Plusieurs réponses peuvent être correctes.</p>}
      
      <div className="space-y-3">
        {currentQuestion.options.map((option, index) => {
            const isSelected = currentSelections.includes(index);
            const isCorrectOption = option.isCorrect;
            let optionClass = 'border-gray-200 bg-gray-50';
            let icon = null;

            if (isAnswered) {
                if (isCorrectOption) {
                    optionClass = 'border-green-400 bg-green-50 text-green-900';
                    if (isSelected) icon = <CheckIcon />;
                } else if (isSelected) {
                    optionClass = 'border-red-400 bg-red-50 text-red-900';
                    icon = <XIcon />;
                }
            } else if (isSelected) {
                optionClass = 'bg-emerald-100 border-emerald-500 shadow-sm';
            } else {
                optionClass += ' hover:bg-gray-100';
            }

            return (
                <label key={index} className={`flex items-center p-4 border rounded-lg transition-all ${isAnswered ? 'cursor-default' : 'cursor-pointer'} ${optionClass}`}>
                    <input
                        type={quizType === QuizType.QCU ? 'radio' : 'checkbox'} name={`question-${currentQuestionIndex}`}
                        checked={isSelected} onChange={() => handleOptionSelect(index)} disabled={isAnswered}
                        className={`h-5 w-5 ${quizType === QuizType.QCU ? 'rounded-full' : 'rounded'} text-emerald-600 border-gray-300 focus:ring-emerald-500 disabled:opacity-70`}
                    />
                    <span className="ml-4 text-gray-700 flex-grow">{option.text}</span>
                    {icon && <div className="ml-3 flex-shrink-0">{icon}</div>}
                </label>
            );
        })}
      </div>

       {isAnswered && !isCorrect && currentQuestion.explanation && (
        <div className="mt-6 p-4 bg-amber-50 border-l-4 border-amber-400 rounded-r-lg">
            <h4 className="font-semibold text-amber-800">Explication :</h4>
            <p className="text-amber-700 text-sm mt-1">{currentQuestion.explanation}</p>
        </div>
      )}

      <div className="mt-8 flex justify-between items-center">
        <button onClick={handlePreviousQuestion} disabled={currentQuestionIndex === 0} className="px-6 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors">
            Précédent
        </button>

        {isAnswered ? (
            <button onClick={handleNextQuestion} className="px-6 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-transform transform hover:scale-105">
                {currentQuestionIndex === questions.length - 1 ? 'Voir les résultats' : 'Question suivante'}
            </button>
        ) : (
            <button onClick={handleCheckAnswer} disabled={isCheckButtonDisabled} className="px-6 py-2 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
                Vérifier
            </button>
        )}
      </div>
    </div>
  );
};

export default Quiz;