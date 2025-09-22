// src/app/auth-callback/auth-callback.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../services/user.service';
import { CommonModule } from '@angular/common';
import { CookieService } from 'ngx-cookie-service';
import { AuthResponse } from '../models/auth-response.model'
import { environment } from '../../environments/environment'; // ✅ Importe o environment

@Component({
  selector: 'app-auth-callback',
  standalone: true,
  imports: [CommonModule],
  template: '<p class="loading-message">Autenticando, por favor aguarde...</p>',
  styles: `
    .loading-message {
      text-align: center;
      padding: 4rem;
      font-size: 1.2rem;
      font-family: sans-serif;
      color: #333;
    }
  `
})
export class AuthCallbackComponent implements OnInit {

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private cookieService: CookieService
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const token = params['token'];
      const cloudfrontCookies = params['cookies'] ? JSON.parse(decodeURIComponent(params['cookies'])) : {};

      if (token) {
        localStorage.setItem('JWT_TOKEN', token);

        for (const key in cloudfrontCookies) {
          this.cookieService.set(key, cloudfrontCookies[key], {
            expires: 1,
            path: '/',
            // ✅ CORREÇÃO: Usa o domínio do CloudFront do arquivo de ambiente
            domain: environment.cloudfrontDomain,
            secure: !environment.isDev,
            sameSite:'None',
          });
        }

        this.userService.fetchUser();
        this.router.navigate(['/']);
      } else {
        console.error('Authentication failed: No token provided.');
        this.router.navigate(['/login'], { queryParams: { error: 'auth_failed' } });
      }
    });
  }
}