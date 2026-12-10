import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { errorMessage, rupiah } from '../core/util';
import { PageHeader } from '../layout/page-header';
import { Dashboard, SalesService } from '../services/sales.service';

@Component({
  selector: 'app-home',
  imports: [PageHeader, RouterLink],
  template: `
    <app-page-header title="Beranda" />
    <div class="app-content">
      <div class="container-fluid">
        @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }

        <div class="alert alert-info d-flex flex-wrap align-items-center gap-2">
          <div>Selamat datang, <strong>{{ auth.user()?.fullName }}</strong>.</div>
          @if (auth.privilegeFor('/pos')?.create) {
            <a class="btn btn-primary btn-sm ms-auto" routerLink="/pos"><i class="bi bi-cart-plus me-1"></i>Transaksi baru</a>
          }
        </div>

        @if (stats(); as d) {
          <div class="row">
            <div class="col-sm-6 col-lg-3">
              <div class="small-box text-bg-primary"><div class="inner"><h3 class="fs-3">{{ d.todayCount }}</h3><p>Transaksi hari ini</p></div></div>
            </div>
            <div class="col-sm-6 col-lg-3">
              <div class="small-box text-bg-success"><div class="inner"><h3 class="fs-3">{{ money(d.todayTotal) }}</h3><p>Penjualan hari ini</p></div></div>
            </div>
            <div class="col-sm-6 col-lg-3">
              <div class="small-box text-bg-info"><div class="inner"><h3 class="fs-3">{{ money(d.monthTotal) }}</h3><p>Penjualan bulan ini</p></div></div>
            </div>
            <div class="col-sm-6 col-lg-3">
              <div class="small-box text-bg-warning"><div class="inner"><h3 class="fs-3">{{ money(d.monthPpn) }}</h3><p>PPN 2,5% bulan ini</p></div></div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3 class="card-title">Penjualan 7 hari terakhir</h3></div>
            <div class="card-body">
              <div class="chart">
                @for (day of d.daily; track day.date) {
                  <div [title]="money(day.total)">
                    <small>{{ short(day.total) }}</small>
                    <span class="bar" [style.height.%]="height(day.total)"></span>
                    <small class="text-secondary">{{ dayLabel(day.date) }}</small>
                  </div>
                }
              </div>
            </div>
          </div>

          <div class="row">
            <div class="col-lg-6">
              <div class="card">
                <div class="card-header"><h3 class="card-title">Produk terlaris</h3></div>
                <div class="card-body p-0">
                  <table class="table table-striped mb-0">
                    <thead><tr><th>Produk</th><th class="num">Terjual</th><th class="num">Nilai</th></tr></thead>
                    <tbody>
                      @for (p of d.topProducts; track p.productName) {
                        <tr><td>{{ p.productName }}</td><td class="num">{{ p.qty }}</td><td class="num">{{ money(p.total) }}</td></tr>
                      } @empty {
                        <tr><td colspan="3" class="text-center text-secondary">Belum ada penjualan.</td></tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div class="col-lg-6">
              <div class="card card-danger card-outline">
                <div class="card-header"><h3 class="card-title">Stok menipis (10 atau kurang)</h3></div>
                <div class="card-body p-0">
                  <table class="table table-striped mb-0">
                    <thead><tr><th>Produk</th><th class="num">Sisa stok</th></tr></thead>
                    <tbody>
                      @for (p of d.lowStock; track p.name) {
                        <tr><td>{{ p.name }}</td><td class="num"><span class="badge text-bg-danger">{{ p.stock }} {{ p.unit }}</span></td></tr>
                      } @empty {
                        <tr><td colspan="2" class="text-center text-secondary">Semua stok aman.</td></tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        }

        <div class="card card-primary card-outline">
          <div class="card-header"><h3 class="card-title">Hak akses Anda</h3></div>
          <div class="card-body p-0 table-responsive">
            <table class="table table-sm table-striped align-middle mb-0">
              <thead>
                <tr><th>Menu</th><th class="text-center">Read</th><th class="text-center">Create</th><th class="text-center">Update</th><th class="text-center">Delete</th></tr>
              </thead>
              <tbody>
                @for (m of auth.menus(); track m.id) {
                  <tr class="table-active"><td colspan="5"><strong>{{ m.name }}</strong></td></tr>
                  @for (c of m.children; track c.id) {
                    <tr>
                      <td class="ps-4">{{ c.name }}</td>
                      <td class="text-center"><i class="bi" [class]="mark(c.privilege?.read)"></i></td>
                      <td class="text-center"><i class="bi" [class]="mark(c.privilege?.create)"></i></td>
                      <td class="text-center"><i class="bi" [class]="mark(c.privilege?.update)"></i></td>
                      <td class="text-center"><i class="bi" [class]="mark(c.privilege?.delete)"></i></td>
                    </tr>
                  }
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class Home {
  protected auth = inject(AuthService);
  private sales = inject(SalesService);

  protected readonly money = rupiah;
  protected readonly stats = signal<Dashboard | null>(null);
  protected readonly error = signal('');
  private readonly max = computed(() => Math.max(1, ...(this.stats()?.daily.map((d) => d.total) ?? [])));

  constructor() {
    if (this.auth.privilegeFor('/sales')?.read || this.auth.privilegeFor('/reports')?.read) {
      this.sales
        .dashboard()
        .then((d) => this.stats.set(d))
        .catch((e) => this.error.set(errorMessage(e)));
    }
  }

  protected height(total: number) {
    return (total / this.max()) * 80;
  }

  protected short(total: number) {
    return new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 }).format(total);
  }

  protected dayLabel(date: string) {
    return new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  }

  protected mark(on: boolean | undefined) {
    return on ? 'bi-check-circle-fill text-success' : 'bi-dash text-secondary';
  }
}
