import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card" style="max-width: 400px; margin: 2rem auto;">
      <h1 style="margin-top: 0;">Smart Grocery List</h1>
      <h2>Login</h2>
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label for="username">Username</label>
          <input id="username" type="text" formControlName="username" autocomplete="username" />
          <span class="error-msg" *ngIf="form.get('username')?.touched && form.get('username')?.errors?.['required']">Required</span>
        </div>
        <div class="form-group">
          <label for="password">Password</label>
          <input id="password" type="password" formControlName="password" autocomplete="current-password" />
          <span class="error-msg" *ngIf="form.get('password')?.touched && form.get('password')?.errors?.['required']">Required</span>
        </div>
        <p class="error-msg" *ngIf="error">{{ error }}</p>
        <button type="submit" class="btn btn-primary" [disabled]="form.invalid || loading">Login</button>
      </form>
      <p style="margin-top: 1rem; font-size: 0.9rem; color: #6b7280;">
        Demo: admin / admin123 (Admin) | user / user123 (User)
      </p>
    </div>
  `,
})
export class LoginComponent {
  form: FormGroup;
  error = '';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.nonNullable.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.error = '';
    this.loading = true;
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        const user = this.auth.currentUser();
        const isAdmin = user?.roles?.includes('ROLE_ADMIN');
        this.router.navigate([isAdmin ? '/admin' : '/user']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error || 'Login failed';
      },
      complete: () => (this.loading = false),
    });
  }
}
