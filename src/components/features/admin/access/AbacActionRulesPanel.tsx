"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { DrawerPolicyForm } from "@/components/features/admin/access/DrawerPolicyForm";
import { DrawerPolicyHistory } from "@/components/features/admin/access/DrawerPolicyHistory";
import { PolicyRuleCard } from "@/components/features/admin/access/PolicyRuleCard";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useCan } from "@/hooks/useCan";
import {
  useAuthzActions,
  useAuthzPolicies,
  useAuthzPolicyPromote,
  useAuthzPolicyToggle,
  useAuthzVocabulary,
} from "@/hooks/useAuthzPolicies";
import { t } from "@/i18n/t";
import { ABAC_ACTIONS_LIST_HREF } from "@/lib/abac/abac-routes";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import type { AuthzVocabularyDto, PolicyDto } from "@/types/dto/authz/authz-policies.dto";

export function AbacActionRulesPanel({
  actionCode,
  onHeaderActions,
}: {
  actionCode: string;
  onHeaderActions?: (actions: ReactNode) => void;
}) {
  const canManage = useCan(CATALOG_PERMISSION.policyManage);
  const actionsQuery = useAuthzActions();
  const actions = actionsQuery.data?.error ? [] : actionsQuery.data?.data ?? [];
  const selectedAction = actions.find((item) => item.code === actionCode) ?? null;

  const policiesQuery = useAuthzPolicies(actionCode);
  const vocabularyQuery = useAuthzVocabulary(actionCode);
  const policies = policiesQuery.data?.error ? [] : policiesQuery.data?.data ?? [];
  const vocabulary = vocabularyQuery.data?.error ? null : vocabularyQuery.data?.data ?? null;
  const togglePolicy = useAuthzPolicyToggle();
  const promotePolicy = useAuthzPolicyPromote();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PolicyDto | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [toggleTarget, setToggleTarget] = useState<PolicyDto | null>(null);
  const [promoteTarget, setPromoteTarget] = useState<PolicyDto | null>(null);

  const denyRules = policies.filter((policy) => policy.effect === "DENY");
  const allowRules = policies.filter((policy) => policy.effect === "ALLOW");
  const historyPolicy = policies.find((policy) => policy.id === historyId) ?? null;
  const policiesLoadError = policiesQuery.data?.error
    ? getApiErrorMessage(policiesQuery.data, t("admin.access.abac.loadError"))
    : policiesQuery.isError
      ? t("admin.access.abac.loadError")
      : null;

  async function confirmToggle() {
    if (!toggleTarget) return;
    const res = await togglePolicy.mutateAsync({
      id: toggleTarget.id,
      body: { isActive: !toggleTarget.isActive, updatedAt: toggleTarget.updatedAt },
    });
    if (res.error) {
      toast.error(
        res.code === ErrorCode.RESOURCE_LOCKED
          ? t("admin.access.form.conflict")
          : getApiErrorMessage(res, t("admin.access.form.saveError")),
      );
      return;
    }
    toast.success(
      toggleTarget.isActive
        ? t("admin.access.toggle.doneOff")
        : t("admin.access.toggle.doneOn"),
    );
    setToggleTarget(null);
  }

  const openCreateForm = useCallback(() => {
    setEditing(null);
    setFormOpen(true);
  }, []);

  useEffect(() => {
    if (!onHeaderActions) return;
    if (!selectedAction || !canManage) {
      onHeaderActions(null);
      return;
    }
    onHeaderActions(
      <Button type="button" size="sm" onClick={openCreateForm}>
        <Plus size={14} aria-hidden />
        {t("admin.access.abac.addRule")}
      </Button>,
    );
    return () => onHeaderActions(null);
  }, [canManage, onHeaderActions, openCreateForm, selectedAction]);

  async function confirmPromote() {
    if (!promoteTarget) return;
    const res = await promotePolicy.mutateAsync({
      id: promoteTarget.id,
      body: { mode: "ENFORCE", updatedAt: promoteTarget.updatedAt },
    });
    if (res.error) {
      toast.error(
        res.code === ErrorCode.RESOURCE_LOCKED
          ? t("admin.access.form.conflict")
          : getApiErrorMessage(res, t("admin.access.form.saveError")),
      );
      return;
    }
    toast.success(t("admin.access.promote.done"));
    setPromoteTarget(null);
  }

  if (actionsQuery.isPending) {
    return (
      <div role="status" aria-label={t("layout.loading")}>
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!selectedAction) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">{t("admin.access.abac.unknownAction")}</p>
        <Button variant="outline" size="sm" className="w-fit" asChild>
          <Link href={ABAC_ACTIONS_LIST_HREF}>{t("admin.access.abac.backToActions")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <section className="flex min-w-0 flex-col gap-4">
      {!canManage ? (
        <p className="text-xs text-muted-foreground">{t("admin.access.abac.forbidden")}</p>
      ) : null}

      {/* {actionCode === "grace:apply" ? (
        <p className="rounded-md bg-muted/40 p-3 text-sm text-muted-foreground">
          {t("admin.access.abac.graceDescription")}
        </p>
      ) : null} */}

      {policiesQuery.isPending ? (
        <div role="status" aria-label={t("layout.loading")}>
          <Skeleton className="h-40 w-full" />
        </div>
      ) : policiesLoadError ? (
        <p className="text-sm text-destructive" role="alert">{policiesLoadError}</p>
      ) : policies.length === 0 ? (
        <div className="rounded-md border border-dashed border-border p-4">
          <p className="text-sm">{t("admin.access.abac.emptyAction")}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("admin.access.abac.emptyActionHint")}
          </p>
          {canManage ? (
            <Button type="button" size="sm" className="mt-3" onClick={openCreateForm}>
              <Plus size={14} aria-hidden />
              {t("admin.access.abac.addRule")}
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {denyRules.length > 0 ? (
            <RuleGroup
              title={t("admin.access.abac.groupDeny")}
              policies={denyRules}
              vocabulary={vocabulary}
              canManage={canManage}
              onEdit={(policy) => {
                setEditing(policy);
                setFormOpen(true);
              }}
              onHistory={(policy) => setHistoryId(policy.id)}
              onToggle={setToggleTarget}
              onPromote={setPromoteTarget}
            />
          ) : null}
          {allowRules.length > 0 ? (
            <RuleGroup
              title={t("admin.access.abac.groupAllow")}
              policies={allowRules}
              vocabulary={vocabulary}
              canManage={canManage}
              onEdit={(policy) => {
                setEditing(policy);
                setFormOpen(true);
              }}
              onHistory={(policy) => setHistoryId(policy.id)}
              onToggle={setToggleTarget}
              onPromote={setPromoteTarget}
            />
          ) : null}
        </div>
      )}

      {formOpen ? (
        <DrawerPolicyForm
          key={editing?.id ?? "create"}
          open={formOpen}
          action={selectedAction}
          policy={editing}
          isFirstAllow={selectedAction.allowCount === 0}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditing(null);
          }}
        />
      ) : null}

      <DrawerPolicyHistory
        open={historyId != null}
        policyId={historyId}
        policyName={historyPolicy?.name ?? ""}
        onOpenChange={(open) => {
          if (!open) setHistoryId(null);
        }}
      />

      <ConfirmDialog
        open={toggleTarget != null}
        onOpenChange={(open) => {
          if (!open) setToggleTarget(null);
        }}
        title={
          toggleTarget?.isActive
            ? t("admin.access.toggle.deactivateTitle")
            : t("admin.access.toggle.activateTitle")
        }
        description={
          toggleTarget?.isActive
            ? t("admin.access.toggle.deactivateDescription")
            : t("admin.access.toggle.activateDescription")
        }
        confirmLabel={t("admin.access.toggle.confirm")}
        confirmVariant={toggleTarget?.isActive ? "destructive" : "default"}
        pending={togglePolicy.isPending}
        onConfirm={() => void confirmToggle()}
      />

      <ConfirmDialog
        open={promoteTarget != null}
        onOpenChange={(open) => {
          if (!open) setPromoteTarget(null);
        }}
        title={t("admin.access.promote.title")}
        description={t("admin.access.promote.description")}
        confirmLabel={t("admin.access.promote.confirm")}
        pending={promotePolicy.isPending}
        onConfirm={() => void confirmPromote()}
      />
    </section>
  );
}

function RuleGroup({
  title,
  policies,
  vocabulary,
  canManage,
  onEdit,
  onHistory,
  onToggle,
  onPromote,
}: {
  title: string;
  policies: PolicyDto[];
  vocabulary: AuthzVocabularyDto | null;
  canManage: boolean;
  onEdit: (policy: PolicyDto) => void;
  onHistory: (policy: PolicyDto) => void;
  onToggle: (policy: PolicyDto) => void;
  onPromote: (policy: PolicyDto) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs font-medium uppercase text-muted-foreground">{title}</h3>
      {policies.map((policy) => (
        <PolicyRuleCard
          key={policy.id}
          policy={policy}
          vocabulary={vocabulary ?? null}
          canManage={canManage}
          onEdit={() => onEdit(policy)}
          onHistory={() => onHistory(policy)}
          onToggle={() => onToggle(policy)}
          onPromote={() => onPromote(policy)}
        />
      ))}
    </div>
  );
}
