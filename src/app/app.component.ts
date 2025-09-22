import { Component } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from './header/header.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'spaced-repetition-frontend';

  constructor(private router: Router) {}

  // Função para verificar se a rota atual é a de login
  isLoginPage(): boolean {
    return this.router.url === '/login';
  }
}