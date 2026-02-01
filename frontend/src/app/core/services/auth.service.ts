import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { tap } from 'rxjs/operators';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  roles: string[];
  userId: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'token';
  private readonly USER_KEY = 'user';

  private token = signal<string | null>(localStorage.getItem(this.TOKEN_KEY));
  private user = signal<{ username: string; roles: string[] } | null>(this.loadUser());

  private loadUser(): { username: string; roles: string[] } | null {
    const u = localStorage.getItem(this.USER_KEY);
    return u ? JSON.parse(u) : null;
  }

  isLoggedIn = computed(() => !!this.token());
  currentUser = computed(() => this.user());

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  login(credentials: LoginRequest) {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/api/auth/login`, credentials)
      .pipe(
        tap((res) => {
          localStorage.setItem(this.TOKEN_KEY, res.token);
          localStorage.setItem(
            this.USER_KEY,
            JSON.stringify({ username: res.username, roles: res.roles })
          );
          this.token.set(res.token);
          this.user.set({ username: res.username, roles: res.roles });
        })
      );
  }

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.token.set(null);
    this.user.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this.token() ?? localStorage.getItem(this.TOKEN_KEY);
  }

  getUsername(): string {
    return this.user()?.username ?? '';
  }

  hasRole(role: string): boolean {
    return this.user()?.roles?.includes(role) ?? false;
  }
}
