import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { AuthService, UserInfo } from '../core/auth.service';
import { API_URL } from '../core/config';
import { errorMessage } from '../core/util';
import { PageHeader } from '../layout/page-header';

interface ProfileData {
  id: number;
  username: string;
  fullName: string;
  roleName: string;
  roleDescription: string | null;
}

@Component({
  selector: 'app-profile',
  imports: [FormsModule, PageHeader],
  template: `
    <app-page-header title="Profil Saya" />
    <div class="app-content">
      <div class="container-fluid">
        <div class="row">
          <div class="col-lg-6">
            <div class="card card-primary card-outline">
              <div class="card-header"><h3 class="card-title"><i class="bi bi-person-circle me-1"></i>Data akun</h3></div>
              <form (ngSubmit)="saveProfile()" #pf="ngForm">
                <div class="card-body">
                  @if (profileMsg()) { <div class="alert py-2" [class.alert-success]="!profileFail()" [class.alert-danger]="profileFail()">{{ profileMsg() }}</div> }
                  <div class="mb-3">
                    <label class="form-label" for="username">Username</label>
                    <input id="username" class="form-control" [value]="profile()?.username ?? ''" disabled />
                  </div>
                  <div class="mb-3">
                    <label class="form-label" for="fullName">Nama lengkap <span class="text-danger">*</span></label>
                    <input id="fullName" name="fullName" class="form-control" required maxlength="150" autocomplete="name" [(ngModel)]="fullName" />
                  </div>
                  <div>
                    <div class="form-label">Role</div>
                    <span class="badge text-bg-primary">{{ profile()?.roleName }}</span>
                  </div>
                </div>
                <div class="card-footer">
                  <button class="btn btn-primary" [disabled]="pf.invalid || !fullName.trim()"><i class="bi bi-save me-1"></i>Simpan</button>
                </div>
              </form>
            </div>
          </div>

          <div class="col-lg-6">
            <div class="card card-warning card-outline">
              <div class="card-header"><h3 class="card-title"><i class="bi bi-key me-1"></i>Ganti password</h3></div>
              <form (ngSubmit)="savePassword()" #pw="ngForm">
                <div class="card-body">
                  @if (pwMsg()) { <div class="alert py-2" [class.alert-success]="!pwFail()" [class.alert-danger]="pwFail()">{{ pwMsg() }}</div> }
                  @for (f of pwFields; track f.key) {
                    <div class="mb-3">
                      <label class="form-label" [for]="f.key">{{ f.label }} <span class="text-danger">*</span></label>
                      <div class="input-group">
                        <input class="form-control" [id]="f.key" [name]="f.key" required [minlength]="f.key === 'current' ? 1 : 6"
                          [type]="show() ? 'text' : 'password'" autocomplete="off" [(ngModel)]="pass[f.key]" />
                        <button type="button" class="btn btn-outline-secondary" (click)="show.set(!show())"
                          [attr.aria-label]="show() ? 'Sembunyikan password' : 'Tampilkan password'">
                          <i class="bi" [class.bi-eye]="!show()" [class.bi-eye-slash]="show()"></i>
                        </button>
                      </div>
                    </div>
                  }
                  @if (pass['confirm'] && pass['next'] !== pass['confirm']) {
                    <div class="text-danger small">Konfirmasi password tidak sama.</div>
                  }
                  <div class="form-text">Password baru minimal 6 karakter.</div>
                </div>
                <div class="card-footer">
                  <button class="btn btn-warning" [disabled]="pw.invalid || pass['next'] !== pass['confirm']"><i class="bi bi-key me-1"></i>Ganti password</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class Profile implements OnInit {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  protected readonly profile = signal<ProfileData | null>(null);
  protected fullName = '';
  protected readonly profileMsg = signal('');
  protected readonly profileFail = signal(false);

  protected readonly pwFields = [
    { key: 'current', label: 'Password saat ini' },
    { key: 'next', label: 'Password baru' },
    { key: 'confirm', label: 'Ulangi password baru' },
  ];
  protected pass: Record<string, string> = { current: '', next: '', confirm: '' };
  protected readonly show = signal(false);
  protected readonly pwMsg = signal('');
  protected readonly pwFail = signal(false);

  async ngOnInit() {
    try {
      const p = await firstValueFrom(this.http.get<ProfileData>(`${API_URL}/profile`));
      this.profile.set(p);
      this.fullName = p.fullName;
    } catch (e) {
      this.profileFail.set(true);
      this.profileMsg.set(errorMessage(e));
    }
  }

  async saveProfile() {
    this.profileFail.set(false);
    this.profileMsg.set('');
    try {
      const u = await firstValueFrom(this.http.put<UserInfo>(`${API_URL}/profile`, { fullName: this.fullName }));
      this.auth.setUser(u);
      this.profile.update((p) => (p ? { ...p, fullName: u.fullName } : p));
      this.fullName = u.fullName;
      this.profileMsg.set('Profil berhasil disimpan.');
    } catch (e) {
      this.profileFail.set(true);
      this.profileMsg.set(errorMessage(e));
    }
  }

  async savePassword() {
    this.pwFail.set(false);
    this.pwMsg.set('');
    try {
      await firstValueFrom(this.http.put(`${API_URL}/profile/password`, { currentPassword: this.pass['current'], newPassword: this.pass['next'] }));
      this.pass = { current: '', next: '', confirm: '' };
      this.show.set(false);
      this.pwMsg.set('Password berhasil diganti.');
    } catch (e) {
      this.pwFail.set(true);
      this.pwMsg.set(errorMessage(e));
    }
  }
}
