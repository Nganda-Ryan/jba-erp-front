"use client";

import { toast } from "sonner";

import { authRefreshSessionAction } from "@/actions/authentication.actions";
import { isActionError, type ActionError } from "@/hooks/useDepartments";

export type DepartmentFieldErrors = {
  name?: string;
  code?: string;
  headUserId?: string;
  form?: string;
};

function readFieldMessage(details: unknown, field: string): string | null {
  if (details === null || typeof details !== "object" || Array.isArray(details)) {
    return null;
  }
  const fields = (details as { fields?: unknown }).fields;
  if (fields === null || typeof fields !== "object" || Array.isArray(fields)) {
    return null;
  }
  const value = (fields as Record<string, unknown>)[field];
  if (typeof value === "string" && value.trim()) return value.trim();
  if (!Array.isArray(value)) return null;
  for (const item of value) {
    if (typeof item === "string" && item.trim()) return item.trim();
    if (item !== null && typeof item === "object" && "message" in item) {
      const message = (item as { message?: unknown }).message;
      if (typeof message === "string" && message.trim()) return message.trim();
    }
  }
  return null;
}

export function departmentFieldErrors(error: ActionError): DepartmentFieldErrors {
  if (error.code === "RES_2002") {
    return { code: "Ce code existe déjà" };
  }
  if (error.code === "USER_1103") {
    return { headUserId: "Ce compte est désactivé" };
  }
  if (error.code === "VAL_1301") {
    const head = readFieldMessage(error.details, "headUserId");
    if (head) return { headUserId: head };
    const code = readFieldMessage(error.details, "code");
    if (code) return { code };
    const name = readFieldMessage(error.details, "name");
    if (name) return { name };
    const message = error.message.toLowerCase();
    if (message.includes("chef") || message.includes("head")) {
      return { headUserId: error.message };
    }
    return { form: error.message };
  }
  return { form: error.message };
}

export function isPermissionDenied(error: unknown): boolean {
  return (
    isActionError(error) && (error.code === "PERM_1201" || error.code === "403")
  );
}

export function isDepartmentMissing(error: unknown): boolean {
  return isActionError(error) && error.code === "RES_2001";
}

export function isDepartmentBlockedByPoles(error: unknown): boolean {
  return isActionError(error) && error.code === "RES_2003";
}

export const DEPARTMENT_MISSING_MESSAGE =
  "Direction introuvable ou supprimée";

export const DEPARTMENT_HAS_POLES_MESSAGE =
  "Cette direction contient encore des pôles : supprimez-les d'abord";

export function polesBlockHint(count: number): string {
  if (count <= 1) return "Supprimez ou déplacez d'abord son pôle";
  return `Supprimez ou déplacez d'abord ses ${count} pôles`;
}

export function normalizeDepartmentCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9_]/g, "").slice(0, 50);
}

export async function reloadRolesAfterDenied(refresh: () => void) {
  toast.error("Action non autorisée.");
  const result = await authRefreshSessionAction();
  if (!result.error) refresh();
}
