import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME } from "@/config/constants";
import { AdminRole } from "@/domain/enums";
import { UnauthorizedError } from "@/domain/errors";
import { prisma } from "@/infrastructure/db/prismaClient";
import {
  AdminJwtClaims,
  signAdminJwt,
  verifyAdminJwt,
} from "@/infrastructure/security/jwt.helper";
import { verifyPassword } from "@/infrastructure/security/password.helper";

export class AdminAuthService {
  static async authenticate(email: string, passwordPlain: string) {
    const admin = await prisma.adminUser.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!admin) {
      throw new UnauthorizedError("Email ou mot de passe incorrect.");
    }

    const valid = await verifyPassword(passwordPlain, admin.passwordHash);
    if (!valid) {
      throw new UnauthorizedError("Email ou mot de passe incorrect.");
    }

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    const claims: AdminJwtClaims = {
      sub: admin.id,
      email: admin.email,
      fullName: admin.fullName,
      role: admin.role as AdminRole,
    };

    const token = await signAdminJwt(claims);
    return { token, admin: claims };
  }

  static async getSessionAdmin(): Promise<AdminJwtClaims | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyAdminJwt(token);
  }

  static async requireAdmin(): Promise<AdminJwtClaims> {
    const admin = await this.getSessionAdmin();
    if (!admin) {
      throw new UnauthorizedError("Session expirée. Veuillez vous reconnecter.");
    }
    return admin;
  }
}
