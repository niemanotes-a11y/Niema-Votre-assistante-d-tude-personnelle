import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";
import { QuizType } from "../constants";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("La clé API Gemini n'est pas configurée.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      questionText: {
        type: Type.STRING,
        description: "Le texte de la question.",
      },
      options: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: "Le texte de l'option de réponse.",
            },
            isCorrect: {
              type: Type.BOOLEAN,
              description: "Vrai si c'est une réponse correcte, sinon faux.",
            },
          },
          required: ["text", "isCorrect"],
        },
      },
      explanation: {
        type: Type.STRING,
        description: "Une explication concise basée sur le texte fourni, expliquant pourquoi les réponses incorrectes sont fausses ou pourquoi les bonnes sont correctes. Cette explication est affichée si l'utilisateur se trompe.",
      },
    },
    required: ["questionText", "options", "explanation"],
  },
};

export async function generateQuizFromText(text: string, quizType: QuizType, numQuestions: number): Promise<Question[]> {
  const quizTypeInstruction = quizType === QuizType.QCU 
    ? "Chaque question doit avoir une seule réponse correcte." 
    : "Chaque question peut avoir une ou plusieurs réponses correctes. Assure-toi qu'il y a un mélange de questions avec une seule et plusieurs bonnes réponses.";

  const prompt = `
    En te basant sur le texte suivant, agis en tant qu'expert en création de matériel pédagogique et génère une série de questions à choix multiples (QCM) en français.
    
    Instructions :
    1.  Crée exactement ${numQuestions} questions pertinentes qui couvrent les concepts clés du texte.
    2.  Les questions doivent être claires, concises et directement liées au contenu fourni.
    3.  Pour chaque question, propose 5 options de réponse.
    4.  ${quizTypeInstruction}
    5.  Fournis une brève explication pour chaque question, tirée du texte, pour aider l'étudiant à comprendre la bonne réponse en cas d'erreur.
    6.  Formate ta réponse exclusivement en JSON, en respectant le schéma fourni. N'ajoute aucun texte avant ou après le JSON.

    Texte du document :
    ---
    ${text.substring(0, 30000)}
    ---
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.5,
      },
    });

    const jsonText = response.text.trim();
    const questions = JSON.parse(jsonText) as Question[];
    
    // Data validation and cleaning
    return questions.filter(q => 
        q.questionText && 
        q.options && 
        Array.isArray(q.options) && 
        q.options.length > 1 && 
        q.options.some(opt => opt.isCorrect)
    );

  } catch (error) {
    console.error("Erreur lors de l'appel à l'API Gemini :", error);
    throw new Error("Impossible de générer le quiz. L'API a peut-être rencontré un problème ou le format de la réponse était incorrect.");
  }
}
