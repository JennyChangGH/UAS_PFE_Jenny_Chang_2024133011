import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { downloadCsv, errorMessage, rupiah, toLocalInput } from '../core/util';
import { PageHeader } from '../layout/page-header';
import { SalesReport, SalesService } from '../services/sales.service';
import { Column, DataTable } from '../shared/data-table';

@Component({
  selector: 'app-reports',
  imports: [FormsModule, PageHeader, DataTable],
  template: `
    <app-page-header title="Laporan Penjualan" parent="Transaksi" />
    <div class="app-content">
      <div class="container-fluid">
        @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }

        <div class="card no-print">
          <form class="card-body d-flex flex-wrap gap-3 align-items-end" (ngSubmit)="load()">
            <div>
              <label class="form-label" for="from">Dari</label>
              <input id="from" class="form-control" type="date" name="from" [(ngModel)]="from" required />
            </div>
            <div>
              <label class="form-label" for="to">Sampai</label>
              <input id="to" class="form-control" type="date" name="to" [(ngModel)]="to" required />
            </div>
            <button class="btn btn-primary"><i class="bi bi-search me-1"></i>Tampilkan</button>
          </form>
        </div>

        @if (report(); as r) {
          <div class="row">
            @for (box of boxes(r); track box.label) {
              <div class="col-sm-6 col-lg-3">
                <div class="info-box">
                  <span class="info-box-icon shadow-sm" [class]="box.color"><i class="bi" [class]="box.icon"></i></span>
                  <div class="info-box-content">
                    <span class="info-box-text">{{ box.label }}</span>
                    <span class="info-box-number">{{ box.value }}</span>
                  </div>
                </div>
              </div>
            }
          </div>

          <div class="card">
            <div class="card-header"><h3 class="card-title">Penjualan per kategori (sebelum diskon dan PPN)</h3></div>
            <div class="card-body p-0">
              <table class="table table-striped mb-0">
                <thead><tr><th>Kategori</th><th class="num">Qty</th><th class="num">Nilai</th></tr></thead>
                <tbody>
                  @for (c of r.categories; track c.category) {
                    <tr><td>{{ c.category }}</td><td class="num">{{ c.qty }}</td><td class="num">{{ money(c.total) }}</td></tr>
                  } @empty {
                    <tr><td colspan="3" class="text-center text-secondary">Tidak ada data.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <app-data-table [columns]="columns" [rows]="r.rows">
            <button type="button" class="btn btn-success btn-sm" (click)="exportCsv(r)"><i class="bi bi-filetype-csv me-1"></i>Unduh CSV</button>
          </app-data-table>
        }
      </div>
    </div>
  `,
})
export class Reports {
  private sales = inject(SalesService);

  protected readonly money = rupiah;
  protected from = toLocalInput(new Date()).slice(0, 8) + '01';
  protected to = toLocalInput(new Date()).slice(0, 10);
  protected readonly report = signal<SalesReport | null>(null);
  protected readonly error = signal('');

  protected readonly columns: Column[] = [
    { key: 'invoiceNo', label: 'No. Invoice' },
    { key: 'saleDate', label: 'Tanggal', type: 'date' },
    { key: 'customerName', label: 'Pelanggan', filter: 'select' },
    { key: 'subtotal', label: 'Subtotal', type: 'money' },
    { key: 'discountAmount', label: 'Diskon', type: 'money' },
    { key: 'dpp', label: 'DPP', type: 'money' },
    { key: 'ppnAmount', label: 'PPN', type: 'money' },
    { key: 'total', label: 'Total', type: 'money' },
  ];

  constructor() {
    this.load();
  }

  protected async load() {
    this.error.set('');
    if (!this.from || !this.to || this.from > this.to) return this.error.set('Rentang tanggal tidak valid.');
    try {
      this.report.set(await this.sales.report(this.from, this.to));
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }

  protected boxes(r: SalesReport) {
    return [
      { label: 'Jumlah transaksi', value: String(r.summary.count), icon: 'bi-receipt', color: 'text-bg-primary' },
      { label: 'DPP', value: rupiah(r.summary.dpp), icon: 'bi-calculator', color: 'text-bg-info' },
      { label: 'Total PPN', value: rupiah(r.summary.ppn), icon: 'bi-percent', color: 'text-bg-warning' },
      { label: 'Total penjualan', value: rupiah(r.summary.total), icon: 'bi-cash-stack', color: 'text-bg-success' },
    ];
  }

  protected exportCsv(r: SalesReport) {
    downloadCsv(
      `laporan-penjualan_${this.from}_${this.to}.csv`,
      ['No. Invoice', 'Tanggal', 'Pelanggan', 'Subtotal', 'Diskon', 'DPP', 'PPN', 'Total'],
      r.rows.map((x) => [
        x['invoiceNo'],
        String(x['saleDate']).replace('T', ' '),
        x['customerName'],
        ...['subtotal', 'discountAmount', 'dpp', 'ppnAmount', 'total'].map((k) => String(x[k]).replace('.', ',')),
      ]),
    );
  }
}
