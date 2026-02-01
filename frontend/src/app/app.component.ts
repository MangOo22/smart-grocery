import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, NgIf],
  template: `
    <nav class="nav" *ngIf="authService.isLoggedIn()">
      <a routerLink="/user">Grocery List</a>
      <a routerLink="/user/shopping-list" *ngIf="authService.hasRole('ROLE_USER')">My Shopping List</a>
      <a routerLink="/admin" *ngIf="authService.hasRole('ROLE_ADMIN')">Admin</a>
      <span class="user">{{ authService.getUsername() }} | <a href="#" (click)="logout($event)">Logout</a></span>
    </nav>
    <main class="container">
      <router-outlet></router-outlet>
    </main>
  `,
})
export class AppComponent {
  constructor(public authService: AuthService) {}

  logout(event: Event) {
    event.preventDefault();
    this.authService.logout();
  }
}
