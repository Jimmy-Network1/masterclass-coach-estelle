import { NextRequest, NextResponse } from "next/server";
import { AppError } from "@/domain/errors";
import { MasterclassService } from "@/services/masterclass.service";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug") || undefined;
    const data = await MasterclassService.getPublicLandingData(slug);
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.statusCode }
      );
    }
    console.error("[GET /api/public/masterclasses]", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
