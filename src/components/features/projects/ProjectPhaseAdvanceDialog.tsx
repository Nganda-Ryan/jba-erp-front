"use client";

import { ProjectPhasePath } from "@/components/features/projects/ProjectPhasePath";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { t } from "@/i18n/t";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import type { ProjectDto } from "@/types/dto/projects/projects.dto";

type ProjectPhaseAdvanceDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: ProjectDto;
  canWrite: boolean;
  permissionsSnapshot: EffectivePermissionLike[];
};

export function ProjectPhaseAdvanceDialog({
  open,
  onOpenChange,
  project,
  canWrite,
  permissionsSnapshot,
}: ProjectPhaseAdvanceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t("projects.phaseAdvance.title")}</DialogTitle>
          <DialogDescription>
            {t("projects.phaseAdvance.description", undefined, {
              name: project.name,
            })}
          </DialogDescription>
        </DialogHeader>
        <ProjectPhasePath
          projectId={project.id}
          phase={project.phase}
          canWrite={canWrite}
          permissionsSnapshot={permissionsSnapshot}
          initialStep="next"
        />
      </DialogContent>
    </Dialog>
  );
}
