"use client";

import { useState } from "react";
import { toast } from "sonner";

import { patchAccessReviewItemAction } from "@/actions/access-reviews.actions";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { roleLabel } from "@/lib/rbac/roles";
import type { AccessReviewItemDto } from "@/services/access/access-reviews.service";

type Props = {
  item: AccessReviewItemDto;
  onUpdated: () => void;
};

export function AccessReviewItemPanel({ item, onUpdated }: Props) {
  const [pending, setPending] = useState(false);
  const [revoked, setRevoked] = useState<Set<string>>(new Set());

  async function confirmAll() {
    setPending(true);
    const res = await patchAccessReviewItemAction(item.id, { status: "CONFIRMED" });
    setPending(false);
    if (res.error) {
      toast.error(getApiErrorMessage(res, "Validation impossible."));
      return;
    }
    toast.success("Accès confirmés.");
    onUpdated();
  }

  async function applyAdjustments() {
    const ids = [...revoked];
    if (ids.length === 0) {
      await confirmAll();
      return;
    }
    setPending(true);
    const res = await patchAccessReviewItemAction(item.id, {
      status: "ADJUSTED",
      revokedAssignmentIds: ids,
    });
    setPending(false);
    if (res.error) {
      toast.error(getApiErrorMessage(res, "Ajustement impossible."));
      return;
    }
    toast.success("Affectations retirées.");
    onUpdated();
  }

  function toggleRevoke(assignmentId: string) {
    setRevoked((prev) => {
      const next = new Set(prev);
      if (next.has(assignmentId)) next.delete(assignmentId);
      else next.add(assignmentId);
      return next;
    });
  }

  return (
    <article className="rounded-xl border border-border bg-card p-4">
      <header className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">{item.snapshot.fullName}</h3>
          <p className="text-xs text-muted-foreground">{item.snapshot.email}</p>
        </div>
        <span className="text-xs text-muted-foreground">{item.status}</span>
      </header>
      <ul className="space-y-2 text-sm">
        {item.snapshot.roleAssignments.map((role) => {
          const assignmentId = role.assignmentId;
          const marked = assignmentId ? revoked.has(assignmentId) : false;
          return (
            <li
              key={`${role.roleCode}-${role.scopeType}-${role.scopeId ?? "g"}`}
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <span>
                {roleLabel(role.roleCode)} · {role.scopeType}
                {role.isDelegate ? " (délégué)" : ""}
              </span>
              {assignmentId && item.status === "PENDING" ? (
                <Button
                  type="button"
                  size="sm"
                  variant={marked ? "destructive" : "outline"}
                  disabled={pending}
                  onClick={() => toggleRevoke(assignmentId)}
                >
                  {marked ? "Sera retiré" : "Retirer"}
                </Button>
              ) : null}
            </li>
          );
        })}
      </ul>
      {item.status === "PENDING" ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" size="sm" disabled={pending} onClick={() => void confirmAll()}>
            Tout conserver
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={pending}
            onClick={() => void applyAdjustments()}
          >
            Enregistrer la revue
          </Button>
        </div>
      ) : null}
    </article>
  );
}