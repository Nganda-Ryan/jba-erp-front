"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAccessReviewItemUpdate } from "@/hooks/useAccessReviews";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { roleLabel } from "@/lib/rbac/roles";
import type { AccessReviewItemDto } from "@/services/access/access-reviews.service";

type Props = {
  item: AccessReviewItemDto;
  canWrite: boolean;
};

export function AccessReviewItemPanel({ item, canWrite }: Props) {
  const updateItem = useAccessReviewItemUpdate();
  const [revoked, setRevoked] = useState<Set<string>>(new Set());

  async function confirmAll() {
    const toastId = toast.loading(t("admin.access.review.saving"));
    const res = await updateItem.mutateAsync({
      id: item.id,
      body: { status: "CONFIRMED" },
    });
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("admin.access.review.confirmError")), {
        id: toastId,
      });
      return;
    }
    toast.success(t("admin.access.review.confirmed"), { id: toastId });
  }

  async function applyAdjustments() {
    const ids = [...revoked];
    if (ids.length === 0) {
      await confirmAll();
      return;
    }
    const toastId = toast.loading(t("admin.access.review.saving"));
    const res = await updateItem.mutateAsync({
      id: item.id,
      body: {
        status: "ADJUSTED",
        revokedAssignmentIds: ids,
      },
    });
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("admin.access.review.adjustError")), {
        id: toastId,
      });
      return;
    }
    toast.success(t("admin.access.review.adjusted"), { id: toastId });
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
              {canWrite && assignmentId && item.status === "PENDING" ? (
                <Button
                  type="button"
                  size="sm"
                  variant={marked ? "destructive" : "outline"}
                  disabled={updateItem.isPending}
                  onClick={() => toggleRevoke(assignmentId)}
                >
                  {marked
                    ? t("admin.access.review.revokePending")
                    : t("admin.access.review.revoke")}
                </Button>
              ) : null}
            </li>
          );
        })}
      </ul>
      {canWrite && item.status === "PENDING" ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            disabled={updateItem.isPending}
            onClick={() => void confirmAll()}
          >
            {t("admin.access.review.confirm")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={updateItem.isPending}
            onClick={() => void applyAdjustments()}
          >
            {t("admin.access.review.adjust")}
          </Button>
        </div>
      ) : null}
    </article>
  );
}
