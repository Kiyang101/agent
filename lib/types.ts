export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctAnswerIndex: number;
  mal_id: number;
}

export interface AnimeContext {
  title: string;
  imageUrl: string | null;
  synopsis: string | null;
}

export interface QuestionsResponse {
  questions: QuizQuestion[];
}
