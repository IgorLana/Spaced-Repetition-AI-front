// src/app/models/flashcard.model.ts
export interface FlashCard {
  id?: string;
  front: string;
  back: string;
  imagePath?: string;
  audioPath?: string;
  createdDate?: Date;
  lastReview?: Date;
  nextReview?: Date;
  interval?: number;
  easeFactor?: number;
  deckId?: string;
  // ✅ REMOÇÃO: Os campos imageBase64 e audioBase64 não são mais necessários
  // na arquitetura de upload direto para o S3.
}

// Interface para a resposta da geração completa com IA
export interface GeneratedFlashCard {
  frontText: string;
  backText: string;
  imageBase64: string | null;
  audioBase64: string | null;
}