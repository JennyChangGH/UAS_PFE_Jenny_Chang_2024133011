import { Component, effect, input, output, signal } from '@angular/core';
import { dateTime, errorMessage } from '../core/util';
import { DataService, Row } from '../services/data.service';

@Component({
  selector: 'app-stock-history',
  template: `
    <div class="modal-backdrop fade show"></div>
    <div class="modal fade show d-block" role="dialog" aria-modal="true" tabindex="-1">
      <div class="modal-dialog modal-xl modal-dialog-scrollable modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <div>
              <h5 class="modal-title">Riwayat Stok</h5>
              <div class="small text-secondary">{{ product()['name'] }} <span class="ms-1">({{ product()['code'] }})</span></div>
            </div>
            <button type="button" class="btn-close" aria-label="Tutup" (click)="closed.emit()"></button>
          </div>
          <div class="modal-body">
            @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
            @if (rows(); as list) {
              <div class="mb-3">
                Stok saat ini: <span class="badge text-bg-primary fs-6">{{ product()['stock'] }} {{ product()['unit'] }}</span>
              </div>
              <div class="table-responsive">
                <table class="table table-sm table-striped align-middle mb-0">
                  <thead>
                    <tr><th>Waktu</th><th>Jenis</th><th>Referensi</th><th class="text-end">Perubahan</th><th class="text-end">Stok akhir</th><th>Oleh</th><th>Catatan</th></tr>
                  </thead>
                  <tbody>
                    @for (h of list; track h.id) {
                      <tr>
                        <td class="text-nowrap">{{ time(h['createdAt']) }}</td>
                        <td><span class="badge" [class]="badge(h['type'])">{{ h['type'] }}</span></td>
                        <td>{{ h['reference'] || '-' }}</td>
                        <td class="text-end fw-semibold" [class.text-success]="h['change'] > 0" [class.text-danger]="h['change'] < 0">
                          {{ h['change'] > 0 ? '+' : '' }}{{ h['change'] }}
                        </td>
                        <td class="text-end">{{ h['stockAfter'] }}</td>
                        <td>{{ h['userName'] || '-' }}</td>
                        <td class="text-secondary">{{ h['note'] || '' }}</td>
                      </tr>
                    } @empty {
                      <tr><td colspan="7" class="text-center text-secondary py-4">Belum ada riwayat stok.</td></tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else if (!error()) {
              <div class="text-center text-secondary py-4">Memuat...</div>
            }
          </div>
          <div class="modal-footer"><button type="button" class="btn btn-secondary" (click)="closed.emit()">Tutup</button></div>
        </div>
      </div>
    </div>
  `,
})
export class StockHistory {
  readonly product = input.required<Row>();
  readonly closed = output<void>();

  protected readonly rows = signal<Row[] | null>(null);
  protected readonly error = signal('');
  protected readonly time = dateTime;

  constructor(private data: DataService) {
    effect(() => {
      const id = this.product().id;
      this.rows.set(null);
      this.error.set('');
      this.data.stockHistory(id).then((r) => this.rows.set(r), (e) => this.error.set(errorMessage(e)));
    });
  }

  protected badge(type: string) {
    return (
      'text-bg-' +
      ({ Penjualan: 'danger', 'Ubah penjualan': 'warning', 'Hapus penjualan': 'success', Penyesuaian: 'info', 'Stok awal': 'secondary' }[type] ?? 'secondary')
    );
  }
}
