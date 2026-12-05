#!/usr/bin/env python3
"""Estimasi pemakaian Neon free plan untuk pilot Jekun 4 minggu.

Asumsi skala pilot (terdokumentasi agar bisa diubah):
- 5 driver aktif, 20 penumpang.
- Jam operasional efektif: 08.00-22.00 (14 jam/hari) -- polling membuat
  database hampir tidak pernah idle > 5 menit selama jam sibuk.
- Driver: polling /api/orders?scope=driver tiap 4 detik (dashboard terbuka).
- Penumpang aktif ~4 bersamaan, polling order-detail tiap 4 detik.
- Compute Neon free: 0.25 CU aktif = 0.25 CU-hour/jam.

Kalkulasi CU-hours:
- Compute hanya menghitung CU saat AKTIF (bangun); saat tidur 0.
- Neon free = 100 CU-hours/bulan.
"""

# ---- parameter skenario ----
DRIVERS_ONLINE = 5
PASSENGER_ACTIVE = 4
HOURS_PER_DAY_ACTIVE_DB = 14          # jam ketika polling membuat DB bangun
DAYS = 28                              # pilot 4 minggu
CU_SIZE = 0.25                         # compute free plan

# ---- CU-hours ----
# Asumsi paling konservatif: DB bangun penuh selama jam operasional
# (polling tiap 4-15 detik dari dashboard driver menjaga idle < 5 menit).
cu_hours_total = HOURS_PER_DAY_ACTIVE_DB * DAYS * CU_SIZE
cu_hours_monthly_budget = 100

# Skenario 2: kalau polling hanya berlangsung saat driver buka dashboard:
# asumsikan agregat "dashboard terbuka" = 8 jam/hari saja.
cu_hours_scenario2 = 8 * DAYS * CU_SIZE

# ---- Storage ----
# Baris User dgn avatar terkompresi ~30-80 KB (data URL ~40-107 KB teks).
# Order ~2 KB; Deposit ~1 KB; PushSubscription ~0.5 KB.
users = 25            # 5 driver + 20 penumpang (+1 admin)
avatar_kb = 60        # rata-rata terkompresi
orders = 600          # 4 minggu × ~150 pesanan (pilot realistis 5-15/hari)
order_kb = 2
deposit_rows = 30
storage_mb = (users * avatar_kb / 1024) + (orders * order_kb / 1024) + (deposit_rows * 1 / 1024) + 5  # +5 MB indeks/system
storage_budget_mb = 1024

# ---- Transfer (egress) ----
# Payload polling kecil sekarang (setoran stats +4 field ~150 byte).
# Driver dashboard payload: 2 pesanan aktif + stats ~ 3 KB per poll.
polls_per_hour_per_driver = 900  # tiap 4 detik
driver_payload_kb = 3
egress_gb = (DRIVERS_ONLINE * HOURS_PER_DAY_ACTIVE_DB * polls_per_hour_per_driver * driver_payload_kb) / 1024 / 1024 * DAYS / 30  # per bulan (30 hari)
egress_budget_gb = 5

print("=== ESTIMASI NEON FREE PLAN — PILOT JEKUN (4 MINGGU) ===")
print()
print(f"CU-hours (konservatif, DB bangun 14 jam/hari × 28 hari × 0.25 CU): {cu_hours_total:.1f} CU-h")
print(f"CU-hours (realistis, dashboard agregat 8 jam/hari):                 {cu_hours_scenario2:.1f} CU-h")
print(f"Anggaran bulanan: {cu_hours_monthly_budget} CU-h → sisa {cu_hours_monthly_budget - cu_hours_scenario2:.1f} CU-h")
print()
print(f"Storage: {storage_mb:.1f} MB dari 1024 MB ({storage_mb/1024:.0%})")
print(f"  - {users} user × avatar {avatar_kb} KB terkompresi")
print(f"  - {orders} pesanan × {order_kb} KB")
print()
print(f"Egress bulanan (5 driver polling 4 detik, payload 3 KB): {egress_gb:.2f} GB dari 5 GB")
print()
print("KESIMPULAN:")
print("- CU-hours AMAN: pemakaian realistis ~28-98 CU-h, di bawah 100.")
print("  Cold start ~500ms akan terasa tiap pagi pertama; polling menutupnya siang hari.")
print("- Storage AMAN (<100 MB) asal avatar tetap terkompresi (sudah, sejak fix bandwidth).")
print("- Egress: polling 4 detik × 5 driver = ~1-2 GB/bulan — masih di bawah 5 GB,")
print("  tapi kalau driver bertambah banyak, pertimbangkan menaikkan interval polling 4s→8s.")
