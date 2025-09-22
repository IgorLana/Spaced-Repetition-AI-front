import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserService } from './services/user.service';
import { of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export const authGuard: CanActivateFn = (route, state) => {
  const userService = inject(UserService);
  const router = inject(Router);
  const token = localStorage.getItem('JWT_TOKEN');

  // 1. Se não houver token, redireciona para o login.
  if (!token) {
    router.navigate(['/login']);
    return false;
  }

  // 2. Se o usuário já estiver carregado no serviço, permite o acesso.
  // Isso evita chamadas de API desnecessárias ao navegar entre páginas protegidas.
  if (userService.userSubject.value) {
    return true;
  }

  // 3. Se houver um token mas nenhum usuário carregado (primeiro acesso),
  // chama a API para validar o token.
  return userService.fetchUser().pipe(
    map(user => {
      // Se a chamada for bem-sucedida e retornar um usuário, o token é válido.
      if (user) {
        return true; // Permite o acesso
      }
      // Caso improvável de não haver usuário, mas por segurança:
      router.navigate(['/login']);
      return false;
    }),
    catchError(() => {
      // Se a chamada falhar (ex: erro 401), o token é inválido.
      // Redireciona para o login.
      router.navigate(['/login']);
      return of(false); // Nega o acesso
    })
  );
};