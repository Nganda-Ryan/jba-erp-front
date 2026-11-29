"use client";

import { useMemo, useState } from "react";
import { Lock } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { t } from "@/i18n/t";
import { groupPermissionCatalog } from "@/lib/permissions/group-catalog";
import {
  canAssignSalaryPermissions,
  isSalaryRestrictedPermission,
} from "@/lib/permissions/salary-permissions";
import type { PermissionCatalogItemDto } from "@/types/dto/permissions/permission-catalog.dto";
import { cn } from "@/lib/utils";

type PermissionChecklistProps = {
  items: PermissionCatalogItemDto[];
  domains: string[];
  value: string[];
  onChange?: (next: string[]) => void;
  roleCode: string;
  readOnly?: boolean;
  disabled?: boolean;
  idPrefix?: string;
  errorMessage?: string;
};

export function PermissionChecklist({
  items,
  domains,
  value,
  onChange,
  roleCode,
  readOnly = false,
  disabled = false,
  idPrefix = "perm",
  errorMessage,
}: PermissionChecklistProps) {
  const [search, setSearch] = useState("");
  const selected = useMemo(() => new Set(value), [value]);
  const groups = useMemo(
    () => groupPermissionCatalog(items, domains, search),
    [items, domains, search],
  );

  const canSalary = canAssignSalaryPermissions(roleCode);
  const locked = readOnly || disabled;

  function toggle(code: string) {
    if (locked || !onChange) return;
    if (
      isSalaryRestrictedPermission(code) &&
      !canAssignSalaryPermissions(roleCode)
    ) {
      return;
    }
    const next = new Set(selected);
    if (next.has(code)) next.delete(code);
    else next.add(code);
    onChange([...next].sort((a, b) => a.localeCompare(b)));
  }

  return (
    <div className="flex flex-col gap-3">
      {!readOnly ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-search`}>
            {t("admin.roles.permissions.searchLabel")}
          </Label>
          <Input
            id={`${idPrefix}-search`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("admin.roles.permissions.searchPlaceholder")}
            disabled={disabled}
          />
        </div>
      ) : null}

      <p className="text-xs text-muted-foreground">
        {t("admin.roles.permissions.selectedCount", undefined, {
          count: String(selected.size),
        })}
      </p>

      {errorMessage ? (
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <div className="max-h-[min(50vh,420px)] space-y-4 overflow-y-auto rounded-md border border-border p-3">
        {groups.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("admin.roles.permissions.empty")}
          </p>
        ) : (
          groups.map((group) => (
            <div key={group.domain}>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {group.domain}
              </h4>
              <ul className="space-y-1.5">
                {group.items.map((item) => {
                  const salaryLocked =
                    item.isSalaryRestricted &&
                    !canSalary &&
                    !readOnly;
                  const checked = selected.has(item.code);
                  const itemDisabled =
                    locked || salaryLocked || (readOnly && !checked);

                  return (
                    <li key={item.code}>
                      <label
                        className={cn(
                          "flex cursor-pointer items-start gap-2 rounded-md px-1 py-0.5",
                          itemDisabled && !readOnly && "cursor-not-allowed opacity-60",
                          readOnly && "cursor-default",
                        )}
                      >
                        <input
                          type="checkbox"
                          className="mt-0.5 size-4 shrink-0 accent-primary"
                          checked={checked}
                          disabled={itemDisabled}
                          onChange={() => toggle(item.code)}
                          aria-label={item.code}
                        />
                        <span className="min-w-0 flex-1 font-mono text-xs">
                          {item.code}
                        </span>
                        {item.isSalaryRestricted ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span
                                className="inline-flex shrink-0 text-muted-foreground"
                                tabIndex={0}
                              >
                                <Lock size={14} aria-hidden />
                              </span>
                            </TooltipTrigger>
                            <TooltipContent className="z-[100010]">
                              {t("admin.roles.permissions.salaryHelp")}
                            </TooltipContent>
                          </Tooltip>
                        ) : null}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  );
}