import { ENV } from "@/config/env";
import { prisma } from "@/infrastructure/db/prismaClient";
import { computeHmacSha256 } from "@/infrastructure/security/hmac.helper";

export interface ForumAttributionRow {
  source: string;
  clicks: number;
  initiatedRegistrations: number;
  confirmedSales: number;
  revenue: number;
  conversionRate: number;
}

export class ForumTrackingService {
  static async recordClick(input: {
    masterclassId: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    refererUrl?: string;
    ip?: string;
    userAgent?: string;
  }) {
    const fingerprint = computeHmacSha256(
      `${input.ip || "anon"}:${input.userAgent || "ua"}`,
      ENV.QR_HMAC_SECRET
    ).slice(0, 16);

    await prisma.shareClickLog.create({
      data: {
        masterclassId: input.masterclassId,
        utmSource: (input.utmSource || "direct").toLowerCase(),
        utmMedium: input.utmMedium || null,
        utmCampaign: input.utmCampaign || null,
        refererUrl: input.refererUrl || null,
        visitorFingerprint: fingerprint,
      },
    });
  }

  static async getAdminDashboardStats(masterclassId?: string) {
    const whereMc = masterclassId ? { masterclassId } : {};

    const [
      masterclasses,
      registrations,
      clicks,
      waitlistCount,
      ticketPasses,
    ] = await Promise.all([
      prisma.masterclass.findMany({
        orderBy: { startDate: "desc" },
        include: { ticketTiers: true },
      }),
      prisma.registration.findMany({
        where: whereMc,
        include: {
          masterclass: { select: { id: true, title: true, currency: true } },
          ticketTier: { select: { name: true } },
          payments: { orderBy: { createdAt: "desc" }, take: 1 },
          ticketPasses: { select: { ticketNumber: true, status: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.shareClickLog.findMany({ where: whereMc }),
      prisma.waitlistEntry.count({ where: whereMc }),
      prisma.ticketPass.findMany({ where: whereMc }),
    ]);

    const confirmedRegs = registrations.filter((r) => r.status === "CONFIRMED");
    const awaitingVerificationRegs = registrations.filter(
      (r) =>
        r.status === "PENDING_PAYMENT" &&
        r.payments[0]?.status === "AWAITING_VERIFICATION"
    );

    const totalRevenue = confirmedRegs.reduce((acc, r) => acc + r.totalAmount, 0);
    const confirmedSeats = confirmedRegs.reduce((acc, r) => acc + r.quantity, 0);
    const checkedInCount = ticketPasses.filter((t) => t.status === "USED").length;

    const activeMc =
      masterclasses.find((m) =>
        masterclassId ? m.id === masterclassId : m.status === "PUBLISHED" || m.status === "SOLD_OUT"
      ) || masterclasses[0];

    const totalCapacity = activeMc ? activeMc.totalCapacity : 0;
    const fillRate =
      totalCapacity > 0
        ? Math.min(100, Math.round(((activeMc?.confirmedSeatsCount || 0) / totalCapacity) * 100))
        : 0;

    // Attribution par forum / source UTM
    const map = new Map<string, ForumAttributionRow>();
    const ensureRow = (srcRaw: string | null | undefined) => {
      const key = (srcRaw || "direct").toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          source: key,
          clicks: 0,
          initiatedRegistrations: 0,
          confirmedSales: 0,
          revenue: 0,
          conversionRate: 0,
        });
      }
      return map.get(key)!;
    };

    for (const c of clicks) {
      ensureRow(c.utmSource).clicks += 1;
    }

    for (const r of registrations) {
      const row = ensureRow(r.utmSource);
      row.initiatedRegistrations += 1;
      if (r.status === "CONFIRMED") {
        row.confirmedSales += 1;
        row.revenue += r.totalAmount;
      }
    }

    const forumAttribution = Array.from(map.values())
      .map((row) => ({
        ...row,
        conversionRate:
          row.clicks > 0
            ? Math.round((row.confirmedSales / row.clicks) * 100)
            : row.confirmedSales > 0
            ? 100
            : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue || b.clicks - a.clicks);

    return {
      totalRevenue,
      currency: activeMc?.currency || "XAF",
      confirmedSeats,
      totalCapacity,
      fillRate,
      checkedInCount,
      totalPassesIssued: ticketPasses.length,
      awaitingVerificationCount: awaitingVerificationRegs.length,
      waitlistCount,
      forumAttribution,
      recentRegistrations: registrations.slice(0, 50),
      masterclasses,
    };
  }
}
