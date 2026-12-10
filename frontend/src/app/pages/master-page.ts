import { Component, HostListener, OnDestroy, OnInit, computed, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/util';
import { PageHeader } from '../layout/page-header';
import { DataService, Row } from '../services/data.service';
import { PrivilegeRow, RoleService } from '../services/role.service';
import { RoleMatrix } from '../shared/role-matrix';
import { StockHistory } from '../shared/stock-history';
import { DataTable } from '../shared/data-table';
import { Field, MasterConfig } from './master.config';

type FormModel = Record<string, any>;

@Component({
  selector: 'app-master-page',
  imports: [FormsModule, PageHeader, DataTable, RoleMatrix, StockHistory],
  template: `
    <app-page-header [title]="config().title" [parent]="config().parent" />
    <div class="app-content">
      <div class="container-fluid">
        @if (error() && !form()) { <div class="alert alert-danger">{{ error() }}</div> }
        @if (info()) { <div class="alert alert-success">{{ info() }}</div> }

        @if (form(); as f) {
          <div class="modal-backdrop fade show"></div>
          <div class="modal fade show d-block" role="dialog" aria-modal="true" tabindex="-1">
            <div class="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered">
              <form class="modal-content" (ngSubmit)="save(f)" #ngForm="ngForm">
                <div class="modal-header">
                  <h5 class="modal-title">{{ f['id'] ? 'Ubah' : 'Tambah' }} {{ config().title }}</h5>
                  <button type="button" class="btn-close" aria-label="Tutup" (click)="close()"></button>
                </div>
                <div class="modal-body">
              @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
              <div class="row">
                @for (field of config().fields; track field.key) {
                  <div class="col-md-6 mb-3">
                    @if (field.type === 'checkbox') {
                      <div class="form-check mt-md-4">
                        <input class="form-check-input" type="checkbox" [id]="field.key" [name]="field.key" [(ngModel)]="f[field.key]" />
                        <label class="form-check-label" [for]="field.key">{{ field.label }}</label>
                      </div>
                    } @else {
                      <label class="form-label" [for]="field.key">
                        {{ field.label }}
                        @if (field.required) { <span class="text-danger">*</span> }
                      </label>
                      @if (field.type === 'select') {
                        <select class="form-select" [id]="field.key" [name]="field.key" [required]="!!field.required"
                          [disabled]="!!field.dependsOn && !f[field.dependsOn]"
                          [ngModel]="f[field.key]" (ngModelChange)="change(f, field, $event)">
                          <option [ngValue]="null">
                            {{ field.dependsOn && !f[field.dependsOn] ? '- Pilih ' + labelOf(field.dependsOn) + ' dulu -' : '- Pilih -' }}
                          </option>
                          @for (o of optionsFor(field, f); track o.value) {
                            <option [ngValue]="o.value">{{ o.label }}</option>
                          }
                        </select>
                      } @else {
                        @if (field.type === 'password') {
                          <div class="input-group">
                            <input class="form-control" [id]="field.key" [name]="field.key" [type]="showPassword() ? 'text' : 'password'"
                              [required]="!!field.required" [(ngModel)]="f[field.key]" autocomplete="new-password" />
                            <button type="button" class="btn btn-outline-secondary" (click)="showPassword.set(!showPassword())"
                              [attr.aria-label]="showPassword() ? 'Sembunyikan password' : 'Tampilkan password'">
                              <i class="bi" [class.bi-eye]="!showPassword()" [class.bi-eye-slash]="showPassword()"></i>
                            </button>
                          </div>
                        } @else {
                        <input class="form-control" [id]="field.key" [name]="field.key" [type]="field.type ?? 'text'"
                          [attr.min]="field.type === 'number' ? 0 : null" [required]="!!field.required"
                          [disabled]="!!field.createOnly && !!f['id']" [(ngModel)]="f[field.key]" autocomplete="off" />
                        }
                        @if (field.type === 'password' && f['id']) {
                          <div class="form-text">Kosongkan bila tidak diubah.</div>
                        }
                      }
                    }
                  </div>
                }
              </div>
              @if (config().matrix; as mode) {
                <h6 class="mt-2 mb-2"><i class="bi bi-shield-lock me-1"></i>Hak akses role{{ mode === 'view' ? ' terpilih' : '' }}</h6>
                <app-role-matrix [roleId]="mode === 'edit' ? (f['id'] ?? 0) : (f['roleId'] || null)"
                  [editable]="mode === 'edit'" (rowsChange)="matrixRows.set($event)" />
              }
                </div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-secondary" (click)="close()">Batal</button>
                  <button class="btn btn-primary" [disabled]="ngForm.invalid || saving()"><i class="bi bi-save me-1"></i>Simpan</button>
                </div>
              </form>
            </div>
          </div>
        }

        @if (historyOf(); as p) { <app-stock-history [product]="p" (closed)="historyOf.set(null)" /> }

        <app-data-table [columns]="config().columns" [rows]="rows()"
          [canView]="!!config().stockHistory" viewTitle="Riwayat stok" viewIcon="bi-clock-history" (view)="historyOf.set($event)"
          [canEdit]="!!priv()?.update" [canDelete]="!!priv()?.delete"
          (edit)="edit($event)" (remove)="remove($event)" (bulkRemove)="bulkRemove($event)">
          @if (priv()?.create) {
            <button type="button" class="btn btn-primary btn-sm" (click)="add()"><i class="bi bi-plus-lg me-1"></i>Tambah</button>
          }
        </app-data-table>
      </div>
    </div>
  `,
})
export class MasterPage implements OnInit, OnDestroy {
  readonly config = input.required<MasterConfig>();

  private data = inject(DataService);
  private auth = inject(AuthService);
  private roles = inject(RoleService);
  protected readonly matrixRows = signal<PrivilegeRow[]>([]);

  protected readonly priv = computed(() => this.auth.privilegeFor('/' + this.config().resource));
  protected readonly rows = signal<Row[]>([]);
  protected readonly lookups = signal<Record<string, Row[]>>({});
  protected readonly form = signal<FormModel | null>(null);
  protected readonly saving = signal(false);
  protected readonly historyOf = signal<Row | null>(null);
  protected readonly showPassword = signal(false);
  protected readonly error = signal('');
  protected readonly info = signal('');

  constructor() {
    effect(() => {
      const open = !!this.form();
      document.body.classList.toggle('modal-open', open);
      if (open) {
        setTimeout(() => document.querySelector<HTMLElement>('.modal input:not([disabled]), .modal select:not([disabled])')?.focus());
      }
    });
  }

  ngOnDestroy() {
    document.body.classList.remove('modal-open');
  }

  @HostListener('document:keydown.escape')
  protected close() {
    this.historyOf.set(null);
    this.form.set(null);
    this.showPassword.set(false);
    this.matrixRows.set([]);
    this.error.set('');
  }

  ngOnInit() {
    this.run(async () => {
      await this.load();
      for (const { source } of this.config().fields) {
        if (!source) continue;
        const list = await this.data.list(source);
        this.lookups.update((l) => ({ ...l, [source]: list }));
      }
    });
  }

  private async load() {
    this.rows.set(await this.data.list(this.config().resource));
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

  protected labelOf(key: string) {
    return this.config().fields.find((f) => f.key === key)?.label.toLowerCase() ?? key;
  }

  protected optionsFor(field: Field, f: FormModel): { value: any; label: string }[] {
    if (field.options) return field.options.map((o) => ({ value: o, label: o }));
    let list = this.lookups()[field.source!] ?? [];
    if (field.dependsOn) list = list.filter((x) => x[field.dependsOn!] === f[field.dependsOn!]);
    return list.map((x) => ({ value: x.id, label: x['name'] }));
  }

  protected change(f: FormModel, field: Field, value: unknown) {
    f[field.key] = value;
    for (const child of this.config().fields.filter((c) => c.dependsOn === field.key)) {
      this.change(f, child, null);
    }
  }

  protected add() {
    const f: FormModel = { id: null };
    for (const field of this.config().fields) {
      f[field.key] = field.type === 'checkbox' ? true : field.type === 'select' ? null : field.type === 'number' ? 0 : '';
    }
    this.form.set(f);
  }

  protected edit(row: Row) {
    const f: FormModel = { id: row.id };
    for (const field of this.config().fields) f[field.key] = row[field.key] ?? '';
    this.form.set(f);
  }

  protected save(f: FormModel) {
    const { resource, fields } = this.config();
    const body = Object.fromEntries(fields.filter((x) => !x.helper).map((x) => [x.key, f[x.key]]));
    this.saving.set(true);
    return this.run(async () => {
      let id: number = f['id'];
      if (id) await this.data.update(resource, id, body);
      else id = (await this.data.create(resource, body)).id;
      if (this.config().matrix === 'edit' && this.matrixRows().length) {
        await this.roles.savePrivileges(id, this.matrixRows());
        await this.auth.loadMenus(true);
      }
      this.form.set(null);
      this.matrixRows.set([]);
      await this.load();
      this.info.set('Data berhasil disimpan.');
    }).finally(() => this.saving.set(false));
  }

  protected remove(row: Row) {
    if (!confirm(`Hapus "${row['name'] ?? row['username']}"?`)) return;
    return this.delete(() => this.data.remove(this.config().resource, row.id), 1);
  }

  protected bulkRemove(ids: number[]) {
    if (!confirm(`Hapus ${ids.length} data terpilih?`)) return;
    return this.delete(() => this.data.bulkRemove(this.config().resource, ids), ids.length);
  }

  private delete(action: () => Promise<unknown>, count: number) {
    return this.run(async () => {
      await action();
      this.form.set(null);
      await this.load();
      this.info.set(`${count} data berhasil dihapus.`);
    });
  }
}
