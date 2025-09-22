import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { User } from '../models/user.model';
import { environment } from '../../environments/environment';
import { Router } from '@angular/router';
import { catchError, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  // Tornamos o BehaviorSubject público para ser acessado pelo guard
  public userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();
  private apiUrl = `${environment.apiUrl}/api/user/me`;

  constructor(private http: HttpClient, private router: Router) { }

  /**
   * Busca os dados do usuário e atualiza o estado da aplicação.
   * Retorna um Observable que o AuthGuard pode usar para validar o token.
   */
  fetchUser(): Observable<User | null> {
    return this.http.get<User>(this.apiUrl).pipe(
      tap(user => {
        // Em caso de sucesso, armazena os dados do usuário
        this.userSubject.next(user);
      }),
      catchError((error) => {
        // Em caso de erro (ex: token inválido), limpa os dados locais
        localStorage.removeItem('JWT_TOKEN');
        this.userSubject.next(null);
        // Propaga o erro para o guard saber que a validação falhou
        return throwError(() => error);
      })
    );
  }

  /**
   * Realiza o logout do usuário, limpando o token e os dados.
   */
  logout(): void {
    localStorage.removeItem('JWT_TOKEN');
    this.userSubject.next(null);
    this.router.navigate(['/login']);
  }
}