import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

// Seed PILOT Jekun — hanya lokasi kampus.
// (Sebelumnya seed menanam akun demo admin/driver/penumpang + riwayat
// pesanan; itu digugurkan karena pilot memakai pengguna sungguhan.
// Buat akun admin lewat: npx tsx scripts/create-admin.ts — jangan
// pakai sandi demo di pilot.)
async function main() {
  console.log("Menghapus data lama...");
  await db.report.deleteMany();
  await db.order.deleteMany();
  await db.savedAddress.deleteMany();
  await db.pushSubscription.deleteMany();
  await db.deposit.deleteMany();
  await db.user.deleteMany();
  await db.location.deleteMany();

  console.log("Menanam lokasi UNP...");
  // Koordinat approx di sekitar kampus UNP Air Tawar, Padang.
  const locationsData = [
    // Dalam kampus
    { name: "Gerbang Utama UNP", category: "KAMPUS", isPopular: true, lat: -0.9042, lng: 100.3462 },
    { name: "Rektorat UNP", category: "KAMPUS", isPopular: false, lat: -0.9022, lng: 100.3495 },
    { name: "Fakultas Teknik (FT)", category: "KAMPUS", isPopular: true, lat: -0.8989, lng: 100.3521 },
    { name: "Fakultas Ekonomi (FE)", category: "KAMPUS", isPopular: true, lat: -0.9011, lng: 100.3512 },
    { name: "FMIPA", category: "KAMPUS", isPopular: false, lat: -0.9002, lng: 100.3502 },
    { name: "FIP", category: "KAMPUS", isPopular: false, lat: -0.8993, lng: 100.3487 },
    { name: "FIS (Ilmu Sosial)", category: "KAMPUS", isPopular: false, lat: -0.9028, lng: 100.3503 },
    { name: "FIK (Ilmu Keolahragaan)", category: "KAMPUS", isPopular: false, lat: -0.9038, lng: 100.3518 },
    { name: "GOR UNP", category: "KAMPUS", isPopular: false, lat: -0.8981, lng: 100.3535 },
    { name: "Masjid UNP", category: "KAMPUS", isPopular: false, lat: -0.9015, lng: 100.3498 },
    { name: "Perpustakaan Pusat", category: "KAMPUS", isPopular: false, lat: -0.9008, lng: 100.3505 },
    { name: "Kantin Pusat UNP", category: "KAMPUS", isPopular: false, lat: -0.8998, lng: 100.3515 },
    // Kos & tempat tinggal mahasiswa
    { name: "Jl. Parkit (Area Kos)", category: "KOS", isPopular: true, lat: -0.8963, lng: 100.3541 },
    { name: "Jl. Beringin (Area Kos)", category: "KOS", isPopular: false, lat: -0.9055, lng: 100.3522 },
    { name: "Sungai Sapih", category: "KOS", isPopular: false, lat: -0.9090, lng: 100.3561 },
    { name: "Kurao", category: "KOS", isPopular: true, lat: -0.8912, lng: 100.3533 },
    { name: "Simpang Haru", category: "KOS", isPopular: false, lat: -0.9142, lng: 100.3623 },
    { name: "Balai Gadang", category: "KOS", isPopular: false, lat: -0.8859, lng: 100.3365 },
    // Titik publik sekitar kampus
    { name: "Pasar Ambacang", category: "PUBLIK", isPopular: false, lat: -0.9185, lng: 100.3544 },
    { name: "Pertokoan Jl. Prof. Hamka", category: "PUBLIK", isPopular: false, lat: -0.9031, lng: 100.3438 },
  ];
  for (const l of locationsData) {
    await db.location.create({ data: l });
  }

  console.log(`Seed selesai: ${locationsData.length} lokasi ditanam, tanpa akun demo.`);
  console.log("Buat akun admin: npx tsx scripts/create-admin.ts \"Nama\" admin@email.id 0812... \"SandiKuat\"");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
