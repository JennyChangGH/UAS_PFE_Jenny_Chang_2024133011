import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage, rupiah } from '../../core/util';
import { PageHeader } from '../../layout/page-header';
import { Row } from '../../services/data.service';
import { SalesService } from '../../services/sales.service';
import { Column, DataTable } from '../../shared/data-table';

@Component({
  selector: 'app-sales-list',
  imports: [FormsModule, RouterLink, PageHeader, DataTable],
  template: `
    <app-page-header title="Daftar Penjualan" parent="Transaksi" />
    <div class="app-content">
      <div class="container-fluid">
        @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
        @if (info()) { <div class="alert alert-success">{{ info() }}</div> }

        <div class="card">
          <div class="card-body d-flex flex-wrap gap-3 align-items-end">
            <div>
              <label class="form-label" for="from">Dari tanggal</label>
              <input id="from" class="form-control" type="date" [ngModel]="from()" (ngModelChange)="from.set($event)" />
            </div>
            <div>
              <label class="form-label" for="to">Sampai tanggal</label>
              <input id="to" class="form-control" type="date" [ngModel]="to()" (ngModelChange)="to.set($event)" />
            </div>
            <div class="ms-auto text-end">
              <div class="text-secondary small">Total pada rentang tanggal</div>
              <div class="fs-4 fw-bold">{{ money(totalShown()) }}</div>
              <div class="small">termasuk PPN {{ money(ppnShown()) }}</div>
            </div>
          </div>
        </div>

        <app-data-table [columns]="columns" [rows]="shown()" [canView]="true"
          [canEdit]="!!priv()?.update" [canDelete]="!!priv()?.delete"
          (view)="open($event)" (edit)="edit($event)" (remove)="remove($event)" (bulkRemove)="bulkRemove($event)">
          @if (canCreate()) {
            <a class="btn btn-primary btn-sm" routerLink="/pos"><i class="bi bi-plus-lg me-1"></i>Transaksi baru</a>
          }
        </app-data-table>
      </div>
    </div>
  `,
})
export class SalesList {
  private sales = inject(SalesService);
  private auth = inject(AuthService);
  private router = inject(Router);

  protected readonly money = rupiah;
  protected readonly columns: Column[] = [
    { key: 'invoiceNo', label: 'No. Invoice' },
    { key: 'saleDate', label: 'Tanggal', type: 'date' },
    { key: 'customerName', label: 'Pelanggan', filter: 'select' },
    { key: 'cityName', label: 'Kota', filter: 'select' },
    { key: 'paymentType', label: 'Pembayaran', filter: 'select' },
    { key: 'cashierName', label: 'Kasir', filter: 'select' },
    { key: 'itemCount', label: 'Qty', type: 'number' },
    { key: 'ppnAmount', label: 'PPN', type: 'money' },
    { key: 'total', label: 'Total', type: 'money' },
  ];

  protected readonly priv = computed(() => this.auth.privilegeFor('/sales'));
  protected readonly canCreate = computed(() => !!this.auth.privilegeFor('/pos')?.create);
  private readonly rows = signal<Row[]>([]);
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly error = signal('');
  protected readonly info = signal('');

  protected readonly shown = computed(() =>
    this.rows().filter((r) => {
      const day = String(r['saleDate']).slice(0, 10);
      return (!this.from() || day >= this.from()) && (!this.to() || day <= this.to());
    }),
  );
  protected readonly totalShown = computed(() => this.shown().reduce((n, r) => n + r['total'], 0));
  protected readonly ppnShown = computed(() => this.shown().reduce((n, r) => n + r['ppnAmount'], 0));

  constructor() {
    this.run(() => this.load());
  }

  private async load() {
    this.rows.set(await this.sales.list());
  }

  private async run(action: () => Promise<unknown>) {
    this.error.set('');
    this.info.set('');
    try {
      await action();
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }

  protected open(r: Row) {
    this.router.navigate(['/sales', r.id]);
  }

  protected edit(r: Row) {
    this.router.navigate(['/sales', r.id, 'edit']);
  }

  protected remove(r: Row) {
    if (!confirm(`Hapus transaksi ${r['invoiceNo']}? Stok akan dikembalikan.`)) return;
    return this.run(async () => {
      await this.sales.remove(r.id);
      await this.load();
      this.info.set('Transaksi dihapus.');
    });
  }

  protected bulkRemove(ids: number[]) {
    if (!confirm(`Hapus ${ids.length} transaksi terpilih? Stok akan dikembalikan.`)) return;
    return this.run(async () => {
      await this.sales.bulkRemove(ids);
      await this.load();
      this.info.set(`${ids.length} transaksi dihapus.`);
    });
  }
}
