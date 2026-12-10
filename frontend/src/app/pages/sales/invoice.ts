import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { dateTime, errorMessage, rupiah } from '../../core/util';
import { PageHeader } from '../../layout/page-header';
import { SaleDetail, SalesService } from '../../services/sales.service';

@Component({
  selector: 'app-invoice',
  imports: [RouterLink, PageHeader],
  template: `
    <app-page-header title="Invoice" parent="Transaksi" />
    <div class="app-content">
      <div class="container-fluid">
        @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }

        @if (sale(); as s) {
          <div class="card">
            <div class="card-body p-4">
              <div class="d-flex justify-content-between flex-wrap mb-4">
                <div>
                  <h4 class="mb-0"><i class="bi bi-shop me-2"></i>Sistem Penjualan</h4>
                  <small class="text-secondary">Kasir: {{ s.cashierName }}</small>
                </div>
                <div class="text-end">
                  <h5 class="mb-0">{{ s.invoiceNo }}</h5>
                  <small>{{ date(s.saleDate) }}</small>
                </div>
              </div>

              <div class="row mb-3">
                <div class="col-sm-6">
                  <strong>Kepada:</strong><br />{{ s.customerName }}<br />
                  @if (s.customerAddress) { {{ s.customerAddress }}<br /> }
                  {{ s.cityName }}, {{ s.provinceName }}
                  @if (s.customerPhone) { <br />Telp. {{ s.customerPhone }} }
                </div>
                <div class="col-sm-6 text-sm-end">
                  <strong>Pembayaran:</strong><br />{{ s.paymentType }} - {{ s.paymentName }}
                </div>
              </div>

              <table class="table table-striped">
                <thead><tr><th>Produk</th><th class="num">Harga</th><th class="num">Qty</th><th class="num">Subtotal</th></tr></thead>
                <tbody>
                  @for (i of s.items; track i.productId) {
                    <tr>
                      <td>{{ i.productName }}</td>
                      <td class="num">{{ money(i.price) }}</td>
                      <td class="num">{{ i.qty }} {{ i.unit }}</td>
                      <td class="num">{{ money(i.lineTotal) }}</td>
                    </tr>
                  }
                </tbody>
              </table>

              <div class="row justify-content-end">
                <div class="col-sm-7 col-lg-4">
                  <table class="table table-sm">
                    <tbody>
                      <tr><td>Subtotal</td><td class="num">{{ money(s.subtotal) }}</td></tr>
                      <tr><td>Diskon {{ s.discountPercent }}%</td><td class="num">- {{ money(s.discountAmount) }}</td></tr>
                      <tr><td>DPP</td><td class="num">{{ money(s.subtotal - s.discountAmount) }}</td></tr>
                      <tr><td>PPN {{ s.ppnRate.toLocaleString("id-ID") }}%</td><td class="num">{{ money(s.ppnAmount) }}</td></tr>
                      <tr class="fw-bold fs-5"><td>Total</td><td class="num">{{ money(s.total) }}</td></tr>
                      <tr><td>Dibayar</td><td class="num">{{ money(s.paidAmount) }}</td></tr>
                      <tr><td>Kembalian</td><td class="num">{{ money(s.changeAmount) }}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
              @if (s.note) { <p class="mb-0"><strong>Catatan:</strong> {{ s.note }}</p> }
            </div>

            <div class="card-footer no-print d-flex gap-2 flex-wrap">
              <button type="button" class="btn btn-primary" (click)="print()"><i class="bi bi-printer me-1"></i>Cetak</button>
              @if (canCreate()) { <a class="btn btn-success" routerLink="/pos"><i class="bi bi-plus-lg me-1"></i>Transaksi baru</a> }
              @if (priv()?.update) { <a class="btn btn-warning" [routerLink]="['/sales', s.id, 'edit']"><i class="bi bi-pencil-square me-1"></i>Ubah</a> }
              @if (priv()?.read) { <a class="btn btn-secondary ms-auto" routerLink="/sales">Daftar penjualan</a> }
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class Invoice implements OnInit {
  readonly id = input.required<string>();

  private sales = inject(SalesService);
  private auth = inject(AuthService);

  protected readonly money = rupiah;
  protected readonly date = dateTime;
  protected readonly priv = computed(() => this.auth.privilegeFor('/sales'));
  protected readonly canCreate = computed(() => !!this.auth.privilegeFor('/pos')?.create);
  protected readonly sale = signal<SaleDetail | null>(null);
  protected readonly error = signal('');

  async ngOnInit() {
    try {
      this.sale.set(await this.sales.get(Number(this.id())));
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }

  protected print() {
    window.print();
  }
}
