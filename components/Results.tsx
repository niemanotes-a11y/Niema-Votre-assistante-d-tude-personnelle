import React, { useState } from 'react';
import { Question, SharedResultsData } from '../types';
import { GradingMode, QuizType } from '../constants';
import CheckIcon from './icons/CheckIcon';
import XIcon from './icons/XIcon';

interface ResultsProps {
  questions: Question[];
  userAnswers: { [key: number]: number[] };
  score: number;
  totalPossibleScore: number;
  timeTaken: number;
  onRestart: () => void;
  isSharedResult: boolean;
  onAttemptQuiz?: () => void;
  fileName: string;
  quizType: QuizType;
  gradingMode: GradingMode;
}

const Results: React.FC<ResultsProps> = ({ questions, userAnswers, score, totalPossibleScore, timeTaken, onRestart, isSharedResult, onAttemptQuiz, fileName, quizType, gradingMode }) => {
    const [copySuccess, setCopySuccess] = useState('');
    const percentage = totalPossibleScore > 0 ? Math.round((score / totalPossibleScore) * 100) : 0;
    
    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}m ${secs}s`;
    };

    const handleShare = () => {
        const dataToShare: SharedResultsData = {
            questions, userAnswers, score, totalPossibleScore, timeTaken, fileName, quizType, gradingMode
        };
        const base64Data = btoa(JSON.stringify(dataToShare));
        const url = `${window.location.origin}${window.location.pathname}#${base64Data}`;
        
        navigator.clipboard.writeText(url).then(() => {
            setCopySuccess('Lien copié dans le presse-papiers !');
            setTimeout(() => setCopySuccess(''), 2000);
        }, () => {
            setCopySuccess('Erreur lors de la copie du lien.');
            setTimeout(() => setCopySuccess(''), 2000);
        });
    };

    const getScoreColor = () => {
        if (percentage >= 80) return 'text-emerald-600';
        if (percentage >= 50) return 'text-amber-600';
        return 'text-red-600';
    }

    return (
        <div className="space-y-8">
            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200 text-center">
                <h2 className="text-3xl font-bold text-emerald-800">
                    {isSharedResult ? `Résultats de ${fileName}` : "Résultats du Quiz"}
                </h2>
                {isSharedResult && onAttemptQuiz && (
                    <p className="mt-4 text-gray-600">Voici les résultats d'un ami. Pensez-vous pouvoir faire mieux ?</p>
                )}
                <div className="flex justify-center items-center space-x-8 mt-4">
                    <div>
                        <p className={`text-5xl font-extrabold ${getScoreColor()}`}>{percentage}%</p>
                        <p className="mt-2 text-lg text-gray-600">Score: {score}/{totalPossibleScore}</p>
                    </div>
                    <div>
                         <p className="text-5xl font-extrabold text-gray-700">{formatTime(timeTaken)}</p>
                         <p className="mt-2 text-lg text-gray-600">Temps écoulé</p>
                    </div>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
                    {isSharedResult && onAttemptQuiz ? (
                        <button onClick={onAttemptQuiz} className="w-full sm:w-auto px-8 py-3 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-transform transform hover:scale-105">
                            Tenter ce quiz !
                        </button>
                    ) : (
                        <>
                            <button onClick={onRestart} className="w-full sm:w-auto px-8 py-3 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-transform transform hover:scale-105">
                                Nouveau Quiz
                            </button>
                            <button onClick={handleShare} className="w-full sm:w-auto px-8 py-3 bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-800 transition-transform transform hover:scale-105">
                                Partager mes résultats
                            </button>
                        </>
                    )}
                </div>
                 {copySuccess && <p className="mt-4 text-sm text-green-600">{copySuccess}</p>}
            </div>

            <div className="space-y-6">
                <h3 className="text-2xl font-bold text-gray-700">Correction détaillée</h3>
                {questions.map((q, qIndex) => {
                    const userSelections = userAnswers[qIndex] || [];
                    const correctOptions = q.options.map((opt, i) => opt.isCorrect ? i : -1).filter(i => i !== -1);
                    const isQuestionCorrect = userSelections.length === correctOptions.length && userSelections.every(sel => correctOptions.includes(sel));

                    return (
                        <div key={qIndex} className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-800">{qIndex + 1}. {q.questionText}</h3>
                            <div className="mt-4 space-y-3">
                                {q.options.map((opt, oIndex) => {
                                    const isSelected = userSelections.includes(oIndex);
                                    const isCorrect = opt.isCorrect;
                                    let optionClass = 'border-gray-200 bg-gray-50 text-gray-700';
                                    let icon = null;

                                    if (isCorrect) {
                                        optionClass = 'border-green-300 bg-green-50 text-green-900 font-medium';
                                        if (isSelected) icon = <CheckIcon />;
                                    } else if (isSelected && !isCorrect) {
                                        optionClass = 'border-red-300 bg-red-50 text-red-900';
                                        icon = <XIcon />;
                                    }

                                    return (
                                        <div key={oIndex} className={`flex items-center p-3 border rounded-lg ${optionClass}`}>
                                            <span className="flex-grow">{opt.text}</span>
                                            {icon && <div className="ml-3 flex-shrink-0">{icon}</div>}
                                        </div>
                                    );
                                })}
                            </div>
                            {!isQuestionCorrect && q.explanation && (
                                <div className="mt-4 p-4 bg-amber-50 border-l-4 border-amber-400 rounded-r-lg">
                                    <h4 className="font-semibold text-amber-800">Explication :</h4>
                                    <p className="text-amber-700 text-sm">{q.explanation}</p>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Results;
