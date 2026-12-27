export interface ClueSegment {
  text: string;
  hint?: string; // 若有值，代表是紅點關鍵字，懸停顯示白話批註
}

export interface Recipe {
  id: string;
  title: string;
  image: string;
  book: string;
  npcName: string;
  npcIntro: string;
  price: number;
  fameReward: number;
  clues: ClueSegment[];
  requiredIngredients: string[];
  requiredPrep: string;
  requiredCook: string;
  failNotes: Record<string, string>; // 特定錯誤組合的趣味評語
  storyQuestion: {
    question: string;
    options: string[];
    answerIndex: number;
    correctFeedback: string; // 答對時的專屬稱讚與典故
    wrongFeedback: string;   // 答錯時的 NPC 吐槽與正確解說
  };
  winSpeech: string;
}