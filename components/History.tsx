import React, { useState, useEffect } from 'react';
import * as storage from '../services/storageService';

interface SavedQuiz {
  fileName: string;
  questionCount: number;
}

interface HistoryProps {
  onStartQuiz: (fileName: string) => void;
  onBack: () => void;
}

const History: React.FC<HistoryProps> = ({ onStartQuiz, onBack }) => {
  const [savedQuizzes, setSavedQuizzes] = useState<SavedQuiz[]>([]);

  useEffect(() => {
    setSavedQuizzes(storage.listSavedQuizzes());
  }, []);

  const handleDelete = (fileName: string) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le quiz pour "${fileName}" ?`)) {
        storage.deleteQuestionBank(fileName);
        setSavedQuizzes(storage.listSavedQuizzes());
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
      <div className="flex justify-between items-center border-b pb-4 mb-6">
        <h2 className="text-2xl font-semibold text-emerald-800">Mes Quiz Sauvegardés</h2>
        <button onClick={onBack} className="text-sm text-emerald-600 hover:underline">
            &larr; Retour
        </button>
      </div>
      
      {savedQuizzes.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Vous n'avez aucun quiz sauvegardé pour le moment.</p>
      ) : (
        <ul className="space-y-4">
          {savedQuizzes.map(({ fileName, questionCount }) => (
            <li key={fileName} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg bg-gray-50">
              <div className="mb-4 sm:mb-0">
                <p className="font-semibold text-gray-800">{fileName}</p>
                <p className="text-sm text-gray-500">{questionCount} questions disponibles</p>
              </div>
              <div className="flex space-x-2 w-full sm:w-auto">
                <button
                  onClick={() => onStartQuiz(fileName)}
                  className="flex-grow w-full px-4 py-2 bg-emerald-600 text-white font-semibold rounded-md hover:bg-emerald-700 transition-colors text-sm"
                >
                  Commencer
                </button>
                <button
                  onClick={() => handleDelete(fileName)}
                  className="px-4 py-2 bg-red-500 text-white font-semibold rounded-md hover:bg-red-600 transition-colors text-sm"
                >
                  Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default History;
