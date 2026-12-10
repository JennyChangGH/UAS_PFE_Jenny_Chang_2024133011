import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../core/config';

export interface PrivilegeRow {
  menuId: number;
  menuName: string;
  parentName: string;
  read: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
}

@Injectable({ providedIn: 'root' })
export class RoleService {
  private http = inject(HttpClient);

  privileges(roleId: number) {
    return firstValueFrom(this.http.get<PrivilegeRow[]>(`${API_URL}/roles/${roleId}/privileges`));
  }

  savePrivileges(roleId: number, rows: PrivilegeRow[]) {
    const body = rows.map((r) => ({ menuId: r.menuId, read: r.read, create: r.create, update: r.update, delete: r.delete }));
    return firstValueFrom(this.http.put(`${API_URL}/roles/${roleId}/privileges`, body));
  }
}
