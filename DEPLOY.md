# Jekun — Panduan Menjalankan, Notifikasi, dan Deploy

Aplikasi mendukung **dua mode database** yang dipilih otomatis dari isi
`DATABASE_URL` di `.env` (lihat `scripts/select-schema.mjs`):

| Mode | `DATABASE_URL` | Kapan dipakai |
|---|---|---|
| SQLite offline (default) | `file:../db/custom.db` | Development & coba-coba fitur, tanpa internet |
| PostgreSQL (Neon) | `postgresql://...neon...` | Deploy online di Vercel (dipakai sekarang) |

> **Catatan database online:** koneksi produksi saat ini memakai **Neon**
> (tandanya `neondb_owner` di connection string). Supabase juga didukung
> penuh (skema & langkah sama); ganti saja connection string-nya.

## Menjalankan lokal (3 langkah, offline)

```bash
cd komah
npm install
npm run dev
```

Buka http://localhost:3000. Database SQLite (`db/custom.db`) sudah termasuk
berisi lokasi kampus UNP, dan `.env` (kunci database + VAPID untuk pengujian
lokal) juga disertakan sehingga semuanya langsung jalan tanpa setup apa pun.
Di repositori GitHub `.env` sengaja tidak ada (sudah di-`.gitignore`) —
salin dari `.env.example` bila mengambil kode langsung dari repo.

Akun demo sudah dihapus (aman buat pilot). Buat akun admin sendiri:

```bash
npx tsx scripts/create-admin.ts "Nama Admin" admin@email.id 0812345678 "SandiKuat8+"
```

Perintah database (ikut mode yang aktif di `.env`):

```bash
npm run db:push    # buat/perbarui tabel sesuai schema
npm run db:seed    # tanam ulang lokasi kampus (tanpa akun demo)
npm run db:reset   # hapus semua data lalu seed ulang
```

## Menguji notifikasi driver

Notifikasi pesanan baru punya dua lapis:

1. **Bunyi + getar** saat dashboard driver terbuka (deteksi lewat polling 4 detik).
2. **Web Push** (notifikasi sistem/layar) yang tetap masuk walau tab Jekun ditutup.

Langkah uji di satu komputer (daftarkan dua akun uji dulu lewat halaman Daftar):

1. Buka http://localhost:3000 di Chrome biasa, masuk sebagai akun driver-mu, buka mode driver.
2. Nyalakan toggle **Notifikasi pesanan** → klik **Izinkan** saat browser meminta izin.
3. Buka jendela **incognito** (atau browser lain), masuk sebagai akun penumpang-mu, lalu buat pesanan.
4. Di jendela driver: terdengar bunyi "ding-dong" dan pesanan langsung muncul.
5. **Uji tab tertutup:** tutup tab Jekun di jendela driver (browser tetap berjalan), lalu buat pesanan lagi dari incognito. Notifikasi sistem akan muncul; klik notifikasi akan membuka dashboard driver.
6. Skrip uji cepat tanpa membuat pesanan: `node scripts/push-test.mjs`

Catatan platform:

- **Android Chrome:** notifikasi masuk seperti aplikasi biasa, bahkan setelah browser ditutup penuh.
- **iPhone (iOS 16.4+):** notifikasi hanya berfungsi setelah Jekun dipasang ke layar utama (Bagikan → Tambah ke Layar Utama), lalu dibuka dari ikon tersebut.
- **Mode incognito** biasanya tidak bisa menerima push; pakai jendela biasa untuk peran driver.

## Kunci VAPID

Web Push membutuhkan sepasang kunci VAPID yang sudah diisi di `.env`:

```
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:admin@jekun.id
```

Ingin memakai kunci sendiri? Generate pasangan baru lalu salin ke `.env`:

```bash
npx web-push generate-vapid-keys
```

Ganti kunci akan membuat langganan lama tidak valid; cukup matikan lalu
nyalakan lagi toggle notifikasi di dashboard driver.

## Berpindah ke database online: Neon (dipakai sekarang) atau Supabase

### Neon — yang dipakai produksi saat ini

1. Buat project gratis di https://neon.com (login pakai akun GitHub).
   Region terdekat: Singapore (ap-southeast-1).
