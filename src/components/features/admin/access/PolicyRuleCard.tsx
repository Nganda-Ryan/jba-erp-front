"use client";

import { History, Pencil, ShieldOff, ShieldCheck } from "lucide-react";

import { PolicyShadowHits } from "@/components/features/admin/access/PolicyShadowHits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { t } from "@/i18n/t";
import { policySentence } from "@/lib/abac/policy-sentence";
import { policyDisplayName } from "@/lib/abac/presentation";
import { cn } from "@/lib/utils";
import type { AuthzVocabularyDto, PolicyDto } from "@/types/dto/authz/authz-policies.dto";

export function PolicyRuleCard({
  policy,
  vocabulary,
  canManage,
  onEdit,
  onHistory,
  onToggle,
  onPromote,
}: {
  policy: PolicyDto;
  vocabulary: AuthzVocabularyDto | null;
  canManage: boolean;
  onEdit: () => void;
  onHistory: () => void;
  onToggle: () => void;
  onPromote: () => void;
}) {
  const sentence = vocabulary
    ? policySentence(policy, vocabulary, {
        allow: t("admin.access.abac.effectAllow"),
        deny: t("admin.access.abac.effectDeny"),
        ifWord: t("admin.access.abac.ifWord"),
        andWord: t("admin.access.abac.andWord"),
      })
    : policy.name;
  const invalid = (policy.invalidAttributeCodes?.length ?? 0) > 0;
  const tech = policy.conditions
    .map((condition) => {
      const right =
        condition.right.kind === "attribute"
          ? condition.right.code
          : JSON.stringify(condition.right.value);
      return `${condition.left} ${condition.op} ${right}`;
    })
    .join(" ; ");

  return (
    <article
      className={cn(
        "rounded-md border border-border p-4",
        !policy.isActive && "opacity-70",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold">{policyDisplayName(policy)}</h4>
          <p className="mt-1 text-sm">{sentence}</p>
          {policy.effect === "DENY" && policy.message ? (
            <p className="mt-1 text-xs text-muted-foreground">{policy.message}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-1">
          <Badge variant={policy.effect === "DENY" ? "danger" : "secondary"}>
            {policy.effect === "DENY"
              ? t("admin.access.abac.effectDeny")
              : t("admin.access.abac.effectAllow")}
          </Badge>
          <Badge variant={policy.mode === "SHADOW" ? "outline" : "info"}>
            {policy.mode === "SHADOW"
              ? t("admin.access.abac.modeShadow")
              : t("admin.access.abac.modeEnforce")}
          </Badge>
          {!policy.isActive ? (
            <Badge variant="muted">{t("admin.access.abac.inactive")}</Badge>
          ) : null}
          {invalid ? (
            <Badge variant="warning">{t("admin.access.abac.invalid")}</Badge>
          ) : null}
        </div>
      </div>

      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" className="mt-2 text-left text-[11px] text-muted-foreground">
            {t("admin.access.techPath")}
          </button>
        </TooltipTrigger>
        <TooltipContent className="z-[100010] max-w-sm font-mono text-[11px]">
          {tech}
        </TooltipContent>
      </Tooltip>

      {policy.mode === "SHADOW" && policy.isActive ? (
        <div className="mt-3">
          <p className="mb-1 text-xs font-medium">{t("admin.access.shadow.title")}</p>
          <PolicyShadowHits policyId={policy.id} enabled />
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={t("admin.access.abac.history")}
          onClick={onHistory}
        >
          <History size={14} aria-hidden />
          {t("admin.access.abac.history")}
        </Button>
        {canManage ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={t("admin.access.abac.editRule")}
              onClick={onEdit}
            >
              <Pencil size={14} aria-hidden className="text-muted-foreground" />
              {t("admin.access.abac.editRule")}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={onToggle}>
              {policy.isActive ? (
                <ShieldOff size={14} aria-hidden className="text-destructive" />
              ) : (
                <ShieldCheck size={14} aria-hidden />
              )}
              {policy.isActive
                ? t("admin.access.abac.deactivate")
                : t("admin.access.abac.activate")}
            </Button>
            {policy.mode === "SHADOW" && policy.isActive ? (
              <Button type="button" size="sm" onClick={onPromote}>
                {t("admin.access.abac.promote")}
              </Button>
            ) : null}
          </>
        ) : null}
      </div>
    </article>
  );
}
