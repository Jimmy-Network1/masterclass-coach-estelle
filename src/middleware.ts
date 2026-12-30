import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/config/constants";
import { verifyAdminJwt } from "@/infrastructure/security/jwt.helper";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    pathname === "/admin/login" ||
    pathname.startsWith("/api/admin/auth/login")
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const claims = token ? await verifyAdminJwt(token) : null;

  if (!claims) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json(
        { error: "Non authentifié", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/admin/login", req.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
