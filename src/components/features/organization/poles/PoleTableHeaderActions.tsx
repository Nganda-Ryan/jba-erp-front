"use client";

import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { CanCatalog } from "@/components/auth/CanCatalog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export function PoleTableHeaderActions({
  deleteBlocked,
  onEdit,
  onDelete,
}: {
  deleteBlocked: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <CanCatalog permission={CATALOG_PERMISSION.polesWrite}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label={t("org.poles.page.actionsMenu")}
          >
            <MoreHorizontal data-icon="inline-start" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuItem onSelect={onEdit}>
            <Pencil aria-hidden />
            {t("org.poles.detail.edit")}
          </DropdownMenuItem>
          {deleteBlocked ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="block">
                  <DropdownMenuItem disabled variant="destructive">
                    <Trash2 aria-hidden />
                    {t("org.poles.detail.delete")}
                  </DropdownMenuItem>
                </span>
              </TooltipTrigger>
              <TooltipContent>{t("org.poles.detail.deleteBlocked")}</TooltipContent>
            </Tooltip>
          ) : (
            <DropdownMenuItem variant="destructive" onSelect={onDelete}>
              <Trash2 aria-hidden />
              {t("org.poles.detail.delete")}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </CanCatalog>
  );
}