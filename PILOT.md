# Jekun — Panduan Uji Coba Pilot

Pilot: **Januari 2027, 4 minggu di lingkaran teman sendiri** (tanggal pasti
menyesuaikan jadwal kuliah). Bila hasilnya bagus: lanjut dipakai di lingkaran
fakultas UNP bulan Februari 2027, bersamaan presentasi tugas akhir.

Dokumen ini berisi checklist kesiapan, skenario uji, langkah onboarding
driver, monitoring, dan kriteria sukses. Pendamping: [README.md](README.md)
(fitur & menjalankan lokal) dan [DEPLOY.md](DEPLOY.md) (deploy, database
Neon, notifikasi, batas free plan).

## 1. Checklist kesiapan (per 3 Desember 2026)

| # | Item | Status |
|---|---|---|
| 1 | Kode final tergabung di branch utama GitHub — rate-limit login, error boundary, higiene push saat logout, penyempurnaan UI | ✅ Selesai |
| 2 | Deployment produksi aktif: Vercel + Neon (komah.vercel.app) | ✅ Selesai |
| 3 | Build produksi lolos tanpa error | ✅ Selesai |
| 4 | Dokumentasi deploy & README selaras dengan stack produksi (Neon-first) | ✅ Selesai (3 Des) |
| 5 | Akun demo dihapus + `clean-pilot.ts` / `create-admin.ts` siap | ✅ Selesai (3 Des) |
| 6 | Notifikasi sisi driver terverifikasi di perangkat nyata (2 perangkat) | ✅ Selesai |
| 7 | Notifikasi side penumpang terverifikasi di perangkat nyata | ⏳ Sebelum pilot |
| 8 | Gladi bersih skenario uji S1–S6 bersama tim | ⏳ Sebelum pilot |
| 9 | Panduan singkat dibagikan ke peserta | ⏳ Sebelum pilot |

## 2. Peserta & peran

- **Admin / pengawas**: Syahid (akun admin dibuat sendiri via
  `npx tsx scripts/create-admin.ts` — sandi kuat, jangan dibagikan) —
  memonitor verifikasi KTM, lokasi jemput/antar, dan gangguan selama pilot.
- **Driver pilot** (5 orang pertama): teman-teman yang mendaftar sendiri
  lewat halaman Daftar (alur pendaftaran + verifikasi KTM ikut teruji —
  lihat S1).
- **Penumpang**: mahasiswa & staf fakultas sasaran, memakai akun masing-masing.

Tidak ada akun demo — semua peserta memakai akun pribadi yang didaftarkan
sendiri. Sebelum hari pertama pilot, jalankan `npx tsx scripts/clean-pilot.ts`
untuk membuang sisa data uji.

## 3. Skenario uji

| Kode | Skenario | Kriteria lolos |
|---|---|---|
| S1 | Pendaftaran + verifikasi KTM: calon driver mendaftar, mengunggah KTM (otomatis dikompresi klien ≤ 512 KB saat online), admin menyetujui | Akun berstatus driver; notifikasi "Verifikasi disetujui" diterima pendaftar |
| S2 | Pesanan ojek lengkap: penumpang memesan, driver online menerima, penumpang menutup aplikasi | Notifikasi "Pesanan baru" tiba di driver walau aplikasinya tertutup; penumpang menerima "Driver ditemukan", "Perjalanan dimulai", "Perjalanan selesai" |
| S3 | Pesanan delivery barang: rute 2 tahap + detail barang | Alur dan tarif barang benar; status berakhir SELESAI dan masuk riwayat |
| S4 | Pembatalan pesanan sebelum driver ditemukan | Pesanan batal rapi; notifikasi "Pesanan dibatalkan" diterima pihak terkait; driver/pesanan kembali ke kondisi semula |
| S5 | Notifikasi lintas perangkat: HP driver + HP penumpang yang berbeda | Kedua sisi menerima notifikasi sesuai tahap; mengeklik notifikasi membuka halaman yang tepat |
| S6 | Keamanan dasar: 5 kali input sandi salah | Akun terkunci 15 menit dengan pesan yang jelas (proteksi brute-force) |

## 4. Onboarding driver (± 5 menit)

1. Buka komah.vercel.app → login → pilih mode **Driver**.
2. Nyalakan toggle **Notifikasi pesanan** → ketuk **Izinkan** saat browser bertanya.
3. iPhone (iOS 16.4+): Bagikan → **Tambah ke Layar Utama**, lalu selalu buka
   Jekun dari ikon tersebut.
4. Uji cepat: minta seorang penumpang membuat pesanan — pastikan bunyi dan
   notifikasi masuk.

## 5. Monitoring selama pilot

- Harian: cek daftar pesanan (admin), log Vercel bila muncul error 5xx, dan
  grup WhatsApp peserta.
- Gangguan berat: koordinasi order manual lewat grup WA sementara perbaikan
  dikerjakan.
- Setiap keluhan pengguna dicatat (tangkapan layar bila memungkinkan) untuk
  evaluasi.

## 6. Kriteria sukses pilot

- Seluruh skenario S1–S6 lolos saat gladi bersih sebelum hari pertama.
- Tidak ada bug kritis yang menghentikan pesanan di hari pertama.
- Notifikasi tiba di kedua sisi pada ≥ 95% pesanan.
- CU-hours Neon masih tersisa di akhir bulan (cek dashboard Neon;
  hitungan awal: pemakaian 56–98 dari 100 — lihat DEPLOY.md).
- Evaluasi hasil & keputusan lanjut/tunda ke lingkaran fakultas: akhir
  minggu ke-4 pilot.

## 7. Catatan teknis ringan

- Data uji lokal bisa direset kapan pun: `npm run db:reset` (jangan dipakai
  di database produksi Neon selama pilot berjalan).
- Jangan bagikan sandi admin/peserta secara publik — proteksi brute-force
  mengunci akun 15 menit setelah 5 kali gagal.
- Foto KTM di produksi otomatis dikompresi klien (maks 512 KB, disematkan
  sebagai data URL); foto terlalu besar ditolak dengan pesan jelas.
- Dashboard driver jangan dibiarkan terbuka semalaman — polling 4 detik
  menjaga database Neon bangun dan memakan kuota CU-hours (lihat DEPLOY.md).
