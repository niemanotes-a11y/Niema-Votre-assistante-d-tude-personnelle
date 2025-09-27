export enum QuizType {
  QCM = 'QCM',
  QCU = 'QCU',
}

export enum GradingMode {
  TOR = 'TOR',
  FALSE_ELIMINATES = 'FALSE_ELIMINATES',
}

export const GRADING_MODE_DETAILS = {
  [GradingMode.TOR]: {
    label: "Mode TOR (Tout ou Rien)",
    description: "Vous devez cocher toutes les bonnes réponses, et seulement les bonnes réponses, pour avoir les points."
  },
  [GradingMode.FALSE_ELIMINATES]: {
    label: "Réponse fausse éliminatoire",
    description: "Chaque bonne réponse cochée rapporte des points, mais une seule mauvaise réponse cochée annule tous les points de la question."
  }
};

export const QUIZ_TYPE_DETAILS = {
  [QuizType.QCM]: {
    label: "QCM (Choix Multiples)",
    description: "Plusieurs réponses peuvent être correctes pour chaque question."
  },
  [QuizType.QCU]: {
    label: "QCU (Choix Unique)",
    description: "Une seule réponse est correcte par question."
  }
};
