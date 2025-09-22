import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Deck } from '../models/deck.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DeckService {
  private apiUrl = `${environment.apiUrl}/api/deck`;

  constructor(private http: HttpClient) { }

  getDecks(): Observable<Deck[]> {
    return this.http.get<Deck[]>(this.apiUrl);
  }

  // ✅ CORREÇÃO: Método getDeckById foi removido para voltar ao comportamento original.

  createDeck(deck: Deck): Observable<void> {
    return this.http.post<void>(this.apiUrl, deck);
  }

  updateDeck(id: string, deck: Partial<Deck>): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, deck);
  }

  deleteDeck(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}