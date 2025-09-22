import { Component } from '@angular/core';
import { UserService } from '../services/user.service';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthResponse } from '../models/auth-response.model';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule]
})
export class Register {
  name = '';
  email = '';
  password = '';
  errorMessage = '';
  private authApiUrl = `${environment.apiUrl}/api/auth`;

  constructor(
    private userService: UserService,
    private router: Router,
    private http: HttpClient,
    private cookieService: CookieService
  ) {}

  register() {
    this.http.post<AuthResponse>(`${this.authApiUrl}/register`, { name: this.name, email: this.email, password: this.password })
      .subscribe({
        next: (response) => {
          localStorage.setItem('JWT_TOKEN', response.token);

          for (const key in response.cloudfrontSignedCookie) {
            this.cookieService.set(key, response.cloudfrontSignedCookie[key], {
              expires: 1,
              path: '/',
              domain: environment.cloudfrontDomain,
              secure: !environment.isDev,
              sameSite: 'None',
            });
          }

          this.userService.fetchUser();
          this.router.navigate(['/deck']);
        },
        error: (error) => {
          console.error('Registration failed:', error);
          this.errorMessage = 'Registration failed. Please try again.';
        }
      });
  }
}