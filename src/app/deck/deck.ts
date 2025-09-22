import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Deck } from '../models/deck.model';
import { DeckService } from '../services/deck.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { Language, LanguageLabel } from '../models/language.model';
import { DeckType } from '../models/deck-type.model';
import { ImageStyle, ImageStyleLabel } from '../models/image-style.model';

@Component({
  selector: 'app-deck',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './deck.html',
  styleUrls: ['./deck.css']
})
export class DeckComponent implements OnInit, OnDestroy {

  decks: Deck[] = [];
  showCreateDeckModal: boolean = false;

  // ✅ CORREÇÃO: Inicialização agora corresponde à interface Deck, sem os campos de prompt.
  newDeck: Deck = {
    id: '',
    name: '',
    description: '',
    targetLanguage: Language.INGLES_EUA,
    sourceLanguage: Language.PORTUGUES_BRASIL,
    audioPath: '',
    imagePath: '',
    easeFactor: 2.5,
    generateImage: true,
    generateAudio: true,
    deckType: DeckType.LANGUAGE,
    imageStyle: ImageStyle.PHOTOREALISM_STYLE
  };

  languageValues = Object.values(Language);
  languageLabel = LanguageLabel;
  deckTypeValues = Object.values(DeckType);
  deckType = DeckType;
  imageStyleValues = Object.values(ImageStyle) as ImageStyle[];
  imageStyleLabel = ImageStyleLabel;

  constructor(
    private deckService: DeckService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadDecks();
  }

  ngOnDestroy(): void {
  }

  loadDecks(): void {
    this.deckService.getDecks().subscribe(decks => {
      this.decks = decks || [];
      this.cdr.detectChanges();
    });
  }

  goToDeckDetails(id: string): void {
    this.router.navigate(['/deck-details', id]);
  }

  openCreateDeckModal(): void {
    this.showCreateDeckModal = true;
  }

  closeCreateDeckModal(): void {
    this.showCreateDeckModal = false;
    // ✅ CORREÇÃO: Reset do objeto também corresponde à interface.
    this.newDeck = {
      id: '',
      name: '',
      description: '',
      targetLanguage: Language.INGLES_EUA,
      sourceLanguage: Language.PORTUGUES_BRASIL,
      audioPath: '',
      imagePath: '',
      easeFactor: 2.5,
      generateImage: true,
      generateAudio: true,
      deckType: DeckType.LANGUAGE,
      imageStyle: ImageStyle.PHOTOREALISM_STYLE
    };
  }

  createDeck(): void {
    // Não precisa mais de um payload separado, o objeto newDeck já está correto.
    this.deckService.createDeck(this.newDeck).subscribe(() => {
      this.loadDecks();
      this.closeCreateDeckModal();
    });
  }

  onDeckTypeChange(): void {
    if (this.newDeck.deckType === DeckType.GENERAL) {
      this.newDeck.targetLanguage = null;
      this.newDeck.sourceLanguage = null;
    } else {
      this.newDeck.targetLanguage = Language.INGLES_EUA;
      this.newDeck.sourceLanguage = Language.PORTUGUES_BRASIL;
    }
  }

  onGenerateAudioChange(event: Event): void {
    this.newDeck.generateAudio = (event.target as HTMLInputElement).checked;
    this.cdr.detectChanges();
  }

  onGenerateImageChange(event: Event): void {
    this.newDeck.generateImage = (event.target as HTMLInputElement).checked;
    this.cdr.detectChanges();
  }
}