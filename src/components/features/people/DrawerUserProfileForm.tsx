"use client";

import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { applyProfileFormApiErrors } from "@/components/features/people/profile-form-api-errors";
import { PersonUserPicker } from "@/components/features/people/PersonUserPicker";
import { PoleByDepartmentPicker } from "@/components/features/people/PoleByDepartmentPicker";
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
import { useCompetencyPoleList } from "@/hooks/useCompetencyPoles";
import { useDepartmentList } from "@/hooks/useDepartments";
import { useOrgMemberProfileUpdate } from "@/hooks/useOrgMemberProfile";
import { useScheduleProfiles } from "@/hooks/useScheduleProfiles";
import { t } from "@/i18n/t";
import { ROLE } from "@/lib/rbac/roles";
import type { OrgMemberProfileDto } from "@/types/dto/organization/org-member-profile.dto";

type DrawerUserProfileFormProps = {
  open: boolean;
  userId: string;
  profile: OrgMemberProfileDto;
  poleLabel?: string | null;
  departmentLabel?: string | null;
  scheduleLabel?: string | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

type FormValues = {
  poleId: string | null;
  scheduleProfileId: string;
};

export function DrawerUserProfileForm({
  open,
  userId,
  profile,
  poleLabel = null,
  departmentLabel = null,
  scheduleLabel = null,
  onOpenChange,
  onSaved,
}: DrawerUserProfileFormProps) {
  const router = useRouter();
  const updateProfile = useOrgMemberProfileUpdate(userId);
  const polesQuery = useCompetencyPoleList();
  const departmentsQuery = useDepartmentList();
  const scheduleQuery = useScheduleProfiles();
  const [discardOpen, setDiscardOpen] = useState(false);

  const catalogsPending =
    polesQuery.isPending || departmentsQuery.isPending || scheduleQuery.isPending;

  const poleSelectedLabel =
    profile.poleId && poleLabel
      ? departmentLabel
        ? `${departmentLabel} · ${poleLabel}`
        : poleLabel
      : null;

  const scheduleOptions: Option[] = useMemo(() => {
    const items = scheduleQuery.data?.data ?? [];
    const mapped = items.map((item) => ({ value: item.id, label: item.name }));
    if (
      profile.scheduleProfileId &&
      scheduleLabel &&
      !mapped.some((option) => option.value === profile.scheduleProfileId)
    ) {
      return [
        { value: profile.scheduleProfileId, label: scheduleLabel },
        ...mapped,
      ];
    }
    return mapped;
  }, [scheduleQuery.data?.data, profile.scheduleProfileId, scheduleLabel]);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      poleId: profile.poleId,
      scheduleProfileId: profile.scheduleProfileId,
    },
  });

  const pending = updateProfile.isPending;

  function close() {
    onOpenChange(false);
  }

  function requestClose() {
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    close();
  }

  async function onSubmit(values: FormValues) {
    const toastId = toast.loading(t("people.profile.form.updating"));
    const res = await updateProfile.mutateAsync({
      poleId: values.poleId,
      scheduleProfileId: values.scheduleProfileId,
      remoteSuspendedUntil: profile.remoteSuspendedUntil,
      onboardingCompletedAt: profile.onboardingCompletedAt,
    });

    if (res.error) {
      if (
        !applyProfileFormApiErrors(res, setError, { toastId, router })
      ) {
        toast.error(t("people.profile.errors.save"), { id: toastId });
      }
      return;
    }

    toast.success(t("people.profile.form.updated"), { id: toastId });
    onSaved();
    close();
  }

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(next) => (next ? onOpenChange(true) : requestClose())}
      >
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
          <DrawerHeader>
            <DrawerTitle>{t("people.profile.form.title")}</DrawerTitle>
            <DrawerDescription>{t("people.profile.form.hint")}</DrawerDescription>
          </DrawerHeader>

          <form
            key={profile.userId}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-2"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="flex flex-col gap-1.5">
              <Label>{t("people.profile.field.pole")}</Label>
              <Controller
                name="poleId"
                control={control}
                render={({ field }) => (
                  <PoleByDepartmentPicker
                    value={field.value}
                    onChange={field.onChange}
                    selectedLabel={poleSelectedLabel}
                    disabled={catalogsPending}
                  />
                )}
              />
              {errors.poleId ? (
                <p className="text-sm text-destructive">{errors.poleId.message}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>{t("people.profile.field.schedule")}</Label>
              <Controller
                name="scheduleProfileId"
                control={control}
                rules={{ required: t("people.profile.form.scheduleRequired") }}
                render={({ field }) => (
                  <Combobox
                    value={field.value}
                    options={scheduleOptions}
                    isLoading={scheduleQuery.isPending}
                    disabled={catalogsPending}
                    placeholder={t("people.profile.picker.schedule")}
                    emptyMessage={t("people.profile.picker.empty")}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.scheduleProfileId ? (
                <p className="text-sm text-destructive">
                  {errors.scheduleProfileId.message}
                </p>
              ) : null}
            </div>
          </form>

          <DrawerFooter className="flex-row gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-9 min-w-0 flex-1"
              onClick={requestClose}
            >
              {t("people.profile.form.cancel")}
            </Button>
            <Button
              type="submit"
              className="h-9 min-w-0 flex-1"
              disabled={pending || catalogsPending}
              onClick={handleSubmit(onSubmit)}
            >
              {pending ? t("people.profile.form.saving") : t("people.profile.form.save")}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("people.profile.form.discardTitle")}
        description={t("people.profile.form.discardDescription")}
        confirmLabel={t("people.profile.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}