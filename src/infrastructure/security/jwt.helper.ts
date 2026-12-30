import { SignJWT, jwtVerify } from "jose";
import { AdminRole } from "@/domain/enums";

export interface AdminJwtClaims {
  sub: string;
  email: string;
  fullName: string;
  role: AdminRole;
}

function getJwtSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET || "masterclass_hub_super_secret_jwt_key_2026_secure";
  return new TextEncoder().encode(secret);
}

export async function signAdminJwt(claims: AdminJwtClaims): Promise<string> {
  return new SignJWT({
    email: claims.email,
    fullName: claims.fullName,
    role: claims.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getJwtSecretKey());
}

export async function verifyAdminJwt(token: string): Promise<AdminJwtClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (!payload.sub || !payload.email) {
      return null;
    }
    return {
      sub: payload.sub,
      email: String(payload.email),
      fullName: String(payload.fullName || "Admin"),
      role: (payload.role as AdminRole) || "SUPER_ADMIN",
    };
  } catch {
    return null;
  }
}
