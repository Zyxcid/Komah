import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { COMMISSION_PER_ORDER } from "@/lib/fare";
import { getCurrentUser } from "@/lib/session";

// Direktori driver (admin) — seluruh driver beserta status online,
// verifikasi, rating, statistik, dan status blokir. Dipakai panel
// "Kelola Driver" untuk mengawasi dan menindak pelanggaran.
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Hanya admin." }, { status: 403 });

  const drivers = await db.user.findMany({
    where: { role: "DRIVER" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      nim: true,
      avatarUrl: true,
      vehiclePlate: true,
      vehicleType: true,
      verifyStatus: true,
      isOnline: true,
      rating: true,
      ratingCount: true,
      totalTrips: true,
      totalEarnings: true,
      banned: true,
      banReason: true,
      bannedAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Pesanan yang sedang diantar per driver (untuk peringatan saat blokir).
  const active = await db.order.findMany({
    where: { status: { in: ["DIKONFIRMASI", "BERJALAN"] }, driverId: { not: null } },
    select: { driverId: true },
  });
  const activeCount: Record<string, number> = {};
  for (const o of active) {
    if (o.driverId) activeCount[o.driverId] = (activeCount[o.driverId] || 0) + 1;
  }

  // ==== Setoran berjalan (buku kas manual) ====
  // Potongan Rp 1.000/pesanan selesai, dikurangi Deposit yang sudah
  // diterima admin. Ditampilkan di panel Kelola Driver supaya admin tahu
  // siapa yang belum menyetor minggu ini.
  const [completedAgg, deposits] = await Promise.all([
    db.order.groupBy({
      by: ["driverId"],
      where: { status: "SELESAI", driverId: { not: null } },
      _count: { _all: true },
    }),
    db.deposit.groupBy({
      by: ["driverId"],
      _sum: { amount: true },
    }),
  ]);
  const tripsByDriver: Record<string, number> = {};
  for (const g of completedAgg) {
    if (g.driverId) tripsByDriver[g.driverId] = g._count._all;
  }
  const paidByDriver: Record<string, number> = {};
  for (const g of deposits) paidByDriver[g.driverId] = g._sum.amount || 0;
  const setoranOf = (id: string) => {
    const outstanding = (tripsByDriver[id] || 0) * COMMISSION_PER_ORDER - (paidByDriver[id] || 0);
    return {
      setoranTrips: tripsByDriver[id] || 0,
      setoranOutstanding: Math.max(0, outstanding),
      setoranPaid: paidByDriver[id] || 0,
    };
  };

  return NextResponse.json({
    drivers: drivers.map((d) => ({
      ...d,
      activeOrders: activeCount[d.id] || 0,
      ...setoranOf(d.id),
    })),
  });
}
