// src/app/simple-login/simple-login.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../services/user.service';
import { environment } from '../../environments/environment';
import { AuthResponse } from '../models/auth-response.model';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-simple-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './simple-login.html',
  styleUrls: ['./simple-login.css']
})
export class SimpleLoginComponent {
  username = '';
  password = '';
  private authApiUrl = `${environment.apiUrl}/api/auth`;
  googleLoginUrl = `${environment.apiUrl}/oauth2/authorization/google`;

  constructor(
    private http: HttpClient,
    private router: Router,
    private userService: UserService,
    private cookieService: CookieService
  ) { }

  onSubmit(): void {
    if (!this.username || !this.password) {
      return;
    }
    // ✅ CORREÇÃO: Altera o nome do campo para 'email' para corresponder ao backend
    this.http.post<AuthResponse>(`${this.authApiUrl}/login`, { email: this.username, password: this.password })
      .subscribe({
        next: (response) => {
          localStorage.setItem('JWT_TOKEN', response.token);

          for (const key in response.cloudfrontSignedCookie) {
            this.cookieService.set(key, response.cloudfrontSignedCookie[key], {
              expires: 1,
              path: '/',
              // ✅ CORREÇÃO: Usa o domínio do CloudFront do arquivo de ambiente
              domain: environment.cloudfrontDomain,
              secure: !environment.isDev,// Use 'true' em produção
              sameSite:'None',
            });
          }

          this.userService.fetchUser();
          this.router.navigate(['/']);
        },
        error: (error) => {
          console.error('Login failed:', error);
          alert('Login failed!');
        }
      });
  }
}