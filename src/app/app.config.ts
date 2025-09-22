// src/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { jwtInterceptor } from './jwt.interceptor';
import { routes } from './app.routes';
import { CookieService } from 'ngx-cookie-service'; // ✅ ADIÇÃO: Importe o serviço

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([jwtInterceptor]),
      withFetch()
    ),
    CookieService // ✅ ADIÇÃO: Forneça o serviço aqui
  ]
};