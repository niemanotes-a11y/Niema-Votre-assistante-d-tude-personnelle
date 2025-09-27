import { Question } from '../types';

const STORAGE_KEY_PREFIX = 'niema_quiz_';

/**
 * Saves a question bank to localStorage.
 * @param fileName The name of the file, used as a key.
 * @param questions The array of questions to save.
 */
export function saveQuestionBank(fileName: string, questions: Question[]): void {
  try {
    const key = `${STORAGE_KEY_PREFIX}${fileName}`;
    const data = JSON.stringify(questions);
    localStorage.setItem(key, data);
  } catch (error) {
    console.error("Erreur lors de la sauvegarde du quiz dans localStorage:", error);
  }
}

/**
 * Retrieves a question bank from localStorage.
 * @param fileName The name of the file to look up.
 * @returns The array of questions or null if not found.
 */
export function getQuestionBank(fileName: string): Question[] | null {
  try {
    const key = `${STORAGE_KEY_PREFIX}${fileName}`;
    const data = localStorage.getItem(key);
    if (data) {
      return JSON.parse(data) as Question[];
    }
    return null;
  } catch (error) {
    console.error("Erreur lors de la récupération du quiz depuis localStorage:", error);
    return null;
  }
}

/**
 * Deletes a question bank from localStorage.
 * @param fileName The name of the file to delete.
 */
export function deleteQuestionBank(fileName: string): void {
    try {
        const key = `${STORAGE_KEY_PREFIX}${fileName}`;
        localStorage.removeItem(key);
    } catch (error) {
        console.error("Erreur lors de la suppression du quiz de localStorage:", error);
    }
}


/**
 * Lists all saved quizzes.
 * @returns An array of objects with fileName and questionCount.
 */
export function listSavedQuizzes(): { fileName: string; questionCount: number }[] {
  const quizzes: { fileName: string; questionCount: number }[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_KEY_PREFIX)) {
        const fileName = key.substring(STORAGE_KEY_PREFIX.length);
        const bank = getQuestionBank(fileName);
        if (bank) {
          quizzes.push({
            fileName,
            questionCount: bank.length,
          });
        }
      }
    }
  } catch (error) {
    console.error("Erreur lors du listage des quiz sauvegardés:", error);
  }
  return quizzes;
}
