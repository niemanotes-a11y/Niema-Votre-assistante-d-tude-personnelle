import React, { useState, useCallback, useEffect } from 'react';
import { AppState, Question, SharedResultsData } from './types';
import { GradingMode, QuizType } from './constants';
import { generateQuizFromText } from './services/geminiService';
import { parsePdf } from './services/pdfParser';
import { parsePptx } from './services/pptxParser';
import * as storage from './services/storageService';

import Header from './components/Header';
import FileUpload from './components/FileUpload';
import QuizOptions from './components/QuizOptions';
import Loader from './components/Loader';
import Quiz from './components/Quiz';
import Results from './components/Results';
import History from './components/History';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.UPLOAD);
  const [selectedFile, setSelectedFile] = useState<{name: string} | null>(null);
  const [questionBank, setQuestionBank] = useState<Question[]>([]);
  const [activeQuizQuestions, setActiveQuizQuestions] = useState<Question[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: number[] }>({});
  const [score, setScore] = useState<number>(0);
  const [totalPossibleScore, setTotalPossibleScore] = useState<number>(0);
  const [timeTaken, setTimeTaken] = useState<number>(0);
  const [quizType, setQuizType] = useState<QuizType>(QuizType.QCM);
  const [gradingMode, setGradingMode] = useState<GradingMode>(GradingMode.FALSE_ELIMINATES);
  const [sharedResultsData, setSharedResultsData] = useState<SharedResultsData | null>(null);

  useEffect(() => {
    const hash = window.location.hash.substring(1);
    if (hash) {
      try {
        const decodedData = JSON.parse(atob(hash)) as SharedResultsData;
        setSharedResultsData(decodedData);
        setAppState(AppState.SHARED_RESULTS);
        window.location.hash = ''; // Clear hash to avoid re-triggering
      } catch (e) {
        console.error("Failed to parse shared results from URL hash", e);
      }
    }
  }, []);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    const existingBank = storage.getQuestionBank(file.name);
    if (existingBank) {
      setQuestionBank(existingBank);
    }
    setAppState(AppState.OPTIONS);
    setError(null);
  };

  const handleQuizGeneration = useCallback(async (options: {quizType: QuizType, gradingMode: GradingMode, numQuestions: number}) => {
    if (!selectedFile) {
      setError("Aucun fichier n'a été sélectionné.");
      return;
    }

    const { quizType, gradingMode, numQuestions } = options;

    setAppState(AppState.GENERATING);
    setError(null);
    setQuizType(quizType);
    setGradingMode(gradingMode);

    try {
      let currentQuestionBank = questionBank;
      // If the bank is empty for this file, generate questions.
      if (currentQuestionBank.length === 0 && selectedFile instanceof File) {
          let fileText = '';
          const fileName = selectedFile.name.toLowerCase();
          
          if (fileName.endsWith('.pdf')) {
            fileText = await parsePdf(selectedFile);
          } else if (fileName.endsWith('.pptx')) {
            fileText = await parsePptx(selectedFile);
          } else {
            throw new Error("Format de fichier non pris en charge. Veuillez utiliser un PDF ou un PPTX.");
          }
          
          if (fileText.trim().length < 100) {
            throw new Error("Le contenu du fichier est trop court pour générer un quiz de qualité.");
          }

          const generatedQuestions = await generateQuizFromText(fileText, quizType, numQuestions);
          if (generatedQuestions.length === 0) {
            throw new Error("L'API n'a pas pu générer de questions à partir de ce fichier. Le contenu est peut-être inadapté.");
          }
          storage.saveQuestionBank(selectedFile.name, generatedQuestions);
          currentQuestionBank = generatedQuestions;
          setQuestionBank(currentQuestionBank);
      }
      
      if (currentQuestionBank.length === 0) {
        throw new Error("Aucune question n'est disponible pour ce quiz. Essayez d'en générer de nouvelles.");
      }

      setActiveQuizQuestions(currentQuestionBank);
      setUserAnswers({});
      setAppState(AppState.QUIZ);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "Une erreur inconnue est survenue.";
      setError(`Erreur lors de la génération du quiz : ${errorMessage}`);
      setAppState(AppState.OPTIONS);
    }
  }, [selectedFile, questionBank]);

  const handleQuizComplete = (finalAnswers: { [key: number]: number[] }, finalScore: number, maxScore: number, time: number) => {
    setUserAnswers(finalAnswers);
    setScore(finalScore);
    setTotalPossibleScore(maxScore);
    setTimeTaken(time);
    setAppState(AppState.RESULTS);
  };
  
  const handleRestart = () => {
    setSelectedFile(null);
    setQuestionBank([]);
    setActiveQuizQuestions([]);
    setUserAnswers({});
    setError(null);
    setScore(0);
    setTotalPossibleScore(0);
    setTimeTaken(0);
    setSharedResultsData(null);
    setAppState(AppState.UPLOAD);
  };

  const handleShowHistory = () => setAppState(AppState.HISTORY);

  const handleStartFromHistory = (fileName: string) => {
      const bank = storage.getQuestionBank(fileName);
      if (bank) {
          setSelectedFile({ name: fileName });
          setQuestionBank(bank);
          setAppState(AppState.OPTIONS);
      }
  };

  const handleAttemptSharedQuiz = () => {
    if (sharedResultsData) {
      setActiveQuizQuestions(sharedResultsData.questions);
      setQuizType(sharedResultsData.quizType);
      setGradingMode(sharedResultsData.gradingMode);
      setUserAnswers({});
      setScore(0);
      setTotalPossibleScore(0);
      setTimeTaken(0);
      setAppState(AppState.QUIZ);
    }
  };
  
  const renderContent = () => {
    switch (appState) {
      case AppState.UPLOAD:
        return <FileUpload onFileSelect={handleFileSelect} onShowHistory={handleShowHistory} />;
      case AppState.HISTORY:
        return <History onStartQuiz={handleStartFromHistory} onBack={handleRestart} />;
      case AppState.OPTIONS:
        return selectedFile && <QuizOptions onGenerate={handleQuizGeneration} error={error} isPreloaded={questionBank.length > 0} fileName={selectedFile.name} onBackToHome={handleRestart} />;
      case AppState.GENERATING:
        return <Loader text="Génération de votre quiz en cours... L'analyse du fichier et la création des questions peuvent prendre un moment." />;
      case AppState.QUIZ:
        return activeQuizQuestions.length > 0 && <Quiz 
            questions={activeQuizQuestions}
            quizType={quizType}
            gradingMode={gradingMode}
            onComplete={handleQuizComplete} 
        />;
      case AppState.RESULTS:
        return <Results 
            questions={activeQuizQuestions} 
            userAnswers={userAnswers} 
            score={score} 
            totalPossibleScore={totalPossibleScore} 
            timeTaken={timeTaken}
            onRestart={handleRestart}
            isSharedResult={false}
            fileName={selectedFile?.name || ''}
            quizType={quizType}
            gradingMode={gradingMode}
          />;
      case AppState.SHARED_RESULTS:
        return sharedResultsData && <Results 
            {...sharedResultsData} 
            onRestart={handleRestart} 
            onAttemptQuiz={handleAttemptSharedQuiz}
            isSharedResult={true} 
          />;
      default:
        return <FileUpload onFileSelect={handleFileSelect} onShowHistory={handleShowHistory} />;
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50 text-gray-800 font-sans">
      <Header />
      <main className="max-w-4xl mx-auto p-4 sm:p-6 md:p-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;