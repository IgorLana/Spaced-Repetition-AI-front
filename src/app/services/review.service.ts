import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FlashCard } from '../models/flashcard.model';
import { ReviewRating } from '../models/review-rating.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = `${environment.apiUrl}/api/review`;

  constructor(private http: HttpClient) { }

  /**
   * Envia a avaliação de um flashcard revisado.
   * @param id O ID do flashcard.
   * @param rating A nota da revisão (AGAIN, HARD, GOOD, EASY).
   * @returns Um Observable que completa quando a operação é bem-sucedida.
   */

    getByDeckIdAndNextReviewBeforeOrderByNextReview(deckId: String): Observable<FlashCard[]> {
    return this.http.get<FlashCard[]>(`${this.apiUrl}?id=${deckId}`);
  }

  reviewFlashCard(id: string, rating: ReviewRating): Observable<void> {
    const httpParams = new HttpParams().set('id', id).set('review', ReviewRating[rating]);
    return this.http.post<void>(this.apiUrl, null, { params: httpParams });
  }
}