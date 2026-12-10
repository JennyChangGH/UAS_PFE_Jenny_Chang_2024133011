import { Column } from '../shared/data-table';

export interface Field {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'password' | 'checkbox' | 'select';
  required?: boolean;
  createOnly?: boolean;
  options?: string[];
  source?: string;
  dependsOn?: string;
  helper?: boolean;
}

export interface MasterConfig {
  title: string;
  parent: string;
  resource: string;
  columns: Column[];
  fields: Field[];
  matrix?: 'view' | 'edit';
  stockHistory?: boolean;
}

const parent = 'Master Data';

export const MASTERS: MasterConfig[] = [
  {
    title: 'Produk',
    parent,
    resource: 'products',
    stockHistory: true,
    columns: [
      { key: 'code', label: 'Kode' },
      { key: 'name', label: 'Nama Produk' },
      { key: 'categoryName', label: 'Kategori', filter: 'select' },
      { key: 'subCategoryName', label: 'Sub Kategori', filter: 'select' },
      { key: 'unit', label: 'Satuan', filter: 'select' },
      { key: 'price', label: 'Harga', type: 'money' },
      { key: 'stock', label: 'Stok', type: 'number' },
    ],
    fields: [
      { key: 'code', label: 'Kode', required: true },
      { key: 'name', label: 'Nama produk', required: true },
      { key: 'categoryId', label: 'Kategori', type: 'select', source: 'categories', required: true, helper: true },
      { key: 'subCategoryId', label: 'Sub kategori', type: 'select', source: 'sub-categories', dependsOn: 'categoryId', required: true },
      { key: 'unit', label: 'Satuan', type: 'select', options: ['pcs', 'bungkus', 'botol', 'kaleng', 'pak', 'dus'], required: true },
      { key: 'price', label: 'Harga jual', type: 'number', required: true },
      { key: 'stock', label: 'Stok', type: 'number', required: true },
    ],
  },
  {
    title: 'Kategori',
    parent,
    resource: 'categories',
    columns: [{ key: 'name', label: 'Nama Kategori' }],
    fields: [{ key: 'name', label: 'Nama kategori', required: true }],
  },
  {
    title: 'Sub Kategori',
    parent,
    resource: 'sub-categories',
    columns: [{ key: 'categoryName', label: 'Kategori', filter: 'select' }, { key: 'name', label: 'Sub Kategori' }],
    fields: [
      { key: 'categoryId', label: 'Kategori', type: 'select', source: 'categories', required: true },
      { key: 'name', label: 'Nama sub kategori', required: true },
    ],
  },
  {
    title: 'Pelanggan',
    parent,
    resource: 'customers',
    columns: [
      { key: 'name', label: 'Nama' },
      { key: 'phone', label: 'Telepon' },
      { key: 'address', label: 'Alamat' },
      { key: 'provinceName', label: 'Provinsi', filter: 'select' },
      { key: 'cityName', label: 'Kota', filter: 'select' },
    ],
    fields: [
      { key: 'name', label: 'Nama pelanggan', required: true },
      { key: 'phone', label: 'Telepon' },
      { key: 'address', label: 'Alamat' },
      { key: 'provinceId', label: 'Provinsi', type: 'select', source: 'provinces', required: true, helper: true },
      { key: 'cityId', label: 'Kota', type: 'select', source: 'cities', dependsOn: 'provinceId', required: true },
    ],
  },
  {
    title: 'Provinsi',
    parent,
    resource: 'provinces',
    columns: [{ key: 'name', label: 'Nama Provinsi' }],
    fields: [{ key: 'name', label: 'Nama provinsi', required: true }],
  },
  {
    title: 'Kota',
    parent,
    resource: 'cities',
    columns: [{ key: 'provinceName', label: 'Provinsi', filter: 'select' }, { key: 'name', label: 'Kota' }],
    fields: [
      { key: 'provinceId', label: 'Provinsi', type: 'select', source: 'provinces', required: true },
      { key: 'name', label: 'Nama kota', required: true },
    ],
  },
  {
    title: 'Metode Pembayaran',
    parent,
    resource: 'payment-methods',
    columns: [{ key: 'type', label: 'Jenis', filter: 'select' }, { key: 'name', label: 'Nama' }],
    fields: [
      { key: 'type', label: 'Jenis', type: 'select', options: ['Tunai', 'Transfer Bank', 'E-Wallet', 'Kartu'], required: true },
      { key: 'name', label: 'Nama', required: true },
    ],
  },
  {
    title: 'Manajemen User',
    parent: 'Pengaturan',
    resource: 'users',
    matrix: 'view',
    columns: [
      { key: 'username', label: 'Username' },
      { key: 'fullName', label: 'Nama Lengkap' },
      { key: 'roleName', label: 'Role', filter: 'select' },
      { key: 'isActive', label: 'Status', type: 'bool' },
    ],
    fields: [
      { key: 'username', label: 'Username', required: true, createOnly: true },
      { key: 'fullName', label: 'Nama lengkap', required: true },
      { key: 'roleId', label: 'Role', type: 'select', source: 'roles', required: true },
      { key: 'password', label: 'Password (min. 6 karakter)', type: 'password' },
      { key: 'isActive', label: 'Aktif', type: 'checkbox' },
    ],
  },
  {
    title: 'Manajemen Role',
    parent: 'Pengaturan',
    resource: 'roles',
    matrix: 'edit',
    columns: [
      { key: 'name', label: 'Nama Role' },
      { key: 'description', label: 'Deskripsi' },
      { key: 'userCount', label: 'Jumlah User', type: 'number' },
    ],
    fields: [
      { key: 'name', label: 'Nama role', required: true },
      { key: 'description', label: 'Deskripsi' },
    ],
  },
];
