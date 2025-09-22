import { Routes } from '@angular/router';
import { SimpleLoginComponent } from './simple-login/simple-login';
import { CreateFlashcardComponent } from './create-flashcard/create-flashcard';
import { ReviewFlashcardComponent } from './review-flashcard/review-flashcard';
import { DeckComponent } from './deck/deck';
import { DeckDetailsComponent } from './deck-details/deck-details';
import { AddCreditsComponent } from './add-credits/add-credits.component';
import { authGuard } from './auth.guard';
import { AuthCallbackComponent } from './auth-callback/auth-callback.component';
import { Register } from './register/register';

export const routes: Routes = [
  { path: 'login', component: SimpleLoginComponent },
  { path: 'register', component: Register },
  { path: 'auth/callback', component: AuthCallbackComponent },
  
  // Rotas protegidas
  { path: '', component: DeckComponent, canActivate: [authGuard] },
  { path: 'add-credits', component: AddCreditsComponent, canActivate: [authGuard] },
  { path: 'create-flashcard', component: CreateFlashcardComponent, canActivate: [authGuard] },
  { path: 'create-flashcard/:deckId', component: CreateFlashcardComponent, canActivate: [authGuard] },
  { path: 'review-flashcard/:deckId', component: ReviewFlashcardComponent, canActivate: [authGuard] },
  { path: 'deck-details/:deckId', component: DeckDetailsComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];