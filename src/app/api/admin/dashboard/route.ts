import { NextRequest, NextResponse } from "next/server";
import { AdminAuthService } from "@/services/adminAuth.service";
import { ForumTrackingService } from "@/services/forumTracking.service";

export async function GET(req: NextRequest) {
  try {
    await AdminAuthService.requireAdmin();
    const masterclassId =
      req.nextUrl.searchParams.get("masterclassId") || undefined;
    const stats = await ForumTrackingService.getAdminDashboardStats(masterclassId);
    return NextResponse.json(stats);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Non autorisé";
    return NextResponse.json({ error: msg }, { status: 401 });
  }
}
