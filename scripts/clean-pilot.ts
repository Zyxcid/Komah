// Bersihkan akun demo & data uji SEBELUM pilot (buku saku operasional).
//
//   npx tsx scripts/clean-pilot.ts
//
// - Hapus semua User (beserta Order, SavedAddress, PushSubscription, Report,
//   Deposit yang ikut cascade) → metrik pilot mulai dari nol.
// - Location & Setting DIPERTAHANKAN: lokasi kampus dan konfigurasi tarif
//   justru dipakai pilot.
// - Bisa dijalankan berulang: kalau data kosong, tidak terjadi apa-apa.
//
// Jalankan dengan DATABASE_URL produksi untuk membersihkan database online,
// atau biarkan default (file:../db/custom.db) untuk membersihkan salinan
// lokal dev.

import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const before = {
    users: await db.user.count(),
    orders: await db.order.count(),
    reports: await db.report.count(),
    deposits: await db.deposit.count(),
  };

  // FK-safe: Report → Order → SavedAddress → PushSubscription → Deposit → User.
  // (Skema sebenarnya sudah cascade untuk SavedAddress/PushSubscription/Deposit,
  // tapi hapus eksplisit tetap dilakukan agar aman di kedua varian skema.)
  await db.report.deleteMany();
  await db.order.deleteMany();
  await db.savedAddress.deleteMany();
  await db.pushSubscription.deleteMany();
  await db.deposit.deleteMany();
  await db.user.deleteMany();

  const kept = {
    locations: await db.location.count(),
    settings: await db.setting.count(),
  };

  console.log(`[clean-pilot] dihapus: ${before.users} user, ${before.orders} pesanan, ${before.reports} laporan, ${before.deposits} setoran.`);
  console.log(`[clean-pilot] dipertahankan: ${kept.locations} lokasi, ${kept.settings} pengaturan (tarif).`);
  console.log("[clean-pilot] selesai — siap untuk pilot. Buat akun admin baru: npx tsx scripts/create-admin.ts");
}

main()
  .catch((e) => {
    console.error("[clean-pilot] gagal:", e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
