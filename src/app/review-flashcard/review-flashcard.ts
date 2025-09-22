// src/app/review-flashcard/review-flashcard.ts
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReviewService } from '../services/review.service';
import { FlashcardService } from '../services/flashcard.service';
import { FlashCard } from '../models/flashcard.model';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs/operators';
import { ReviewRating } from '../models/review-rating.model';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { BoldTextPipe } from '../pipes/bold-text.pipe';
import { environment } from '../../environments/environment';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCog } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-review-flashcard',
  standalone: true,
  imports: [
    CommonModule,
    HttpClientModule,
    FormsModule,
    BoldTextPipe,
    FontAwesomeModule
  ],
  templateUrl: './review-flashcard.html',
  styleUrls: ['./review-flashcard.css']
})
export class ReviewFlashcardComponent implements OnInit {
  flashcardsToReview: FlashCard[] = [];
  currentFlashcard: FlashCard | null = null;
  selectedFlashcard: FlashCard | null = null;
  showBack: boolean = false;
  loading: boolean = false;
  deckId: string | null = null;

  faCog = faCog;

  // ✅ CORREÇÃO: Usa o domínio do CloudFront para a base da URL
  public cloudFrontBaseUrl = environment.cloudfrontDomain;

  ReviewRating = ReviewRating;

  constructor(
    private reviewService: ReviewService,
    private flashcardService: FlashcardService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.deckId = params.get('deckId');
      if (this.deckId) {
        this.loadFlashcards();
      }
    });
  }

  loadFlashcards(): void {
    if (!this.deckId) return;
    this.loading = true;
    this.reviewService.getByDeckIdAndNextReviewBeforeOrderByNextReview(this.deckId).pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (cards: FlashCard[]) => {
        this.flashcardsToReview = cards;
        this.currentFlashcard = this.flashcardsToReview.shift() || null;
        this.showBack = false;
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading flashcards:', err);
        alert('Erro ao carregar flashcards para revisão.');
      }
    });
  }

  revealBack(): void {
    this.showBack = true;
    this.cdr.detectChanges();
  }

  submitReview(id: string, rating: ReviewRating): void {
    this.reviewService.reviewFlashCard(id, rating).subscribe({
      next: () => {
        this.nextFlashcard();
      },
      error: (err: HttpErrorResponse) => {
        console.error('Erro ao submeter revisão:', err);
        alert('Erro ao submeter revisão.');
      }
    });
  }

  nextFlashcard(): void {
    this.currentFlashcard = this.flashcardsToReview.shift() || null;
    this.showBack = false;
    if (!this.currentFlashcard && !this.loading) {
      console.log("Revisão concluída!");
    }
    this.cdr.detectChanges();
  }

  openSettings(flashcard: FlashCard): void {
    this.selectedFlashcard = { ...flashcard };
  }

  closeSettings(): void {
    this.selectedFlashcard = null;
  }

  updateFlashcard(): void {
    if (this.selectedFlashcard && this.selectedFlashcard.id) {
      this.flashcardService.updateFlashcard(this.selectedFlashcard.id, this.selectedFlashcard).subscribe(() => {
        this.loadFlashcards();
        this.closeSettings();
      });
    }
  }

  deleteFlashcard(): void {
    if (this.selectedFlashcard && this.selectedFlashcard.id) {
      this.flashcardService.deleteFlashcard(this.selectedFlashcard.id).subscribe(() => {
        this.loadFlashcards();
        this.closeSettings();
      });
    }
  }

  onFileSelected(event: Event, mediaType: 'image' | 'audio'): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file && this.selectedFlashcard) {
      const reader = new FileReader();
      reader.onload = () => {
        if (mediaType === 'image') {
          this.selectedFlashcard!.imagePath = reader.result as string;
        } else {
          this.selectedFlashcard!.audioPath = reader.result as string;
        }
      };
      reader.readAsDataURL(file);
    }
  }

  removeMedia(mediaType: 'image' | 'audio'): void {
    if (this.selectedFlashcard) {
      if (mediaType === 'image') {
        this.selectedFlashcard.imagePath = '';
      } else {
        this.selectedFlashcard.audioPath = '';
      }
    }
  }
}