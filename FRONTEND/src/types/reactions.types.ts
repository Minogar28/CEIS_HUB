export type ReactionType = 'news' | 'events' | 'seedbeds';

export interface ReactionSummary {
  id: string;
  likes: number;
  liked: boolean;
  rating: { average: number | null; count: number; mine: number | null };
}
