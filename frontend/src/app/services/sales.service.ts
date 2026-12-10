import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../core/config';
import { Row } from './data.service';

export interface SaleInput {
  saleDate: string;
  customerId: number;
  paymentMethodId: number;
  discountPercent: number;
  paidAmount: number;
  note: string;
  items: { productId: number; qty: number }[];
}

export interface SaleDetailItem {
  productId: number;
  productName: string;
  categoryId: number;
  subCategoryId: number;
  unit: string;
  price: number;
  qty: number;
  lineTotal: number;
}

export interface SaleDetail {
  id: number;
  invoiceNo: string;
  saleDate: string;
  customerId: number;
  customerName: string;
  customerPhone: string | null;
  customerAddress: string | null;
  provinceId: number;
  provinceName: string;
  cityId: number;
  cityName: string;
  paymentMethodId: number;
  paymentType: string;
  paymentName: string;
  cashierName: string;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  ppnRate: number;
  ppnAmount: number;
  total: number;
  paidAmount: number;
  changeAmount: number;
  note: string | null;
  items: SaleDetailItem[];
}

export interface Dashboard {
  todayCount: number;
  todayTotal: number;
  monthTotal: number;
  monthPpn: number;
  daily: { date: string; total: number }[];
  topProducts: { productName: string; qty: number; total: number }[];
  lowStock: { name: string; stock: number; unit: string }[];
}

export interface SalesReport {
  rows: Row[];
  categories: { category: string; qty: number; total: number }[];
  summary: { count: number; subtotal: number; discount: number; dpp: number; ppn: number; total: number };
}

@Injectable({ providedIn: 'root' })
export class SalesService {
  private http = inject(HttpClient);
  private url = `${API_URL}/sales`;

  async ppnRate() {
    return (await firstValueFrom(this.http.get<{ ppnRate: number }>(`${this.url}/settings`))).ppnRate;
  }

  list() {
    return firstValueFrom(this.http.get<Row[]>(this.url));
  }

  get(id: number) {
    return firstValueFrom(this.http.get<SaleDetail>(`${this.url}/${id}`));
  }

  create(body: SaleInput) {
    return firstValueFrom(this.http.post<{ id: number }>(this.url, body));
  }

  update(id: number, body: SaleInput) {
    return firstValueFrom(this.http.put(`${this.url}/${id}`, body));
  }

  remove(id: number) {
    return firstValueFrom(this.http.delete(`${this.url}/${id}`));
  }

  bulkRemove(ids: number[]) {
    return firstValueFrom(this.http.post(`${this.url}/bulk-delete`, { ids }));
  }

  dashboard() {
    return firstValueFrom(this.http.get<Dashboard>(`${API_URL}/reports/dashboard`));
  }

  report(from: string, to: string) {
    return firstValueFrom(this.http.get<SalesReport>(`${API_URL}/reports/sales`, { params: { from, to } }));
  }
}
