import { Component, OnInit } from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { UserService } from '../services/user.service';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, AsyncPipe, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  user$: Observable<User | null>;

  constructor(private userService: UserService, private router: Router) {
    this.user$ = this.userService.user$;
  }

  ngOnInit(): void {
    // A validação agora é feita pelo AuthGuard, então podemos simplificar aqui.
    // Apenas tentamos buscar o usuário se houver um token, sem forçar um subscribe.
    if (localStorage.getItem('JWT_TOKEN')) {
      this.userService.fetchUser().subscribe();
    }
  }

  /**
   * Chama o método de logout centralizado no UserService.
   */
  logout(): void {
    // ✅ CORREÇÃO: Chame o método logout() do serviço.
    // Ele já cuida de remover o token, limpar o usuário e redirecionar.
    this.userService.logout();
  }
}