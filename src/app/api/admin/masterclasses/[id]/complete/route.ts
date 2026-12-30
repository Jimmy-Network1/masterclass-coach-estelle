import { NextRequest, NextResponse } from "next/server";
import { completeMasterclassSchema } from "@/domain/validators/masterclass.schema";
import { AdminAuthService } from "@/services/adminAuth.service";
import { MasterclassService } from "@/services/masterclass.service";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await AdminAuthService.requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = completeMasterclassSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides" },
        { status: 400 }
      );
    }

    const updated = await MasterclassService.transitionToCompleted(id, parsed.data);
    return NextResponse.json({ masterclass: updated });
  } catch (err) {
    console.error("[POST /api/admin/masterclasses/[id]/complete]", err);
    return NextResponse.json(
      { error: "Impossible de clôturer la masterclass" },
      { status: 500 }
    );
  }
}