2. Salin connection string dari Dashboard → Project → Connection string.
   Tandanya: user `neondb_owner`. Untuk serverless (Vercel) pakai
   **pooled connection** (host `-pooler`):
   ```
   postgresql://neondb_owner:[password]@ep-[id]-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
   (Koneksi non-pooler `ep-[id]...` juga bisa, tapi terbatas ~100 koneksi —
   untuk Vercel selalu pakai yang `-pooler`.)
3. Tempel ke `.env` sebagai `DATABASE_URL` (menggantikan baris `file:...`).
4. Buat tabel + tanam lokasi:
   ```bash
   npm run db:push
   npm run db:seed
   ```
5. Buat akun admin: `npx tsx scripts/create-admin.ts "Nama" email sandi-8+`.

**Batas Neon Free (penting untuk pilot):**

| Sumber daya | Jatah bulanan | Estimasi pilot Jekun* | Status |
|---|---|---|---|
| CU-hours compute | 100 / bulan | 56–98 | Aman, tapi jangan biarkan dashboard driver terbuka semalaman |
| Storage | 1 GB / project | ~8 MB | Sangat aman |
| Network transfer (egress) | 5 GB / bulan | ~0,2 GB | Aman |
| Idle → suspend | 5 menit (wajib) | cold start ±0,5 detik tiap pagi pertama | Wajar |

\* Asumsi: 5 driver online, polling 4 detik, 14 jam/hari aktif. Hitungan lengkap:
`scripts/neon_pilot_estimate.py`. Kalau CU-hours habis, compute tidur sampai
awal bulan berikutnya (data AMAN, tidak dihapus) — layanan seperti "mati".
Pencegahan: matikan dashboard driver saat tidak dipakai, atau naik ke Launch ($5/bln).

### Supabase — alternatif (langkah sama)

1. Buat project gratis di https://supabase.com (bisa login pakai akun GitHub),
   pilih region terdekat (mis. Singapore).
2. Salin connection string dari Dashboard → Project Settings → Database →
   Connection string. Untuk aplikasi serverless seperti Vercel, pakai
   **connection pooler** (mode Session, port 5432):
   ```
   postgresql://postgres.[project-ref]:[password]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
   ```
   (Koneksi langsung juga bisa: ganti host menjadi `db.[project-ref].supabase.co`.)
3. Tempel ke `.env` sebagai `DATABASE_URL` (menggantikan baris `file:...`).
4. Buat semua tabel + tanam lokasi:
   ```bash
   npm run db:push
   npm run db:seed
   ```
   Perintah ini otomatis tahu sedang menunjuk PostgreSQL (bukan SQLite).

## Deploy ke Vercel

1. Push kode ke GitHub, lalu impor / redeploy project di Vercel.
2. Tambahkan environment variable di Settings → Environment Variables:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | connection string Neon `-pooler` (atau Supabase pooler) |
   | `VAPID_PUBLIC_KEY` | kunci publik VAPID (generate: `npx web-push generate-vapid-keys`) |
   | `VAPID_PRIVATE_KEY` | kunci privat VAPID |
   | `VAPID_SUBJECT` | `mailto:admin@jekun.id` |
   | `AUTH_SECRET` | string acak panjang (lihat bawah) |

   (Tidak ada lagi `FONNTE_TOKEN` — notifikasi kini memakai Web Push gratis via VAPID.)

3. Generate `AUTH_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
4. Deploy ulang. Selesai — buka domain Vercel dan masuk dengan akun admin-mu.

Verifikasi cepat setelah deploy:

- Login sebagai admin → data verifikasi driver tampil = koneksi database online hidup.
- Buat pesanan dari HP kedua → notifikasi muncul di perangkat driver = Web Push produksi jalan.

### PENTING: database online sudah lama + ada fitur baru? Jalankan `db:push` lagi

Tabel hanya dibuat saat kamu menjalankan `npm run db:push`. Kalau kamu menambah
fitur baru (contoh: notifikasi Web Push menambah tabel `PushSubscription`),
database online lama **belum punya tabelnya** — akibatnya toggle notifikasi gagal
dengan error 500 `Terjadi kesalahan server.` di `/api/push/subscribe`.

Perbaikannya (aman, data lama tidak tersentuh — Prisma hanya menambah tabel
yang kurang):

```bash
# di folder proyek, TANPA mengubah .env (env var menimpa sementara):
# Linux / macOS:
DATABASE_URL="postgresql://...supabase.../postgres" npm run db:push

# Windows PowerShell:
$env:DATABASE_URL="postgresql://...supabase.../postgres"; npm run db:push
```

Atau: ganti `DATABASE_URL` di `.env` ke connection string online → `npm run db:push`
→ kembalikan ke `file:../db/custom.db`. Setelah itu toggle notifikasi di
komah.vercel.app langsung berfungsi tanpa deploy ulang.

## Troubleshooting deploy

