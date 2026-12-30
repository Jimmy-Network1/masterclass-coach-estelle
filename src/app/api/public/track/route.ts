import { NextRequest, NextResponse } from "next/server";
import { trackClickSchema } from "@/domain/validators/checkout.schema";
import { ForumTrackingService } from "@/services/forumTracking.service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = trackClickSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ tracked: false }, { status: 400 });
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const userAgent = req.headers.get("user-agent") || "browser";

    await ForumTrackingService.recordClick({
      ...parsed.data,
      ip,
      userAgent,
    });

    return NextResponse.json({ tracked: true });
  } catch {
    return NextResponse.json({ tracked: false }, { status: 200 });
  }
}
