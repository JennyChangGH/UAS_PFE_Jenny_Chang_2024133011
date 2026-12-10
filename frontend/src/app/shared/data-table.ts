import { Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { dateTime, rupiah } from '../core/util';
import { Row } from '../services/data.service';

export interface Column {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'money' | 'date' | 'bool';
  filter?: 'select';
}

@Component({
  selector: 'app-data-table',
  template: `
    <div class="card">
      <div class="card-header d-flex flex-wrap gap-2 align-items-center">
        <input class="form-control form-control-sm w-auto" type="search" placeholder="Cari di semua kolom..."
          aria-label="Cari" [value]="search()" (input)="setSearch($any($event.target).value)" />
        <button type="button" class="btn btn-sm btn-outline-secondary" (click)="resetFilters()">
          <i class="bi bi-x-circle me-1"></i>Reset filter
        </button>
        @if (canDelete() && selectedIds().length) {
          <button type="button" class="btn btn-sm btn-danger bulk-delete" (click)="bulkRemove.emit(selectedIds())">
            <i class="bi bi-trash me-1"></i>Hapus terpilih ({{ selectedIds().length }})
          </button>
        }
        <div class="ms-auto d-flex gap-2"><ng-content /></div>
      </div>

      <div class="card-body p-0 table-responsive">
        <table class="table table-sm table-striped table-hover align-middle mb-0">
          <thead>
            <tr>
              @if (canDelete()) {
                <th class="check">
                  <input type="checkbox" class="form-check-input" aria-label="Pilih semua"
                    [checked]="allSelected()" [indeterminate]="!allSelected() && selectedIds().length > 0"
                    (change)="toggleAll($any($event.target).checked)" />
                </th>
              }
              @for (c of columns(); track c.key) {
                <th class="sortable" [class.num]="isNumber(c)" (click)="sortBy(c.key)">
                  {{ c.label }}
                  <i class="bi small" [class]="sortIcon(c.key)"></i>
                </th>
              }
              @if (hasActions()) { <th class="actions">Aksi</th> }
            </tr>
            <tr class="filter-row">
              @if (canDelete()) { <th></th> }
              @for (c of columns(); track c.key) {
                <th>
                  @if (c.filter === 'select' || c.type === 'bool') {
                    <select class="form-select form-select-sm" [attr.aria-label]="'Filter ' + c.label"
                      (change)="setFilter(c.key, $any($event.target).value)">
                      <option value="" [selected]="!filters()[c.key]">Semua</option>
                      @for (o of options(c); track o) {
                        <option [value]="o" [selected]="filters()[c.key] === o">{{ o }}</option>
                      }
                    </select>
                  } @else {
                    <input class="form-control form-control-sm" placeholder="Filter" [attr.aria-label]="'Filter ' + c.label"
                      [value]="filters()[c.key] || ''" (input)="setFilter(c.key, $any($event.target).value)" />
                  }
                </th>
              }
              @if (hasActions()) { <th></th> }
            </tr>
          </thead>
          <tbody>
            @for (r of pageRows(); track r.id) {
              <tr [class.table-active]="selected().has(r.id)">
                @if (canDelete()) {
                  <td class="check">
                    <input type="checkbox" class="form-check-input" [attr.aria-label]="'Pilih baris ' + r.id"
                      [checked]="selected().has(r.id)" (change)="toggle(r.id)" />
                  </td>
                }
                @for (c of columns(); track c.key) {
                  <td [class.num]="isNumber(c)">{{ display(r, c) }}</td>
                }
                @if (hasActions()) {
                  <td class="actions">
                    @if (canView()) {
                      <button type="button" class="btn btn-sm btn-info me-1" [title]="viewTitle()" [attr.aria-label]="viewTitle()" (click)="view.emit(r)"><i class="bi" [class]="viewIcon()"></i></button>
                    }
                    @if (canEdit()) {
                      <button type="button" class="btn btn-sm btn-warning me-1" title="Ubah" (click)="edit.emit(r)"><i class="bi bi-pencil-square"></i></button>
                    }
                    @if (canDelete()) {
                      <button type="button" class="btn btn-sm btn-danger" title="Hapus" (click)="remove.emit(r)"><i class="bi bi-trash"></i></button>
                    }
                  </td>
                }
              </tr>
            } @empty {
              <tr><td [attr.colspan]="columns().length + 2" class="text-center text-secondary py-4">Tidak ada data.</td></tr>
            }
          </tbody>
        </table>
      </div>

      <div class="card-footer d-flex flex-wrap gap-2 align-items-center">
        <small class="text-secondary">{{ filtered().length }} dari {{ rows().length }} data</small>
        <div class="ms-auto d-flex gap-2 align-items-center">
          <select class="form-select form-select-sm w-auto" aria-label="Baris per halaman" (change)="setPageSize($any($event.target).value)">
            @for (n of [10, 25, 50]; track n) { <option [value]="n" [selected]="n === pageSize()">{{ n }} / halaman</option> }
          </select>
          <button type="button" class="btn btn-sm btn-outline-secondary" [disabled]="currentPage() === 1" (click)="page.set(currentPage() - 1)">&laquo;</button>
          <small>{{ currentPage() }} / {{ pageCount() }}</small>
          <button type="button" class="btn btn-sm btn-outline-secondary" [disabled]="currentPage() === pageCount()" (click)="page.set(currentPage() + 1)">&raquo;</button>
        </div>
      </div>
    </div>
  `,
})
export class DataTable {
  readonly columns = input.required<Column[]>();
  readonly rows = input.required<Row[]>();
  readonly canView = input(false);
  readonly viewTitle = input('Lihat');
  readonly viewIcon = input('bi-eye');
  readonly canEdit = input(false);
  readonly canDelete = input(false);

  readonly view = output<Row>();
  readonly edit = output<Row>();
  readonly remove = output<Row>();
  readonly bulkRemove = output<number[]>();

  protected readonly search = signal('');
  protected readonly filters = signal<Record<string, string>>({});
  protected readonly sort = signal<{ key: string; dir: 1 | -1 } | null>(null);
  protected readonly page = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly selected = linkedSignal<Row[], Set<number>>({
    source: () => this.rows(),
    computation: () => new Set<number>(),
  });

  protected readonly hasActions = computed(() => this.canView() || this.canEdit() || this.canDelete());

  protected readonly filtered = computed(() => {
    const cols = this.columns();
    const q = this.search().trim().toLowerCase();
    const filters = Object.entries(this.filters()).filter(([, v]) => v);

    let result = this.rows().filter((r) => {
      if (q && !cols.some((c) => this.display(r, c).toLowerCase().includes(q))) return false;
      return filters.every(([key, value]) => {
        const c = cols.find((x) => x.key === key)!;
        const text = this.display(r, c);
        if (c.filter === 'select' || c.type === 'bool') return text === value;
        return text.toLowerCase().includes(value.toLowerCase()) || (this.isNumber(c) && String(r[key]).includes(value));
      });
    });

    const s = this.sort();
    if (s) {
      result = [...result].sort((a, b) => {
        const x = a[s.key] ?? '';
        const y = b[s.key] ?? '';
        const cmp =
          typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'id', { numeric: true });
        return cmp * s.dir;
      });
    }
    return result;
  });

  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  protected readonly currentPage = computed(() => Math.min(this.page(), this.pageCount()));
  protected readonly pageRows = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  protected readonly selectedIds = computed(() =>
    this.filtered()
      .filter((r) => this.selected().has(r.id))
      .map((r) => r.id),
  );
  protected readonly allSelected = computed(
    () => this.filtered().length > 0 && this.selectedIds().length === this.filtered().length,
  );

  protected display(r: Row, c: Column): string {
    const v = r[c.key];
    if (c.type === 'bool') return v ? 'Aktif' : 'Nonaktif';
    if (v === null || v === undefined || v === '') return '-';
    if (c.type === 'money') return rupiah(v);
    if (c.type === 'date') return dateTime(v);
    return String(v);
  }

  protected isNumber(c: Column) {
    return c.type === 'money' || c.type === 'number';
  }

  protected options(c: Column) {
    return [...new Set(this.rows().map((r) => this.display(r, c)))].sort();
  }

  protected setSearch(value: string) {
    this.search.set(value);
    this.page.set(1);
  }

  protected setFilter(key: string, value: string) {
    this.filters.update((f) => ({ ...f, [key]: value }));
    this.page.set(1);
  }

  protected resetFilters() {
    this.search.set('');
    this.filters.set({});
    this.sort.set(null);
    this.page.set(1);
  }

  protected setPageSize(value: string) {
    this.pageSize.set(Number(value));
    this.page.set(1);
  }

  protected sortBy(key: string) {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  protected sortIcon(key: string) {
    const s = this.sort();
    if (s?.key !== key) return 'bi-arrow-down-up opacity-25';
    return s.dir === 1 ? 'bi-sort-up' : 'bi-sort-down';
  }

  protected toggle(id: number) {
    this.selected.update((s) => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  protected toggleAll(checked: boolean) {
    this.selected.set(new Set(checked ? this.filtered().map((r) => r.id) : []));
  }
}
