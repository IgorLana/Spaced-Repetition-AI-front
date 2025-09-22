import { ImageStyle } from "./image-style.model";
import { DeckType } from "./deck-type.model";

export interface Deck {
  id: string;
  name: string;
  description: string;
  targetLanguage: string | null;
  sourceLanguage: string | null;
  audioPath: string;
  imagePath: string;
  easeFactor: number;
  generateImage: boolean;
  generateAudio: boolean;
  deckType: DeckType;
  imageStyle: ImageStyle;
}