// src/app/create-flashcard/create-flashcard.ts
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FlashcardService, MediaResponse } from '../services/flashcard.service';
import { FlashCard, GeneratedFlashCard } from '../models/flashcard.model';
import { DeckService } from '../services/deck.service';
import { Deck } from '../models/deck.model';
import { environment } from '../../environments/environment';
import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientModule } from '@angular/common/http';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { ImageStyle, ImageStyleLabel } from '../models/image-style.model';
import { DeckType } from '../models/deck-type.model';
import { forkJoin, of, Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-create-flashcard',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './create-flashcard.html',
  styleUrls: ['./create-flashcard.css']
})
export class CreateFlashcardComponent implements OnInit {

  flashcard: Partial<FlashCard> = { front: '', back: '' };
  generatedImagePreviewUrl: SafeUrl | null = null;
  generatedAudioPreviewUrl: SafeUrl | null = null;
  fullAiPrompt: string = '';
  imagePrompt: string = '';
  audioPrompt: string = '';
  showImagePrompt: boolean = false;
  showAudioPrompt: boolean = false;
  isLoadingFull: boolean = false;
  isLoadingImage: boolean = false;
  isLoadingAudio: boolean = false;
  
  deckId: string | null = null;

  imageStyleValues = Object.values(ImageStyle) as ImageStyle[];
  imageStyleLabel = ImageStyleLabel;
  selectedImageStyle: ImageStyle = ImageStyle.PHOTOREALISM_STYLE;
  public apiBaseUrl = environment.apiUrl.replace('/api', '');

  showMultipleMode = false;
  isLoadingMultiple = false;
  multiplePrompt = '';
  multipleQuantity = 5;
  generatedCards: FlashCard[] = [];

  userImageFile: File | null = null;
  userAudioFile: File | null = null;
  private rawBase64Image: string | null = null;
  private rawBase64Audio: string | null = null;
  
  constructor(
    private flashcardService: FlashcardService,
    private deckService: DeckService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.deckId = this.route.snapshot.paramMap.get('deckId');
    const mode = this.route.snapshot.queryParamMap.get('mode');

    if (mode === 'multiple') {
      this.showMultipleMode = true;
    }

    if (!this.deckId) {
      console.error('Nenhum ID de deck fornecido na rota!');
    }
  }

  generateMultiple(): void {
    if (!this.multiplePrompt || !this.multipleQuantity || !this.deckId) {
      alert('Por favor, digite um prompt e uma quantidade.');
      return;
    }
    this.isLoadingMultiple = true;
    this.flashcardService.generateMultipleFlashcards(this.multiplePrompt, this.multipleQuantity).subscribe({
      next: (cards) => {
        this.generatedCards = cards;
        this.isLoadingMultiple = false;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error generating multiple flashcards:', err);
        alert(err.error?.message || 'Erro ao gerar múltiplos flashcards.');
        this.isLoadingMultiple = false;
      }
    });
  }

  saveGeneratedCard(card: FlashCard, index: number): void {
    if (!card.front || !this.deckId) {
      alert('O campo "Frente" é obrigatório.');
      return;
    }
    this.flashcardService.createFlashcard(this.deckId, card).subscribe({
      next: () => {
        alert(`Flashcard "${card.front}" salvo com sucesso!`);
        this.removeGeneratedCard(index);
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error saving flashcard:', err);
        alert('Erro ao salvar o flashcard.');
      }
    });
  }

  removeGeneratedCard(index: number): void {
    this.generatedCards.splice(index, 1);
    this.cdr.detectChanges();
  }

  generateImage(): void {
    if (!this.imagePrompt || !this.selectedImageStyle) {
      alert('Por favor, digite um prompt e selecione um estilo para a imagem.');
      return;
    }
    this.isLoadingImage = true;
    this.flashcardService.generateImage(this.imagePrompt, this.selectedImageStyle).subscribe({
      next: (response: MediaResponse) => {
        const imageUrl = `data:${response.mimeType};base64,${response.imageBase64}`;
        this.rawBase64Image = imageUrl;
        this.generatedImagePreviewUrl = this.sanitizer.bypassSecurityTrustUrl(imageUrl);
        this.isLoadingImage = false;
        this.showImagePrompt = false;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error generating image:', err);
        alert(err.error?.message || 'Erro ao gerar imagem.');
        this.isLoadingImage = false;
      }
    });
  }

  generateAudio(): void {
    if (!this.audioPrompt) return;
    this.isLoadingAudio = true;
    this.flashcardService.generateAudio(this.audioPrompt).subscribe({
      next: (response: MediaResponse) => {
        const audioUrl = `data:${response.mimeType};base64,${response.audioBase64}`;
        this.rawBase64Audio = audioUrl;
        this.generatedAudioPreviewUrl = this.sanitizer.bypassSecurityTrustUrl(audioUrl);
        this.isLoadingAudio = false;
        this.showAudioPrompt = false;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error generating audio:', err);
        alert(err.error?.message || 'Erro ao gerar áudio.');
        this.isLoadingAudio = false;
      }
    });
  }

