import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DeckService } from '../services/deck.service';
import { FlashcardService } from '../services/flashcard.service';
import { ReviewService } from '../services/review.service';
import { Deck } from '../models/deck.model';
import { FlashCard } from '../models/flashcard.model';
import { ImageStyle, ImageStyleLabel } from '../models/image-style.model';

@Component({
  selector: 'app-deck-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './deck-details.html'
})
export class DeckDetailsComponent implements OnInit {
  deck: Deck | null = null;
  flashcardCount: number = 0;
  reviewCount: number = 0;
  selectedDeck: Deck | null = null;
  showAdvancedSettings = false;

  imageStyleValues = Object.values(ImageStyle) as ImageStyle[];
  imageStyleLabel = ImageStyleLabel;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private deckService: DeckService,
    private flashcardService: FlashcardService,
    private reviewService: ReviewService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const deckId = params.get('deckId');
      if (deckId) {
        // ✅ CORREÇÃO: Voltamos a usar getDecks() e o método .find()
        this.deckService.getDecks().subscribe(decks => {
          this.deck = decks.find(d => d.id == deckId) || null;

          if (this.deck) {
            this.loadFlashcardCount(this.deck.id);
            this.loadReviewCount(this.deck.id);
          }
          this.cdr.detectChanges();
        });
      }
    });
  }

  loadFlashcardCount(deckId: string): void {
    this.flashcardService.getFlashcardsByDeck(deckId).subscribe((flashcards: FlashCard[]) => {
      this.flashcardCount = flashcards ? flashcards.length : 0;
      this.cdr.detectChanges();
    });
  }

  loadReviewCount(deckId: string): void {
    this.reviewService.getByDeckIdAndNextReviewBeforeOrderByNextReview(deckId).subscribe(flashcards => {
      this.reviewCount = flashcards ? flashcards.length : 0;
      this.cdr.detectChanges();
    });
  }

  goToReview(): void {
    if (this.deck) {
      this.router.navigate(['/review-flashcard', this.deck.id]);
    }
  }

  goToCreateFlashcard(): void {
    if (this.deck) {
      this.router.navigate(['/create-flashcard', this.deck.id]);
    }
  }

  goToCreateMultipleFlashcards(): void {
    if (this.deck) {
      this.router.navigate(['/create-flashcard', this.deck.id], { queryParams: { mode: 'multiple' } });
    }
  }

  openSettings(deck: Deck): void {
    this.selectedDeck = { ...deck };
  }

  closeSettings(): void {
    this.selectedDeck = null;
  }

  updateDeck(): void {
    if (this.selectedDeck) {
      this.deckService.updateDeck(this.selectedDeck.id, this.selectedDeck).subscribe(() => {
        // Recarrega a lista completa para atualizar a visualização
        this.deckService.getDecks().subscribe(decks => {
          this.deck = decks.find(d => d.id == this.selectedDeck!.id) || null;
          this.cdr.detectChanges();
        });
        this.closeSettings();
      });
    }
  }

  deleteDeck(): void {
    if (this.selectedDeck) {
      this.deckService.deleteDeck(this.selectedDeck.id).subscribe(() => {
        this.router.navigate(['/']);
      });
    }
  }

  toggleAdvancedSettings(): void {
    this.showAdvancedSettings = !this.showAdvancedSettings;
  }
}