| Gejala | Penyebab | Solusi |
|---|---|---|
| Toggle notifikasi → 500 `Terjadi kesalahan server.` | Tabel `PushSubscription` belum ada di database online | `DATABASE_URL=...neon... npm run db:push` (lihat di atas) |
| `npm warn install-scripts ...` di build log Vercel | Fitur keamanan baru npm yang memberi tahu paket mana yang punya install script — **hanya peringatan, bukan error**; build tetap sukses | Tidak perlu apa-apa |
| `Security Error: Content at ... may not load or link to file:///.` di console Firefox | Data usang (avatar/KTM) yang menyimpan path lokal `file:///`, atau extension browser | Kode kini menyaring otomatis: URL non-http(s)/data ditampilkan sebagai fallback, bukan error. Kalau masih muncul, coba Private Window / matikan extension |
| Panel admin (Driver/Laporan) → 500 `Unknown field 'banned'` / `Cannot read properties of undefined (reading 'findMany')` | Prisma Client di build Vercel usang (node_modules dipulihkan dari cache, generate dilewati) | Sudah fixed: `build` kini selalu menjalankan `prisma generate` sebelum `next build`. Bila masih terjadi di deployment lama: Redeploy dengan **Clear Build Cache** |
| Upload KTM/avatar gagal di Vercel | Filesystem Vercel read-only | Sudah otomatis: foto ≤ 1 MB disematkan sebagai data URL di database; lebih dari itu kecilkan dulu fotonya |
| Login menolak dengan pesan "terkunci sementara" | Proteksi brute-force: 5x sandi salah → akun terkunci 15 menit (per akun) | Tunggu 15 menit, atau restart server di dev lokal; jangan bagikan sandi secara publik |


## Catatan penting

1. **Jangan commit `.env`** ke GitHub — sudah di `.gitignore`. Simpan connection
   string dan kunci VAPID hanya di Vercel Environment Variables dan `.env` lokal.
2. **Upload file (foto KTM, avatar) di Vercel**: filesystem serverless read-only,
   jadi foto otomatis disematkan sebagai data URL di database (maks 512 KB per foto
   saat online — klien mengompresi otomatis; di dev lokal tetap disimpan sebagai
   berkas di `public/uploads`, maks 5 MB). Solusi lebih rapi untuk nanti:
   Vercel Blob (250 MB gratis).
3. **Reset data lokasi kampus** kapan pun: `npm run db:reset` (mode aktif mana pun).
4. Semua kode berjalan sama di SQLite dan PostgreSQL — perpindahan hanya
   mengganti `DATABASE_URL`, tidak perlu mengubah kode.

## Catatan kepatuhan: batas biaya platform ojol (Perpres 27/2026)

Konteks regulasi (per Desember 2026):

- **Perpres 27/2026** tentang ekosistem transportasi berbasis platform digital
  (ditandatangani 1 Mei 2026, diundangkan 4 Mei 2026) mengatur, antara lain,
  **Pasal 12: biaya layanan aplikasi maksimal 8%** dari biaya jasa layanan
  transportasi — mencakup layanan orang DAN pengantaran barang/makanan.
  Efektif diterapkan platform besar (Gojek, Grab) untuk penumpang roda dua
  sejak **1 Juli 2026**; potongan sebelumnya ~20%.
- Perpres ini menargetkan "perusahaan aplikasi" — berita dan siaran pers
  menyoroti platform besar; tidak ada pengecualian eksplisit untuk platform
  kecil/kampus yang bisa kami konfirmasi. Artinya: asumsi aman adalah
  **mengikuti batas 8% juga**, apalagi jika Jekun dipublikasikan.

Kondisi Jekun sekarang:

- Potongan Jekun **Rp 1.000/pesanan** (flat), bukan persentase.
  Sebagai persentase dari tarif: Rp 6.000 → 16,7%, Rp 12.000 → 8,3%,
  Rp 15.000 → 6,7%, Rp 20.000 → 5% — artinya untuk pesanan kecil
  (tarif minimum Rp 6.000–12.000) potongan flat ini **melampaui 8%**,
  untuk pesanan Rp 15.000 ke atas masih di dalam batas.
- Pembayaran tunai langsung penumpang→driver; Rp 1.000 masuk ke driver
  lalu disetor mingguan (fitur Setoran). Skema ini bukan "potongan
  pembayaran" otomatis seperti platform besar — lebih dekat ke iuran
  operasional komunitas.

Rekomendasi (kalau Jekun melebar melebihi lingkaran teman):

1. Untuk pilot 4 minggu di lingkaran teman sendiri: cukup catat ini di
   dokumentasi; belum ada kewajiban registrasi aplikator yang bisa kami
   verifikasi untuk skala sekecil itu.
2. Kalau dipublikasikan luas / berbisnis: konsultasikan status hukumnya
   (perusahaan aplikasi atau bukan) dan pertimbangkan mengubah potongan
   menjadi maksimal 8% dari tarif per pesanan, atau Rp 1.000 *dengan*
  pemantauan agar tidak melewati 8% pada pesanan kecil.
3. Perpres juga mensyaratkan jaminan sosial minimal (kesehatan, kecelakaan
   kerja, kematian) untuk pengemudi platform — untuk pilot kampus dengan
   driver mahasiswa, poin ini perlu dibahas dengan fakultas bila lanjut.
