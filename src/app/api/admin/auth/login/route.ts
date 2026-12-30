import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/config/constants";
import { AppError } from "@/domain/errors";
import { adminLoginSchema } from "@/domain/validators/auth.schema";
import { AdminAuthService } from "@/services/adminAuth.service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Identifiants invalides" },
        { status: 400 }
      );
    }

    const { token, admin } = await AdminAuthService.authenticate(
      parsed.data.email,
      parsed.data.password
    );

    const res = NextResponse.json({ admin });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur de connexion" }, { status: 500 });
  }
}