  generateAllWithAi(): void {
    if (!this.fullAiPrompt || !this.deckId) {
      alert('Por favor, digite um prompt.');
      return;
    }
    this.isLoadingFull = true;
    this.flashcardService.generateAiFlashcard(this.fullAiPrompt, this.deckId).subscribe({
      next: (generatedCard: GeneratedFlashCard) => {
        this.flashcard.front = generatedCard.frontText;
        this.flashcard.back = generatedCard.backText;
        if (generatedCard.imageBase64) {
          const imageUrl = `data:image/png;base64,${generatedCard.imageBase64}`;
          this.rawBase64Image = imageUrl;
          this.generatedImagePreviewUrl = this.sanitizer.bypassSecurityTrustUrl(imageUrl);
        } else {
          this.rawBase64Image = null;
          this.generatedImagePreviewUrl = null;
        }
        if (generatedCard.audioBase64) {
          const audioUrl = `data:audio/wav;base64,${generatedCard.audioBase64}`;
          this.rawBase64Audio = audioUrl;
          this.generatedAudioPreviewUrl = this.sanitizer.bypassSecurityTrustUrl(audioUrl);
        } else {
          this.rawBase64Audio = null;
          this.generatedAudioPreviewUrl = null;
        }
        this.isLoadingFull = false;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error generating with full AI:', err);
        alert(err.error?.message || 'Erro ao gerar flashcard com IA.');
        this.isLoadingFull = false;
      }
    });
  }

  onFileSelected(event: Event, mediaType: 'image' | 'audio'): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    if (mediaType === 'image') {
      this.userImageFile = file;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.generatedImagePreviewUrl = this.sanitizer.bypassSecurityTrustUrl(e.target?.result as string);
        this.rawBase64Image = e.target?.result as string;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    } else {
      this.userAudioFile = file;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.generatedAudioPreviewUrl = this.sanitizer.bypassSecurityTrustUrl(e.target?.result as string);
        this.rawBase64Audio = e.target?.result as string;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  removeUserFile(mediaType: 'image' | 'audio'): void {
    if (mediaType === 'image') {
      this.userImageFile = null;
      this.generatedImagePreviewUrl = null;
      this.rawBase64Image = null;
    } else {
      this.userAudioFile = null;
      this.generatedAudioPreviewUrl = null;
      this.rawBase64Audio = null;
    }
    this.cdr.detectChanges();
  }
  
  saveFlashcard(): void {
    if (!this.flashcard.front || !this.flashcard.back || !this.deckId) {
      alert('Os campos "Frente" e "Verso" são obrigatórios.');
      return;
    }
  
    const imageToUpload = this.userImageFile || this.rawBase64Image;
    const audioToUpload = this.userAudioFile || this.rawBase64Audio;
    const uploadObservables: Observable<{path: string}>[] = [];

    if (imageToUpload) {
      uploadObservables.push(this.uploadMedia(imageToUpload as File | string, 'image'));
    } else {
      uploadObservables.push(of({path: ''}));
    }

    if (audioToUpload) {
      uploadObservables.push(this.uploadMedia(audioToUpload as File | string, 'audio'));
    } else {
      uploadObservables.push(of({path: ''}));
    }
  
    forkJoin(uploadObservables).subscribe({
      next: (results) => {
        const payload: Partial<FlashCard> = {
          ...this.flashcard,
          imagePath: results[0].path || undefined,
          audioPath: results[1].path || undefined,
        };
        
        this.flashcardService.createFlashcard(this.deckId!, payload as FlashCard).subscribe({
          next: () => {
            alert('Flashcard criado com sucesso!');
            this.router.navigate(['/deck-details', this.deckId]);
          },
          error: (err: HttpErrorResponse) => {
            console.error('Error saving flashcard:', err);
            alert('Erro ao salvar o flashcard.');
          }
        });
      },
      error: (err) => {
        console.error('Erro no upload de arquivos:', err);
        alert('Erro ao fazer upload dos arquivos.');
      }
    });
  }
  
  private uploadMedia(fileOrBase64: File | string, mediaType: 'image' | 'audio'): Observable<{path: string}> {
    let file: File;
    if (typeof fileOrBase64 === 'string') {
      const fileName = `ai_generated_${Date.now()}.${mediaType === 'image' ? 'png' : 'wav'}`;
      const blob = this.dataURItoBlob(fileOrBase64);
      file = new File([blob], fileName, { type: blob.type });
    } else {
      file = fileOrBase64;
    }

    return this.flashcardService.getPresignedUploadUrl(file.name).pipe(
      switchMap(response => {
        // ✅ CORREÇÃO: Passa o tipo de arquivo do objeto File
        return this.flashcardService.uploadFileToS3(response.url, file, file.type).pipe(
          switchMap(() => {
            const s3Path = response.url.split('?')[0];
            const cloudfrontKey = s3Path.replace(`https://${environment.bucketName}.s3.${environment.awsRegion}.amazonaws.com/`, '');
            return of({path: cloudfrontKey});
          })
        );
      })
    );
  }
  
  private dataURItoBlob(dataURI: string): Blob {
    const byteString = atob(dataURI.split(',')[1]);
    const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeString });
  }
}