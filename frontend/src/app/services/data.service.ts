import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../core/config';

export interface Row {
  id: number;
  [key: string]: any;
}

@Injectable({ providedIn: 'root' })
export class DataService {
  private http = inject(HttpClient);

  list(resource: string) {
    return firstValueFrom(this.http.get<Row[]>(`${API_URL}/${resource}`));
  }

  create(resource: string, body: object) {
    return firstValueFrom(this.http.post<Row>(`${API_URL}/${resource}`, body));
  }

  update(resource: string, id: number, body: object) {
    return firstValueFrom(this.http.put(`${API_URL}/${resource}/${id}`, body));
  }

  remove(resource: string, id: number) {
    return firstValueFrom(this.http.delete(`${API_URL}/${resource}/${id}`));
  }

  stockHistory(productId: number) {
    return firstValueFrom(this.http.get<Row[]>(`${API_URL}/products/${productId}/stock-history`));
  }

  bulkRemove(resource: string, ids: number[]) {
    return firstValueFrom(this.http.post(`${API_URL}/${resource}/bulk-delete`, { ids }));
  }
}
