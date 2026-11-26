import "server-only";

import { getServerSessionPayload } from "@/lib/session";
import { hasEveryRole, hasSomeRole } from "@/lib/rbac/roles";

export class RoleDeniedError extends Error {
  constructor(public readonly required: string) {
    super(`Rôle requis : ${required}`);
    this.name = "RoleDeniedError";
  }
}

async function serverRoles(): Promise<string[] | null> {
  const session = await getServerSessionPayload();
  return session?.roles ?? session?.user.roles ?? null;
}

export async function requireRole(role: string): Promise<void> {
  const roles = await serverRoles();
  if (!roles || !roles.includes(role)) {
    throw new RoleDeniedError(role);
  }
}

export async function requireEveryRole(keys: readonly string[]): Promise<void> {
  const roles = await serverRoles();
  if (!roles || !hasEveryRole(roles, keys)) {
    throw new RoleDeniedError(keys.join(" + "));
  }
}

export async function requireSomeRole(keys: readonly string[]): Promise<void> {
  const roles = await serverRoles();
  if (!roles || !hasSomeRole(roles, keys)) {
    throw new RoleDeniedError(keys.join(" | "));
  }
}

export async function hasServerSomeRole(
  keys: readonly string[],
): Promise<boolean> {
  const roles = await serverRoles();
  if (!roles) return false;
  return hasSomeRole(roles, keys);
}
