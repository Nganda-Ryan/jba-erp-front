"use client";

import { UserMinus, UserRoundCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";
import type { ProjectMemberStatusDto } from "@/types/dto/projects/projects.dto";

const actionButtonClass = "size-8 bg-background p-0 shadow-none";

export function ProjectMemberRowActions({
  status,
  isProjectManager,
  onRemove,
  onReactivate,
}: {
  status: ProjectMemberStatusDto;
  isProjectManager: boolean;
  onRemove: () => void;
  onReactivate: () => void;
}) {
  if (status === "REMOVED") {
    return (
      <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className={actionButtonClass}
          aria-label={t("projects.members.reactivate")}
          onClick={onReactivate}
        >
          <UserRoundCheck size={16} aria-hidden />
        </Button>
      </div>
    );
  }

  if (status !== "ACTIVE" || isProjectManager) {
    return null;
  }

  return (
    <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className={`${actionButtonClass} text-destructive hover:bg-destructive/10 hover:text-destructive`}
        aria-label={t("projects.members.remove")}
        onClick={onRemove}
      >
        <UserMinus size={16} aria-hidden />
      </Button>
    </div>
  );
}