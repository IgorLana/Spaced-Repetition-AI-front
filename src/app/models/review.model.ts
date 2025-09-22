
import { ReviewRating } from './review-rating.model';

export interface Review {
  id: string;
  deckId: string;
  flashCardId: string;
  rating: ReviewRating;
  reviewDate: Date;
  nextReviewDate: Date;
  interval: number;
  easeFactor: number;
  timeSpent: number;
}
