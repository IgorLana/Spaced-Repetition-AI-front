// src/app/services/flashcard.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FlashCard, GeneratedFlashCard } from '../models/flashcard.model';
import { environment } from '../../environments/environment';
import { ImageStyle } from '../models/image-style.model';

export interface MediaResponse {
  imageBase64?: string;
  audioBase64?: string;
  mimeType: string;
}

// ✅ NOVO: Interface para a resposta da API do backend com o Content-Type
export interface PresignedUrlResponse {
  url: string;
  contentType: string;
}

@Injectable({
  providedIn: 'root'
})
export class FlashcardService {
  private apiUrl = `${environment.apiUrl}/api`;

  constructor(private http: HttpClient) { }

  /**
   * Gera múltiplos flashcards a partir de um prompt e uma quantidade.
   * @param prompt O tópico para os flashcards.
   * @param numberOfTasks A quantidade de flashcards a serem gerados.
   * @returns Um Observable com uma lista de flashcards.
   */
  generateMultipleFlashcards(prompt: string, numberOfTasks: number): Observable<FlashCard[]> {
    const params = new HttpParams()
      .set('prompt', prompt)
      .set('numberOfTasks', numberOfTasks.toString());
    return this.http.post<FlashCard[]>(`${this.apiUrl}/text/createMultipleFlashcards`, null, { params });
  }

  generateImage(prompt: string, imageStyle: ImageStyle): Observable<MediaResponse> {
    const params = new HttpParams()
      .set('prompt', prompt)
      .set('imageStyle', imageStyle);
    return this.http.post<MediaResponse>(`${this.apiUrl}/image`, null, { params });
  }

  generateAudio(prompt: string): Observable<MediaResponse> {
    const params = new HttpParams().set('prompt', prompt);
    return this.http.post<MediaResponse>(`${this.apiUrl}/audio`, null, { params });
  }

  // ✅ ATUALIZAÇÃO: Agora o método espera um objeto com URL e contentType
  getPresignedUploadUrl(fileName: string): Observable<PresignedUrlResponse> {
    const params = new HttpParams().set('fileName', fileName);
    return this.http.get<PresignedUrlResponse>(`${this.apiUrl}/flashcard/upload-url`, { params });
  }

  // ✅ CORREÇÃO: Adiciona o cabeçalho X-Skip-Auth para instruir o interceptor.
  uploadFileToS3(url: string, file: File, mimeType: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': mimeType,
      'X-Skip-Auth': 'true' // Este cabeçalho fará com que o JWT interceptor ignore a requisição
    });
    return this.http.put(url, file, { headers });
  }
  
  createFlashcard(deckId: string, flashcard: FlashCard): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/flashcard?deckId=${deckId}`, flashcard);
  }

  generateAiFlashcard(prompt: string, deckId: string): Observable<GeneratedFlashCard> {
    const params = new HttpParams().set('prompt', prompt).set('deckId', deckId);
    return this.http.post<GeneratedFlashCard>(`${this.apiUrl}/flashcard/ai`, null, { params });
  }

  updateFlashcard(id: string, flashcard: Partial<FlashCard>): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/flashcard/${id}`, flashcard);
  }

  deleteFlashcard(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/flashcard/${id}`);
  }

  getFlashcardsByDeck(deckId: string): Observable<FlashCard[]> {
    return this.http.get<FlashCard[]>(`${this.apiUrl}/flashcard?deckId=${deckId}`);
  }
}