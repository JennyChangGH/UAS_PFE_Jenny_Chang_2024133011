import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../layout/page-header';

@Component({
  selector: 'app-forbidden',
  imports: [RouterLink, PageHeader],
  template: `
    <app-page-header title="Akses ditolak" />
    <div class="app-content">
      <div class="container-fluid">
        <div class="card card-danger card-outline">
          <div class="card-body text-center py-5">
            <i class="bi bi-shield-exclamation display-3 text-danger"></i>
            <h4 class="mt-3">Anda tidak memiliki hak akses ke halaman ini.</h4>
            <a routerLink="/" class="btn btn-primary mt-2">Kembali ke beranda</a>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class Forbidden {}
