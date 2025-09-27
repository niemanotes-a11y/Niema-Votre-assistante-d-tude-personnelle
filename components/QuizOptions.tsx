import React, { useState } from 'react';
import { QuizType, GradingMode } from '../constants';
import { GRADING_MODE_DETAILS, QUIZ_TYPE_DETAILS } from '../constants';

interface QuizOptionsProps {
  onGenerate: (options: {quizType: QuizType, gradingMode: GradingMode, numQuestions: number}) => void;
  error: string | null;
  isPreloaded: boolean;
  fileName: string;
  onBackToHome: () => void;
}

const QuizOptions: React.FC<QuizOptionsProps> = ({ onGenerate, error, isPreloaded, fileName, onBackToHome }) => {
  const [quizType, setQuizType] = useState<QuizType>(QuizType.QCM);
  const [gradingMode, setGradingMode] = useState<GradingMode>(GradingMode.FALSE_ELIMINATES);
  const [numQuestions, setNumQuestions] = useState<number>(20);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({quizType, gradingMode, numQuestions});
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="border-b pb-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold text-emerald-800">Personnalisez votre Quiz</h2>
            <button
              type="button"
              onClick={onBackToHome}
              className="text-sm font-medium text-emerald-600 hover:text-emerald-800 transition-colors"
              aria-label="Retour à l'accueil"
            >
              &larr; Retour à l'accueil
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-2">Fichier: <span className="font-medium">{fileName}</span></p>
        </div>

        {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
                <p className="font-bold">Erreur</p>
                <p>{error}</p>
            </div>
        )}
        
        {isPreloaded && (
             <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 rounded-md" role="alert">
                <p>Un quiz sauvegardé a été trouvé pour ce fichier. Vous pouvez démarrer le quiz directement avec les questions existantes, ou en générer de nouvelles en changeant les options ci-dessous (cela écrasera le quiz actuel).</p>
            </div>
        )}

        {/* Number of Questions Selection */}
        <fieldset>
          <legend className="text-lg font-medium text-gray-800 mb-4">Nombre de questions à générer</legend>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              min="10"
              max="100"
              value={numQuestions}
              onChange={(e) => setNumQuestions(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              aria-label="Nombre de questions à générer"
              disabled={isPreloaded}
            />
            <span className="font-semibold text-emerald-800 bg-emerald-100 rounded-md px-3 py-1 text-center w-20">
              {numQuestions}
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-2">Le slider est désactivé si un quiz existe déjà. Pour générer de nouvelles questions, supprimez l'ancien quiz depuis l'historique.</p>
        </fieldset>
        
        {/* Quiz Type Selection */}
        <fieldset>
          <legend className="text-lg font-medium text-gray-800 mb-4">Type de question</legend>
          <div className="space-y-4">
            {(Object.keys(QUIZ_TYPE_DETAILS) as Array<keyof typeof QUIZ_TYPE_DETAILS>).map((key) => (
              <label key={key} htmlFor={key} className="flex items-start p-4 border rounded-lg cursor-pointer transition-all hover:border-emerald-500 has-[:checked]:bg-emerald-50 has-[:checked]:border-emerald-500">
                <input
                  type="radio" id={key} name="quizType" value={key} checked={quizType === key} onChange={() => setQuizType(key as QuizType)}
                  className="mt-1 h-4 w-4 text-emerald-600 border-gray-300 focus:ring-emerald-500"
                />
                <div className="ml-3 text-sm">
                  <span className="font-semibold text-gray-900">{QUIZ_TYPE_DETAILS[key].label}</span>
                  <p className="text-gray-500">{QUIZ_TYPE_DETAILS[key].description}</p>
                </div>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Grading Mode Selection */}
        <fieldset>
          <legend className="text-lg font-medium text-gray-800 mb-4">Méthode de notation</legend>
          <div className="space-y-4">
             {(Object.keys(GRADING_MODE_DETAILS) as Array<keyof typeof GRADING_MODE_DETAILS>).map((key) => (
              <label key={key} htmlFor={key} className="flex items-start p-4 border rounded-lg cursor-pointer transition-all hover:border-emerald-500 has-[:checked]:bg-emerald-50 has-[:checked]:border-emerald-500">
                <input
                  type="radio" id={key} name="gradingMode" value={key} checked={gradingMode === key} onChange={() => setGradingMode(key as GradingMode)}
                  className="mt-1 h-4 w-4 text-emerald-600 border-gray-300 focus:ring-emerald-500"
                />
                <div className="ml-3 text-sm">
                  <span className="font-semibold text-gray-900">{GRADING_MODE_DETAILS[key].label}</span>
                  <p className="text-gray-500">{GRADING_MODE_DETAILS[key].description}</p>
                </div>
              </label>
            ))}
          </div>
        </fieldset>
        
        <button
          type="submit"
          className="w-full bg-emerald-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-transform transform hover:scale-105"
        >
          {isPreloaded ? 'Démarrer le quiz' : 'Générer et démarrer le quiz'}
        </button>
      </form>
    </div>
  );
};

export default QuizOptions;