import { HttpErrorResponse } from '@angular/common/http';

export function errorMessage(e: unknown): string {
  if (e instanceof HttpErrorResponse) {
    if (e.status === 0) return 'Tidak dapat terhubung ke server.';
    if (e.status === 403) return 'Anda tidak memiliki hak akses untuk aksi ini.';
    if (e.error?.message) return e.error.message;
    if (e.error?.errors) return Object.values<string[]>(e.error.errors).flat().join(' ');
  }
  return 'Terjadi kesalahan.';
}

const rupiahFormat = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });

export function rupiah(value: number): string {
  return 'Rp ' + rupiahFormat.format(value ?? 0);
}

export function dateTime(value: string | Date): string {
  return new Date(value).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

export function toLocalInput(d: Date): string {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function downloadCsv(fileName: string, header: string[], rows: (string | number)[][]) {
  const cell = (v: string | number) => {
    let s = String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
