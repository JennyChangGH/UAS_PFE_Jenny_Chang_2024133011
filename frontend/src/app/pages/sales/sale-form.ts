import { Component, HostListener, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage, rupiah, toLocalInput } from '../../core/util';
import { PageHeader } from '../../layout/page-header';
import { DataService, Row } from '../../services/data.service';
import { SalesService } from '../../services/sales.service';

interface CartItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
}

const round2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;

@Component({
  selector: 'app-sale-form',
  imports: [FormsModule, RouterLink, PageHeader],
  template: `
    <app-page-header [title]="id() ? 'Ubah Transaksi ' + invoiceNo() : 'Transaksi Baru'" parent="Transaksi" />
    <div class="app-content">
      <div class="container-fluid">
        @if (error()) {
          <div class="alert alert-danger alert-dismissible">
            <i class="bi bi-exclamation-triangle me-1"></i>{{ error() }}
            <button type="button" class="btn-close" aria-label="Tutup" (click)="error.set('')"></button>
          </div>
        }

        @if (newCustomer(); as n) {
          <div class="modal-backdrop fade show"></div>
          <div class="modal fade show d-block" role="dialog" aria-modal="true" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
              <form class="modal-content" (ngSubmit)="saveCustomer(n)" #cf="ngForm">
                <div class="modal-header">
                  <h5 class="modal-title">Tambah Pelanggan</h5>
                  <button type="button" class="btn-close" aria-label="Tutup" (click)="newCustomer.set(null)"></button>
                </div>
                <div class="modal-body">
                  @if (customerError()) { <div class="alert alert-danger py-2">{{ customerError() }}</div> }
                  <div class="mb-3">
                    <label class="form-label" for="nc-name">Nama pelanggan <span class="text-danger">*</span></label>
                    <input id="nc-name" name="name" class="form-control" required autocomplete="off" [(ngModel)]="n.name" />
                  </div>
                  <div class="mb-3">
                    <label class="form-label" for="nc-phone">No. WhatsApp</label>
                    <input id="nc-phone" name="phone" class="form-control" type="tel" placeholder="mis. 081234567890" autocomplete="off" [(ngModel)]="n.phone" />
                  </div>
                  <div class="mb-3">
                    <label class="form-label" for="nc-address">Alamat</label>
                    <textarea id="nc-address" name="address" class="form-control" rows="2" [(ngModel)]="n.address"></textarea>
                  </div>
                  <div class="row g-3">
                    <div class="col-md-6">
                      <label class="form-label" for="nc-province">Provinsi <span class="text-danger">*</span></label>
                      <select id="nc-province" name="provinceId" class="form-select" required [ngModel]="n.provinceId" (ngModelChange)="n.provinceId = $event; n.cityId = null">
                        <option [ngValue]="null">- Pilih provinsi -</option>
                        @for (p of provinces(); track p.id) { <option [ngValue]="p.id">{{ p['name'] }}</option> }
                      </select>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label" for="nc-city">Kota <span class="text-danger">*</span></label>
                      <select id="nc-city" name="cityId" class="form-select" required [disabled]="!n.provinceId" [(ngModel)]="n.cityId">
                        <option [ngValue]="null">{{ n.provinceId ? '- Pilih kota -' : 'Pilih provinsi dulu' }}</option>
                        @for (c of citiesOf(n.provinceId); track c.id) { <option [ngValue]="c.id">{{ c['name'] }}</option> }
                      </select>
                    </div>
                  </div>
                </div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-secondary" (click)="newCustomer.set(null)">Batal</button>
                  <button class="btn btn-primary" [disabled]="cf.invalid || savingCustomer()"><i class="bi bi-save me-1"></i>Simpan &amp; pilih</button>
                </div>
              </form>
            </div>
          </div>
        }

        <div class="row">
          <div class="col-xl-8">
            <div class="card card-primary card-outline">
              <div class="card-header">
                <h3 class="card-title"><span class="badge rounded-pill text-bg-primary me-2">1</span>Pelanggan</h3>
                @if (canAddCustomer()) {
                  <div class="card-tools">
                    <button type="button" class="btn btn-sm btn-outline-primary" (click)="openNewCustomer()">
                      <i class="bi bi-person-plus me-1"></i>Pelanggan baru
                    </button>
                  </div>
                }
              </div>
              <div class="card-body">
                <label class="form-label" for="customer">Cari pelanggan (nama, telepon, atau kota)</label>
                <div class="input-group">
                  <span class="input-group-text"><i class="bi bi-search"></i></span>
                  <input id="customer" class="form-control" autocomplete="off"
                    [placeholder]="selectedCustomer() ? 'Ketik untuk mengganti pelanggan' : 'Ketik, lalu klik pelanggan untuk memilih'"
                    [ngModel]="customerSearch()" (ngModelChange)="customerSearch.set($event)" (keydown.escape)="customerSearch.set('')" />
                  @if (customerSearch()) { <button type="button" class="btn btn-outline-secondary" aria-label="Hapus pencarian" (click)="customerSearch.set('')"><i class="bi bi-x-lg"></i></button> }
                </div>
                @if (customerSearch().trim()) {
                  <div class="list-group mt-2">
                    @for (c of customerResults(); track c.id) {
                      <button type="button" class="list-group-item list-group-item-action d-flex align-items-center gap-2" (click)="pickCustomer(c.id)">
                        <div class="me-auto">
                          <div class="fw-semibold">{{ c['name'] }}</div>
                          <small class="text-secondary">{{ c['cityName'] }}, {{ c['provinceName'] }}</small>
                        </div>
                        <small class="text-secondary">{{ c['phone'] }}</small>
                      </button>
                    } @empty {
                      <div class="list-group-item text-secondary">
                        Tidak ada pelanggan yang cocok.
                        @if (canAddCustomer()) { <a href="javascript:void(0)" (click)="openNewCustomer()">Tambahkan pelanggan baru</a> }
                      </div>
                    }
                  </div>
                }
                @if (selectedCustomer(); as c) {
                  <div class="customer-info border rounded bg-body-tertiary p-3 mt-3">
                    <div class="d-flex align-items-center mb-2">
                      <div class="fw-semibold me-auto"><i class="bi bi-person-check text-success me-1"></i>{{ c['name'] }}</div>
                      <button type="button" class="btn btn-sm btn-outline-secondary" (click)="customerId.set(null)">Ganti</button>
                    </div>
                    <div class="row g-2 small">
                      <div class="col-md-6">
                        <div class="text-secondary">No. WhatsApp</div>
                        @if (c['phone']) {
                          <a [href]="waLink(c['phone'])" target="_blank" rel="noopener"><i class="bi bi-whatsapp text-success me-1"></i>{{ c['phone'] }}</a>
                        } @else { <span class="text-secondary">Belum diisi</span> }
                      </div>
                      <div class="col-md-6">
                        <div class="text-secondary">Alamat</div>
                        <div><i class="bi bi-geo-alt me-1"></i>{{ c['address'] || 'Belum diisi' }}<span class="text-secondary">, {{ c['cityName'] }}, {{ c['provinceName'] }}</span></div>
                      </div>
                    </div>
                  </div>
                }
              </div>
            </div>

            <div class="card card-success card-outline">
              <div class="card-header">
                <h3 class="card-title"><span class="badge rounded-pill text-bg-success me-2">2</span>Barang</h3>
              </div>
              <div class="card-body">
                <label class="form-label" for="search">Cari cepat (nama atau kode produk)</label>
                <div class="input-group">
                  <span class="input-group-text"><i class="bi bi-search"></i></span>
                  <input id="search" class="form-control" placeholder="Ketik, lalu klik produk untuk menambahkan 1 item"
                    autocomplete="off" [ngModel]="search()" (ngModelChange)="search.set($event)" (keydown.escape)="search.set('')" />
                  @if (search()) { <button type="button" class="btn btn-outline-secondary" aria-label="Hapus pencarian" (click)="search.set('')"><i class="bi bi-x-lg"></i></button> }
                </div>
                @if (search().trim()) {
                  <div class="list-group mt-2">
                    @for (p of searchResults(); track p.id) {
                      <button type="button" class="list-group-item list-group-item-action d-flex align-items-center gap-2"
                        [disabled]="available(p.id) <= 0" (click)="quickAdd(p)">
                        <div class="me-auto">
                          <div class="fw-semibold">{{ p['name'] }} <small class="text-secondary">{{ p['code'] }}</small></div>
                          <small class="text-secondary">{{ p['categoryName'] }} &rsaquo; {{ p['subCategoryName'] }}</small>
                        </div>
                        <div class="text-end">
                          <div>{{ money(p['price']) }}</div>
                          <small [class]="available(p.id) <= 0 ? 'text-danger' : 'text-secondary'">
                            {{ available(p.id) <= 0 ? 'Stok habis' : 'Stok ' + available(p.id) }}
                          </small>
                        </div>
                        <i class="bi bi-plus-circle-fill text-success fs-5"></i>
                      </button>
                    } @empty {
                      <div class="list-group-item text-secondary">Produk tidak ditemukan.</div>
                    }
                  </div>
                }

                <div class="d-flex align-items-center text-secondary my-3"><hr class="flex-grow-1 m-0" /><small class="px-2">atau pilih bertahap</small><hr class="flex-grow-1 m-0" /></div>

                <div class="row g-3 align-items-end">
                  <div class="col-md-3">
                    <label class="form-label" for="category">Kategori</label>
                    <select id="category" class="form-select" [ngModel]="categoryId()" (ngModelChange)="setCategory($event)">
                      <option [ngValue]="null">- Pilih -</option>
                      @for (c of categories(); track c.id) { <option [ngValue]="c.id">{{ c['name'] }}</option> }
                    </select>
                  </div>
                  <div class="col-md-3">
                    <label class="form-label" for="subCategory">Sub kategori</label>
                    <select id="subCategory" class="form-select" [disabled]="!categoryId()" [ngModel]="subCategoryId()" (ngModelChange)="setSubCategory($event)">
                      <option [ngValue]="null">{{ categoryId() ? '- Pilih -' : 'Pilih kategori dulu' }}</option>
                      @for (s of subCategoryOptions(); track s.id) { <option [ngValue]="s.id">{{ s['name'] }}</option> }
                    </select>
                  </div>
                  <div class="col-md-3">
                    <label class="form-label" for="product">Produk</label>
                    <select id="product" class="form-select" [disabled]="!subCategoryId()" [ngModel]="productId()" (ngModelChange)="productId.set($event)">
                      <option [ngValue]="null">{{ subCategoryId() ? '- Pilih -' : 'Pilih sub kategori dulu' }}</option>
                      @for (p of productOptions(); track p.id) {
                        <option [ngValue]="p.id" [disabled]="available(p.id) <= 0">{{ p['name'] }} (stok {{ available(p.id) }})</option>
                      }
                    </select>
                  </div>
                  <div class="col-4 col-md-1">
                    <label class="form-label" for="qty">Qty</label>
                    <input id="qty" class="form-control" type="number" min="1" step="1" [(ngModel)]="qty" (keydown.enter)="addItem()" />
                  </div>
                  <div class="col-8 col-md-2 d-grid">
                    <button type="button" class="btn btn-success" [disabled]="!productId()" (click)="addItem()"><i class="bi bi-cart-plus me-1"></i>Tambah</button>
                  </div>
                </div>
                @if (selectedProduct(); as p) {
                  <div class="form-text mt-2">{{ p['code'] }} &middot; {{ money(p['price']) }} per {{ p['unit'] }}</div>
                }
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <h3 class="card-title"><i class="bi bi-cart3 me-1"></i>Keranjang</h3>
                @if (items().length) {
                  <div class="card-tools"><span class="badge text-bg-secondary">{{ items().length }} jenis &middot; {{ totalQty() }} item</span></div>
                }
              </div>
              @if (items().length) {
                <div class="card-body p-0 table-responsive">
                  <table class="table table-sm align-middle mb-0">
                    <thead>
                      <tr><th>Produk</th><th class="num">Harga</th><th class="text-center" style="width: 150px">Qty</th><th class="num">Subtotal</th><th style="width: 1%"></th></tr>
                    </thead>
                    <tbody>
                      @for (i of items(); track i.productId) {
                        <tr>
                          <td>{{ i.name }}</td>
                          <td class="num">{{ money(i.price) }}</td>
                          <td>
                            <div class="input-group input-group-sm flex-nowrap">
                              <button type="button" class="btn btn-outline-secondary" [attr.aria-label]="'Kurangi ' + i.name" (click)="changeQty(i, -1)"><i class="bi bi-dash"></i></button>
                              <input class="form-control text-center" type="number" min="1" step="1" [attr.aria-label]="'Qty ' + i.name"
                                [value]="i.qty" (change)="setQty(i, $any($event.target))" />
                              <button type="button" class="btn btn-outline-secondary" [attr.aria-label]="'Tambah ' + i.name" (click)="changeQty(i, 1)"><i class="bi bi-plus"></i></button>
                            </div>
                          </td>
                          <td class="num fw-semibold">{{ money(i.price * i.qty) }}</td>
                          <td>
                            <button type="button" class="btn btn-sm btn-outline-danger" title="Buang dari keranjang" (click)="removeItem(i)"><i class="bi bi-trash"></i></button>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              } @else {
                <div class="card-body text-center text-secondary py-5">
                  <i class="bi bi-cart3 display-4"></i>
                  <p class="mt-2 mb-0">Keranjang masih kosong.<br />Cari produk atau pilih kategori di atas.</p>
                </div>
              }
            </div>
          </div>

          <div class="col-xl-4">
            <div class="card card-warning card-outline sticky-pay">
              <div class="card-header">
                <h3 class="card-title"><span class="badge rounded-pill text-bg-warning me-2">3</span>Pembayaran</h3>
              </div>
              <div class="card-body">
                <div class="rounded p-3 mb-3 text-bg-primary text-end">
                  <div class="small opacity-75">Total yang harus dibayar</div>
                  <div class="display-6 fw-bold total-amount">{{ money(total()) }}</div>
                </div>

                <table class="table table-sm mb-3">
                  <tbody>
                    <tr><td>Subtotal</td><td class="num">{{ money(subtotal()) }}</td></tr>
                    <tr><td>Diskon {{ discountPercent() }}%</td><td class="num">- {{ money(discount()) }}</td></tr>
                    <tr><td>DPP</td><td class="num">{{ money(subtotal() - discount()) }}</td></tr>
                    <tr><td>PPN {{ ppnRate().toLocaleString('id-ID') }}%</td><td class="num">{{ money(ppn()) }}</td></tr>
                  </tbody>
                </table>

                <div class="row g-2 mb-3">
                  <div class="col-6">
                    <label class="form-label" for="payType">Jenis bayar</label>
                    <select id="payType" class="form-select" [ngModel]="paymentType()" (ngModelChange)="setPaymentType($event)">
                      @for (t of paymentTypes(); track t) { <option [ngValue]="t">{{ t }}</option> }
                    </select>
                  </div>
                  <div class="col-6">
                    <label class="form-label" for="payment">Metode</label>
                    <select id="payment" class="form-select" [ngModel]="paymentMethodId()" (ngModelChange)="paymentMethodId.set($event)">
                      <option [ngValue]="null">- Pilih -</option>
                      @for (m of paymentOptions(); track m.id) { <option [ngValue]="m.id">{{ m['name'] }}</option> }
                    </select>
                  </div>
                </div>

                @if (isCash()) {
                  <label class="form-label" for="paid">Uang dibayar</label>
                  <div class="input-group mb-2">
                    <span class="input-group-text">Rp</span>
                    <input id="paid" class="form-control form-control-lg" type="number" min="0" [ngModel]="paid()" (ngModelChange)="paid.set($event)" />
                  </div>
                  <div class="d-flex flex-wrap gap-1 mb-2">
                    <button type="button" class="btn btn-sm btn-outline-secondary" [disabled]="!total()" (click)="paid.set(total())">Uang pas</button>
                    @for (v of quickCash(); track v) {
                      <button type="button" class="btn btn-sm btn-outline-secondary" (click)="paid.set(v)">{{ money(v) }}</button>
                    }
                  </div>
                  <div class="rounded p-2 mb-3 text-center" [class]="paid() === null || !total() ? 'bg-body-secondary' : change() < 0 ? 'text-bg-danger' : 'text-bg-success'">
                    {{ change() < 0 ? 'Kurang' : 'Kembalian' }}: <strong>{{ money(abs(change())) }}</strong>
                  </div>
                }

                <div class="row g-2">
                  <div class="col-5">
                    <label class="form-label" for="discount">Diskon (%)</label>
                    <input id="discount" class="form-control" type="number" min="0" max="100" [ngModel]="discountPercent()" (ngModelChange)="discountPercent.set($event ?? 0)" />
                  </div>
                  <div class="col-7">
                    <label class="form-label" for="saleDate">Tanggal</label>
                    <input id="saleDate" class="form-control" type="datetime-local" [ngModel]="saleDate()" (ngModelChange)="saleDate.set($event)" />
                  </div>
                </div>
                <label class="form-label mt-2" for="note">Catatan (opsional)</label>
                <input id="note" class="form-control" maxlength="250" [(ngModel)]="note" />
              </div>

              <div class="card-footer">
                <ul class="list-unstyled small mb-3">
                  @for (c of checks(); track c.label) {
                    <li [class]="c.ok ? 'text-success' : 'text-secondary'">
                      <i class="bi me-1" [class]="c.ok ? 'bi-check-circle-fill' : 'bi-circle'"></i>{{ c.label }}
                    </li>
                  }
                </ul>
                <div class="d-grid gap-2">
                  <button type="button" class="btn btn-primary btn-lg save-sale" [disabled]="!valid() || saving()" (click)="save()">
                    <i class="bi bi-check2-circle me-1"></i>{{ saving() ? 'Menyimpan...' : id() ? 'Simpan perubahan' : 'Simpan transaksi' }}
                  </button>
                  @if (id()) { <a class="btn btn-outline-secondary" routerLink="/sales">Batal</a> }
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class SaleForm implements OnInit {
  readonly id = input<string>();

  private data = inject(DataService);
  private sales = inject(SalesService);
  private router = inject(Router);
  private auth = inject(AuthService);

  protected readonly canAddCustomer = computed(() => !!this.auth.privilegeFor('/customers')?.create);
  protected readonly newCustomer = signal<{ name: string; phone: string; address: string; provinceId: number | null; cityId: number | null } | null>(null);
  protected readonly savingCustomer = signal(false);
  protected readonly customerSearch = signal('');
  protected readonly customerResults = computed(() => {
    const q = this.customerSearch().trim().toLowerCase();
    if (!q) return [];
    return this.customers()
      .filter((c) => `${c['name']} ${c['phone'] ?? ''} ${c['cityName']} ${c['provinceName']}`.toLowerCase().includes(q))
      .slice(0, 6);
  });
  protected readonly customerError = signal('');

  protected readonly money = rupiah;
  protected readonly abs = Math.abs;

  protected readonly provinces = signal<Row[]>([]);
  private readonly cities = signal<Row[]>([]);
  protected readonly customers = signal<Row[]>([]);
  protected readonly categories = signal<Row[]>([]);
  private readonly subCategories = signal<Row[]>([]);
  private readonly products = signal<Row[]>([]);
  private readonly payments = signal<Row[]>([]);

  protected readonly customerId = signal<number | null>(null);
  protected readonly categoryId = signal<number | null>(null);
  protected readonly subCategoryId = signal<number | null>(null);
  protected readonly productId = signal<number | null>(null);
  protected readonly paymentType = signal('Tunai');
  protected readonly paymentMethodId = signal<number | null>(null);
  protected readonly search = signal('');

  protected qty = 1;
  protected note = '';
  protected readonly saleDate = signal(toLocalInput(new Date()));
  protected readonly discountPercent = signal(0);
  protected readonly paid = signal<number | null>(null);
  protected readonly items = signal<CartItem[]>([]);
  private readonly oldQty = signal(new Map<number, number>());

  protected readonly invoiceNo = signal('');
  protected readonly ppnRate = signal(2.5);
  protected readonly saving = signal(false);
  protected readonly loaded = signal(false);
  protected readonly error = signal('');

  protected readonly selectedCustomer = computed(() => this.customers().find((c) => c.id === this.customerId()));
  protected readonly subCategoryOptions = computed(() => this.subCategories().filter((s) => s['categoryId'] === this.categoryId()));
  protected readonly productOptions = computed(() => this.products().filter((p) => p['subCategoryId'] === this.subCategoryId()));
  protected readonly selectedProduct = computed(() => this.products().find((p) => p.id === this.productId()));
  protected readonly paymentTypes = computed(() => [...new Set(this.payments().map((p) => p['type'] as string))]);
  protected readonly paymentOptions = computed(() => this.payments().filter((p) => p['type'] === this.paymentType()));

  protected readonly searchResults = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return [];
    return this.products()
      .filter((p) => `${p['name']} ${p['code']}`.toLowerCase().includes(q))
      .slice(0, 6);
  });

  protected readonly subtotal = computed(() => this.items().reduce((n, i) => n + i.price * i.qty, 0));
  protected readonly totalQty = computed(() => this.items().reduce((n, i) => n + i.qty, 0));
  protected readonly discount = computed(() => round2((this.subtotal() * this.discountPercent()) / 100));
  protected readonly ppn = computed(() => round2(((this.subtotal() - this.discount()) * this.ppnRate()) / 100));
  protected readonly total = computed(() => round2(this.subtotal() - this.discount() + this.ppn()));
  protected readonly isCash = computed(() => this.paymentType() === 'Tunai');
  protected readonly change = computed(() => round2((this.paid() ?? 0) - this.total()));

  protected readonly quickCash = computed(() => {
    const t = this.total();
    if (t <= 0) return [];
    const up = (unit: number) => Math.ceil(t / unit) * unit;
    return [...new Set([up(5000), up(10000), up(50000), up(100000)])].filter((v) => v > t).slice(0, 3);
  });

  protected readonly checks = computed(() => [
    { ok: !!this.customerId(), label: 'Pelanggan dipilih' },
    { ok: this.items().length > 0, label: 'Minimal satu barang di keranjang' },
    { ok: !!this.paymentMethodId(), label: 'Metode pembayaran dipilih' },
    ...(this.isCash() ? [{ ok: this.total() > 0 && this.change() >= 0, label: 'Uang dibayar cukup' }] : []),
  ]);

  protected readonly valid = computed(
    () =>
      this.loaded() &&
      !!this.saleDate() &&
      this.checks().every((c) => c.ok) &&
      this.discountPercent() >= 0 &&
      this.discountPercent() <= 100,
  );

  async ngOnInit() {
    try {
      const [provinces, cities, customers, categories, subs, products, payments, rate] = await Promise.all([
        this.data.list('provinces'),
        this.data.list('cities'),
        this.data.list('customers'),
        this.data.list('categories'),
        this.data.list('sub-categories'),
        this.data.list('products'),
        this.data.list('payment-methods'),
        this.sales.ppnRate(),
      ]);
      this.provinces.set(provinces);
      this.cities.set(cities);
      this.customers.set(customers);
      this.categories.set(categories);
      this.subCategories.set(subs);
      this.products.set(products);
      this.payments.set(payments);
      this.ppnRate.set(rate);
      this.setPaymentType(this.paymentType());

      if (this.id()) await this.fill(Number(this.id()));
      this.loaded.set(true);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }

  private async fill(id: number) {
    const s = await this.sales.get(id);
    this.invoiceNo.set(s.invoiceNo);
    this.ppnRate.set(s.ppnRate);
    this.customerId.set(s.customerId);
    this.paymentType.set(s.paymentType);
    this.paymentMethodId.set(s.paymentMethodId);
    this.saleDate.set(s.saleDate.slice(0, 16));
    this.note = s.note ?? '';
    this.discountPercent.set(s.discountPercent);
    this.paid.set(s.paidAmount);
    this.oldQty.set(new Map(s.items.map((i) => [i.productId, i.qty])));
    this.items.set(s.items.map((i) => ({ productId: i.productId, name: i.productName, price: i.price, qty: i.qty })));
  }

  protected citiesOf(provinceId: number | null) {
    return this.cities().filter((c) => c['provinceId'] === provinceId);
  }

  protected waLink(phone: string) {
    let d = phone.replace(/\D/g, '');
    if (d.startsWith('0')) d = '62' + d.slice(1);
    return 'https://wa.me/' + d;
  }

  protected pickCustomer(id: number) {
    this.customerId.set(id);
    this.customerSearch.set('');
  }

  protected openNewCustomer() {
    this.customerError.set('');
    this.newCustomer.set({ name: '', phone: '', address: '', provinceId: null, cityId: null });
    setTimeout(() => document.getElementById('nc-name')?.focus());
  }

  @HostListener('document:keydown.escape')
  protected closeNewCustomer() {
    this.newCustomer.set(null);
  }

  protected async saveCustomer(n: { name: string; phone: string; address: string; provinceId: number | null; cityId: number | null }) {
    this.savingCustomer.set(true);
    this.customerError.set('');
    try {
      const created = await this.data.create('customers', { name: n.name.trim(), phone: n.phone.trim(), address: n.address.trim(), cityId: n.cityId });
      this.customers.set(await this.data.list('customers'));
      this.pickCustomer(created.id);
      this.newCustomer.set(null);
    } catch (e) {
      this.customerError.set(errorMessage(e));
    } finally {
      this.savingCustomer.set(false);
    }
  }

  protected setCategory(id: number | null) {
    this.categoryId.set(id);
    this.setSubCategory(null);
  }

  protected setSubCategory(id: number | null) {
    this.subCategoryId.set(id);
    this.productId.set(null);
  }

  protected setPaymentType(type: string) {
    this.paymentType.set(type);
    const options = this.paymentOptions();
    this.paymentMethodId.set(options.length === 1 ? options[0].id : null);
  }

  protected available(productId: number) {
    const stock: number = this.products().find((p) => p.id === productId)?.['stock'] ?? 0;
    const inCart = this.items().find((i) => i.productId === productId)?.qty ?? 0;
    return stock + (this.oldQty().get(productId) ?? 0) - inCart;
  }

  private put(p: Row, qty: number) {
    if (!Number.isInteger(qty) || qty < 1) return this.error.set('Qty harus bilangan bulat minimal 1.');
    if (qty > this.available(p.id)) return this.error.set(`Stok "${p['name']}" tidak cukup (tersisa ${this.available(p.id)}).`);

    this.error.set('');
    this.items.update((list) =>
      list.some((i) => i.productId === p.id)
        ? list.map((i) => (i.productId === p.id ? { ...i, qty: i.qty + qty } : i))
        : [...list, { productId: p.id, name: p['name'], price: p['price'], qty }],
    );
  }

  protected addItem() {
    const p = this.selectedProduct();
    if (!p) return;
    this.put(p, this.qty);
    if (this.error()) return;
    this.productId.set(null);
    this.qty = 1;
    setTimeout(() => document.getElementById('product')?.focus());
  }

  protected quickAdd(p: Row) {
    this.put(p, 1);
  }

  protected changeQty(item: CartItem, delta: number) {
    const qty = item.qty + delta;
    if (qty < 1) return this.removeItem(item);
    if (qty > item.qty + this.available(item.productId)) {
      return this.error.set(`Stok "${item.name}" tidak cukup.`);
    }
    this.error.set('');
    this.items.update((list) => list.map((i) => (i.productId === item.productId ? { ...i, qty } : i)));
  }

  protected setQty(item: CartItem, input: HTMLInputElement) {
    const qty = Number(input.value);
    const max = this.available(item.productId) + item.qty;
    if (!Number.isInteger(qty) || qty < 1 || qty > max) {
      input.value = String(item.qty);
      this.error.set(`Qty "${item.name}" harus antara 1 dan ${max}.`);
      return;
    }
    this.error.set('');
    this.items.update((list) => list.map((i) => (i.productId === item.productId ? { ...i, qty } : i)));
  }

  protected removeItem(item: CartItem) {
    this.items.update((list) => list.filter((i) => i.productId !== item.productId));
  }

  protected async save() {
    const body = {
      saleDate: this.saleDate(),
      customerId: this.customerId()!,
      paymentMethodId: this.paymentMethodId()!,
      discountPercent: this.discountPercent(),
      paidAmount: this.isCash() ? (this.paid() ?? 0) : this.total(),
      note: this.note,
      items: this.items().map((i) => ({ productId: i.productId, qty: i.qty })),
    };
    this.saving.set(true);
    this.error.set('');
    try {
      let id = Number(this.id() ?? 0);
      if (id) await this.sales.update(id, body);
      else id = (await this.sales.create(body)).id;
      await this.router.navigate(['/sales', id]);
    } catch (e) {
      this.error.set(errorMessage(e));
      window.scrollTo({ top: 0 });
    } finally {
      this.saving.set(false);
    }
  }
}
