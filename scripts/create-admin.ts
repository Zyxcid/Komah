// Buat akun admin sungguhan untuk pilot (buku saku operasional).
//
//   npx tsx scripts/create-admin.ts "Nama Admin" admin@email.id 081234567890 "SandiKuatDiSini"
//
// Sandi minimal 8 karakter — jangan pakai sandi demo (komah123) di pilot.
// Bisa dijalankan berulang: kalau email sudah ada, script menolak dan
// memberi tahu, tidak menimpa.

import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";

const db = new PrismaClient();

async function main() {
  const [name, email, phone, password] = process.argv.slice(2);
  if (!name || !email || !phone || !password) {
    console.error('Pemakaian: npx tsx scripts/create-admin.ts "Nama Admin" admin@email.id 081234567890 "SandiKuat"');
    process.exitCode = 1;
    return;
  }
  if (password.length < 8) {
    console.error("[create-admin] sandi minimal 8 karakter.");
    process.exitCode = 1;
    return;
  }

  const exists = await db.user.findUnique({ where: { email } });
  if (exists) {
    console.error(`[create-admin] email ${email} sudah terdaftar — tidak ditimpa.`);
    process.exitCode = 1;
    return;
  }

  const admin = await db.user.create({
    data: {
      name,
      email,
      phone,
      role: "ADMIN",
      passwordHash: hashPassword(password),
    },
  });
  console.log(`[create-admin] akun admin dibuat: ${admin.name} <${admin.email}> (id ${admin.id}).`);
  console.log("[create-admin] catat sandi ini di tempat aman — tidak disimpan polos di mana pun.");
}

main()
  .catch((e) => {
    console.error("[create-admin] gagal:", e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
