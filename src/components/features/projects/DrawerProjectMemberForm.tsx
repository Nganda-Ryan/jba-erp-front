"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { PersonUserPicker } from "@/components/features/people/PersonUserPicker";
import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useProjectMemberUpsert } from "@/hooks/useProjects";
import { t } from "@/i18n/t";
import { projectMemberRoleLabel } from "@/lib/projects/project-format";
import {
  PROJECT_MEMBER_ROLES,
  type ProjectMemberRoleDto,
} from "@/types/dto/projects/projects.dto";

type FormValues = {
  userId: string | null;
  projectRole: ProjectMemberRoleDto;
};

const roleOptions: Option[] = PROJECT_MEMBER_ROLES.map((value) => ({
  value,
  label: projectMemberRoleLabel(value),
}));

type DrawerProjectMemberFormProps = {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DrawerProjectMemberForm({
  projectId,
  open,
  onOpenChange,
}: DrawerProjectMemberFormProps) {
  const upsert = useProjectMemberUpsert(projectId);
  const [discardOpen, setDiscardOpen] = useState(false);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      userId: null,
      projectRole: "DEV",
    },
  });

  const pending = upsert.isPending;

  function close() {
    onOpenChange(false);
  }

  function requestClose() {
    if (pending) return;
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    close();
  }

  const onSubmit = handleSubmit(async (values) => {
    if (!values.userId) {
      return;
    }
    const toastId = toast.loading(t("projects.members.form.creating"));
    const res = await upsert.mutateAsync({
      userId: values.userId,
      body: { projectRole: values.projectRole },
    });
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        setError,
        fallbackMessage: t("errors.projects.members.save"),
      });
      return;
    }
    toast.success(t("projects.members.created"), { id: toastId });
    close();
  });

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(next) => {
          if (!next) requestClose();
        }}
      >
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
          <form
            key={open ? "open" : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={onSubmit}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>{t("projects.members.form.title")}</DrawerTitle>
              <DrawerDescription>{t("projects.members.form.hint")}</DrawerDescription>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label>
                    <span className="text-destructive" aria-hidden>
                      *
                    </span>{" "}
                    {t("projects.members.form.person")}
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={t("projects.members.form.personHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]">
                      {t("projects.members.form.personHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Controller
                  name="userId"
                  control={control}
                  rules={{ required: t("projects.members.form.personRequired") }}
                  render={({ field }) => (
                    <PersonUserPicker
                      value={field.value}
                      onChange={field.onChange}
                      disabled={pending}
                      placeholder={t("projects.members.form.personPlaceholder")}
                    />
                  )}
                />
                {errors.userId ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.userId.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label>
                    <span className="text-destructive" aria-hidden>
                      *
                    </span>{" "}
                    {t("projects.members.form.role")}
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={t("projects.members.form.roleHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]">
                      {t("projects.members.form.roleHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Controller
                  name="projectRole"
                  control={control}
                  rules={{ required: t("projects.members.form.roleRequired") }}
                  render={({ field }) => (
                    <Combobox
                      options={roleOptions}
                      value={field.value}
                      onChange={(value) =>
                        field.onChange(value as ProjectMemberRoleDto)
                      }
                      disabled={pending}
                      placeholder={t("projects.members.form.rolePlaceholder")}
                    />
                  )}
                />
              </div>
            </div>

            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("projects.members.form.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? t("projects.members.form.saving")
                  : t("projects.members.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("projects.members.form.discardTitle")}
        description={t("projects.members.form.discardDescription")}
        confirmLabel={t("projects.members.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}
