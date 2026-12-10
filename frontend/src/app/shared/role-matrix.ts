import { Component, effect, inject, input, output, signal } from '@angular/core';
import { errorMessage } from '../core/util';
import { PrivilegeRow, RoleService } from '../services/role.service';

type Flag = 'read' | 'create' | 'update' | 'delete';

@Component({
  selector: 'app-role-matrix',
  template: `
    @if (roleId() === null) {
      <div class="text-secondary small">Pilih role untuk melihat hak aksesnya.</div>
    } @else {
      @if (error()) { <div class="alert alert-danger py-2">{{ error() }}</div> }
      <div class="table-responsive border rounded">
        <table class="table table-sm table-striped align-middle mb-0">
          <thead>
            <tr>
              <th>Menu</th>
              @for (f of flags; track f) { <th class="text-center">{{ labels[f] }}</th> }
            </tr>
          </thead>
          <tbody>
            @for (r of rows(); track r.menuId) {
              <tr>
                <td><span class="text-secondary small">{{ r.parentName }} /</span> {{ r.menuName }}</td>
                @for (f of flags; track f) {
                  <td class="text-center">
                    @if (editable()) {
                      <input class="form-check-input" type="checkbox" [checked]="r[f]"
                        (change)="toggle(r, f, $any($event.target).checked)" [attr.aria-label]="labels[f] + ' ' + r.menuName" />
                    } @else if (r[f]) {
                      <i class="bi bi-check-lg text-success"></i>
                    } @else {
                      <span class="text-secondary">-</span>
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (editable()) {
        <div class="form-text">Create / Update / Delete otomatis mengaktifkan Read. Menu induk tampil bila ada menu anak yang boleh dibaca.</div>
      }
    }
  `,
})
export class RoleMatrix {
  private roles = inject(RoleService);

  readonly roleId = input<number | null>(null);
  readonly editable = input(false);
  readonly rowsChange = output<PrivilegeRow[]>();

  protected readonly flags: Flag[] = ['read', 'create', 'update', 'delete'];
  protected readonly labels: Record<Flag, string> = { read: 'Read', create: 'Create', update: 'Update', delete: 'Delete' };
  protected readonly rows = signal<PrivilegeRow[]>([]);
  protected readonly error = signal('');
  private token = 0;

  constructor() {
    effect(() => {
      const id = this.roleId();
      const mine = ++this.token;
      this.rows.set([]);
      this.error.set('');
      if (id === null) {
        this.rowsChange.emit([]);
        return;
      }
      this.roles.privileges(id).then(
        (r) => {
          if (mine !== this.token) return;
          this.rows.set(r);
          this.rowsChange.emit(r);
        },
        (e) => mine === this.token && this.error.set(errorMessage(e)),
      );
    });
  }

  protected toggle(row: PrivilegeRow, flag: Flag, value: boolean) {
    row[flag] = value;
    if (value && flag !== 'read') row.read = true;
    if (!value && flag === 'read') row.create = row.update = row.delete = false;
    this.rows.update((r) => [...r]);
    this.rowsChange.emit(this.rows());
  }
}
