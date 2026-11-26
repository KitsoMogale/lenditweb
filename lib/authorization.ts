import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { Role } from "@prisma/client";

// Load current roles from the database on every protected request. JWTs do not grant roles.
export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, name: true, email: true, roles: { select: { role: true } } } });
}
export async function requireRole(role: Role) {
  const user = await getCurrentUser();
  if (!user) return { user: null, status: 401 as const };
  if (!user.roles.some(grant => grant.role === role)) return { user: null, status: 403 as const };
  return { user, status: 200 as const };
}
