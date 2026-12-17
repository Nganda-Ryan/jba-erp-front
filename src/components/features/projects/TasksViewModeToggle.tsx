"use client";

import { Columns3, LayoutList } from "lucide-react";

import type { GateTasksViewMode } from "@/components/features/projects/GatePathTasksPanel";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";

type TasksViewModeToggleProps = {
  value: GateTasksViewMode;
  onChange: (mode: GateTasksViewMode) => void;
};

export function TasksViewModeToggle({ value, onChange }: TasksViewModeToggleProps) {
  return (
    <div
      className="inline-flex h-10 items-center rounded-md border border-border p-0.5 sm:h-8"
      role="group"
      aria-label={t("projects.gateTasks.viewToggle")}
    >
      <Button
        type="button"
        size="sm"
        variant={value === "list" ? "secondary" : "ghost"}
        className="!h-full min-w-8 gap-0 rounded-sm px-2 shadow-none"
        aria-label={t("projects.gateTasks.viewList")}
        aria-pressed={value === "list"}
        onClick={() => onChange("list")}
      >
        <LayoutList className="size-4" aria-hidden />
      </Button>
      <Button
        type="button"
        size="sm"
        variant={value === "kanban" ? "secondary" : "ghost"}
        className="!h-full min-w-8 gap-0 rounded-sm px-2 shadow-none"
        aria-label={t("projects.gateTasks.viewKanban")}
        aria-pressed={value === "kanban"}
        onClick={() => onChange("kanban")}
      >
        <Columns3 className="size-4" aria-hidden />
      </Button>
    </div>
  );
}