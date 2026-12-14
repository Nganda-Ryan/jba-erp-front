"use client";

import { MoreHorizontal, PanelRightOpen, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

type TaskGateActionsMenuProps = {
  onDetail: () => void;
  onEdit?: () => void;
  showEdit?: boolean;
  className?: string;
  triggerClassName?: string;
};

export function TaskGateActionsMenu({
  onDetail,
  onEdit,
  showEdit = false,
  className,
  triggerClassName,
}: TaskGateActionsMenuProps) {
  return (
    <div className={cn("shrink-0", className)} onClick={(event) => event.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn("size-7 text-muted-foreground", triggerClassName)}
            aria-label={t("projects.tasks.actionsMenu")}
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <MoreHorizontal size={16} aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="min-w-44"
          onClick={(event) => event.stopPropagation()}
        >
          <DropdownMenuItem
            onSelect={() => {
              onDetail();
            }}
          >
            <PanelRightOpen aria-hidden />
            {t("projects.tasks.action.detail")}
          </DropdownMenuItem>
          {showEdit && onEdit ? (
            <DropdownMenuItem
              onSelect={() => {
                onEdit();
              }}
            >
              <Pencil aria-hidden />
              {t("projects.tasks.action.edit")}
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}