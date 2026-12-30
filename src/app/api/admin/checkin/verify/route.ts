import { NextRequest, NextResponse } from "next/server";
import { checkInVerifySchema } from "@/domain/validators/auth.schema";
import { AdminAuthService } from "@/services/adminAuth.service";
import { CheckInService } from "@/services/checkIn.service";

export async function POST(req: NextRequest) {
  try {
    const admin = await AdminAuthService.requireAdmin();
    const body = await req.json();
    const parsed = checkInVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Code requis" },
        { status: 400 }
      );
    }

    const outcome = await CheckInService.verifyAndCheckIn(
      parsed.data.code,
      parsed.data.masterclassId || undefined,
      admin.sub
    );
    return NextResponse.json(outcome);
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de la vérification du billet" },
      { status: 500 }
    );
  }
}
