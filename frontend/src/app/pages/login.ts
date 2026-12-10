import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/util';

const BODY_CLASSES = ['login-page', 'bg-body-secondary'];

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <div class="login-box">
      <div class="login-logo">
        <i class="bi bi-shop me-2"></i><b>Sistem</b> Penjualan
      </div>
      <div class="card">
        <div class="card-body login-card-body">
          <p class="login-box-msg">Masuk untuk memulai sesi</p>

          @if (error()) {
            <div class="alert alert-danger py-2">{{ error() }}</div>
          }

          <form (ngSubmit)="submit()" #f="ngForm">
            <div class="mb-3">
              <div class="input-group has-validation">
                <input class="form-control" name="username" [(ngModel)]="username" #u="ngModel" placeholder="Username" autocomplete="username"
                  required [class.is-invalid]="u.invalid && (u.touched || f.submitted)" />
                <div class="input-group-text"><span class="bi bi-person"></span></div>
              </div>
              @if (u.invalid && (u.touched || f.submitted)) { <div class="text-danger small mt-1">Username wajib diisi.</div> }
            </div>
            <div class="mb-3">
              <div class="input-group has-validation">
                <input class="form-control" name="password" [type]="showPassword() ? 'text' : 'password'" [(ngModel)]="password" #p="ngModel" placeholder="Password" autocomplete="current-password"
                  required [class.is-invalid]="p.invalid && (p.touched || f.submitted)" />
                <button type="button" class="btn btn-outline-secondary" (click)="showPassword.set(!showPassword())"
                  [attr.aria-label]="showPassword() ? 'Sembunyikan password' : 'Tampilkan password'" [attr.aria-pressed]="showPassword()">
                  <i class="bi" [class.bi-eye]="!showPassword()" [class.bi-eye-slash]="showPassword()"></i>
                </button>
              </div>
              @if (p.invalid && (p.touched || f.submitted)) { <div class="text-danger small mt-1">Password wajib diisi.</div> }
            </div>
            <div class="d-grid">
              <button class="btn btn-primary" [disabled]="loading()">
                {{ loading() ? 'Memproses...' : 'Masuk' }}
              </button>
            </div>
          </form>

          <p class="text-secondary small mt-3 mb-0">
            Contoh: admin / admin123 · kasir / kasir123 · viewer / viewer123
          </p>
        </div>
      </div>
    </div>
  `,
})
export class Login implements OnInit, OnDestroy {
  private auth = inject(AuthService);
  private router = inject(Router);

  username = '';
  password = '';
  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly error = signal('');

  ngOnInit() {
    document.body.classList.add(...BODY_CLASSES);
  }

  ngOnDestroy() {
    document.body.classList.remove(...BODY_CLASSES);
  }

  async submit() {
    if (!this.username.trim() || !this.password) return; 
    this.loading.set(true);
    this.error.set('');
    try {
      await this.auth.login(this.username, this.password);
      try {
        await this.auth.loadMenus(); 
      } catch (e) {
        this.auth.logout();
        throw e;
      }
      await this.router.navigateByUrl('/');
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }
}
