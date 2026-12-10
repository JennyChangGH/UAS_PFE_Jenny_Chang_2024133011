# Sistem Transaksi Penjualan (UAS Pemrograman Front End)

Angular 21 + AdminLTE 4, ASP.NET Core 8 Web API, MySQL/MariaDB.
Lanjutan dari aplikasi Pertemuan 9 (login JWT, side menu dinamis parent-child, RBAC: hak akses per role).

## Menjalankan

1. **Database**: nyalakan MySQL (XAMPP), buka phpMyAdmin, pilih `uas_pfe_2024133011_jenny_chang`,
   tab **Import**, pilih `database/schema.sql`. Import ulang akan mengembalikan data ke kondisi awal.
2. **Backend**: `cd backend` lalu `dotnet run` (http://localhost:5000, Swagger di `/swagger`).
3. **Frontend**: `cd frontend`, `npm install`, `npm start` (http://localhost:4200).

## Alur data

    Pengguna klik / ketik di browser
      -> Angular (:4200) memanggil Angular Service
      -> HTTP + token JWT ke ASP.NET Core (:5000)
      -> server cek hak akses, lalu query ke MySQL lewat Entity Framework
      -> hasil dikirim balik sebagai JSON
      -> Angular memperbarui layar

## Alur pemakaian

### Login

1. Buka http://localhost:4200. Bila belum login, otomatis diarahkan ke `/login`.
2. Isi username dan password. Server memverifikasi password dengan BCrypt lalu membuat token JWT.
3. Beranda tampil, dan side menu terisi sesuai hak akses role.

### Transaksi baru (menu Transaksi Baru)

1. **Pelanggan**: cari lewat nama, telepon, atau kota. Bila belum ada, klik **Pelanggan baru**.
2. **Barang**: pakai cari cepat, atau pilih Kategori -> Sub Kategori -> Produk, lalu masuk ke keranjang.
3. **Pembayaran**: isi diskon (bila ada), pilih jenis dan metode bayar. Untuk tunai, isi uang dibayar.
4. Klik **Simpan**. Server menghitung ulang total dan PPN, lalu mengurangi stok. Bila stok tidak cukup, transaksi dibatalkan.
5. Invoice tampil dan bisa dicetak.

Transaksi lama bisa dilihat, diubah, atau dihapus di **Daftar Penjualan**. Menghapus transaksi mengembalikan stoknya.

### Kelola master data (menu Master Data)

- **Tambah**: klik Tambah, isi form, Simpan.
- **Ubah**: klik tombol ubah pada baris, ganti data, Simpan.
- **Hapus**: klik tombol hapus pada baris, lalu setujui konfirmasi.
- **Bulk delete**: centang beberapa baris (atau checkbox di judul untuk semua), klik **Hapus terpilih (n)**, lalu setujui.
- **Cari dan urutkan**: pakai pencarian di atas tabel, filter per kolom, atau klik judul kolom.

Tombol yang tampil mengikuti hak akses role.

### Fitur tambahan

- **Riwayat stok**: tombol ikon jam pada baris produk menampilkan setiap perubahan stoknya.
- **Profil Saya**: klik nama di pojok kanan atas untuk mengubah nama lengkap atau password.
- **Keluar**: dari menu yang sama, klik **Keluar**.

## Akun

| Username | Password  | Role | Hak akses |
|----------|-----------|------|-----------|
| admin    | admin123  | Administrator | semua menu, CRUD penuh |
| kasir    | kasir123  | Kasir | transaksi baru, ubah penjualan, lihat produk, kelola pelanggan (tanpa hapus) |
| viewer   | viewer123 | Pengamat | hanya membaca penjualan, laporan, produk, kategori, pelanggan |

Role keempat, **Gudang** (kelola produk, kategori, sub kategori), belum dipakai user mana pun.

## RBAC

User punya satu role; role punya hak Read/Create/Update/Delete per menu (`table_role_privilege`).
Menu "Hak Akses" sudah dihapus. Pengaturan ada di dua menu terpisah di grup **Pengaturan**:

- **Manajemen User** (`/users`): kelola user dan pilih role-nya. Form ubah user menampilkan hak akses role terpilih (hanya baca).
- **Manajemen Role** (`/roles`): tambah/ubah/hapus role beserta matriks hak aksesnya (`pages/master.config.ts`, `shared/role-matrix.ts`).

Pemegang hak baca Manajemen User boleh membaca daftar role dan matriksnya (untuk form user), tetapi mengubah role butuh hak di Manajemen Role.
API: `GET/PUT /api/roles/{id}/privileges`. Hak akses dicek di server pada setiap request (`backend/Security/Access.cs`).

## Ketentuan tugas dan letaknya

| Ketentuan | Letak |
|---|---|
| Master data CRUD lewat RESTful API | `backend/Controllers/CrudController.cs`, `MasterControllers.cs` |
| Komunikasi lewat Angular Services | `frontend/src/app/services/` |
| PPN 2,5% otomatis | `backend/Services/SaleService.cs` (`Calculate`), nilai di `appsettings.json` (`PpnRatePercent`) |
| Sorting, filtering, create/update/delete | `frontend/src/app/shared/data-table.ts`, `pages/master-page.ts` |
| Cascading dropdown | `pages/sales/sale-form.ts`, `pages/master.config.ts` (`dependsOn`) |
| Bulk selection dan bulk delete | `data-table.ts`, endpoint `POST /api/{resource}/bulk-delete` |
| AdminLTE | `frontend/angular.json`, `layout/shell.ts` |

## Rumus transaksi

    Subtotal = jumlah (harga x qty)
    Diskon   = Subtotal x diskon%
    DPP      = Subtotal - Diskon
    PPN      = DPP x 2,5%
    Total    = DPP + PPN

Browser hanya menampilkan pratinjau; server menghitung ulang dari harga di database.

## Cascading dropdown

- Provinsi -> Kota (form pelanggan dan modal Pelanggan baru di transaksi)
- Kategori -> Sub Kategori -> Produk (transaksi), Kategori -> Sub Kategori (form produk)
- Jenis pembayaran -> Metode (transaksi)

## Aturan data

- Stok berkurang saat transaksi dibuat dan kembali saat transaksi dihapus atau diubah.
- Data master yang masih dipakai tidak bisa dihapus. Pada bulk delete, bila satu data gagal maka tidak ada yang dihapus.
- Saat mengubah transaksi, barang lama tetap memakai harga lama.

## Database

    category 1-n sub_category 1-n product 1-n sale_item n-1 sale
    province 1-n city 1-n customer 1-n sale n-1 payment_method
    user 1-n sale;  role 1-n user;  role 1-n role_privilege n-1 menu
