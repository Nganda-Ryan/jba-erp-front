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
import { useOrgMemberProfileUpdate } from "@/hooks/useOrgMemberProfile";
import { useScheduleProfiles } from "@/hooks/useScheduleProfiles";
import { useUser } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { ROLE } from "@/lib/rbac/roles";
import type { OrgMemberProfileDto } from "@/types/dto/organization/org-member-profile.dto";

type DrawerUserProfileFormProps = {
  open: boolean;
  userId: string;
  profile: OrgMemberProfileDto;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

type FormValues = {
  poleId: string | null;
  leadUserId: string | null;
  pmUserId: string | null;
  scheduleProfileId: string;
};

export function DrawerUserProfileForm({
  open,
  userId,
  profile,
  onOpenChange,
  onSaved,
}: DrawerUserProfileFormProps) {
  const router = useRouter();
  const updateProfile = useOrgMemberProfileUpdate(userId);
  const polesQuery = useCompetencyPoleList();
  const scheduleQuery = useScheduleProfiles(open);
  const leadUser = useUser(profile.leadUserId ?? "");
  const [discardOpen, setDiscardOpen] = useState(false);

  const scheduleOptions: Option[] = useMemo(() => {
    const items = scheduleQuery.data?.data ?? [];
    return items.map((item) => ({ value: item.id, label: item.name }));
  }, [scheduleQuery.data?.data]);

  const {
    control,
    handleSubmit,
    watch,
    setError,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      poleId: profile.poleId,
      leadUserId: profile.leadUserId,
      pmUserId: profile.pmUserId,
      scheduleProfileId: profile.scheduleProfileId,
    },
  });

  const watchedPoleId = watch("poleId");
  const poleLeadId = useMemo(() => {
    if (!watchedPoleId) return null;
    return (
      polesQuery.data?.data?.find((pole) => pole.id === watchedPoleId)
        ?.leadUserId ?? null
    );
  }, [polesQuery.data?.data, watchedPoleId]);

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
    if (values.leadUserId === userId || values.pmUserId === userId) {
      if (values.leadUserId === userId) {
        setError("leadUserId", { message: t("errors.USER_1111") });
      }
      if (values.pmUserId === userId) {
        setError("pmUserId", { message: t("errors.USER_1111") });
      }
      return;
    }

    const toastId = toast.loading(t("people.profile.form.updating"));
    const res = await updateProfile.mutateAsync({
      poleId: values.poleId,
      leadUserId: values.leadUserId,
      pmUserId: values.pmUserId,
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
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-[640px]">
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
                  />
                )}
              />
              {errors.poleId ? (
                <p className="text-sm text-destructive">{errors.poleId.message}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>{t("people.profile.field.lead")}</Label>
              {poleLeadId ? (
                <Button
                  type="button"
                  variant="link"
                  className="h-auto justify-start p-0 text-xs"
                  onClick={() => setValue("leadUserId", poleLeadId, { shouldDirty: true })}
                >
                  {t("people.profile.suggestPoleLead", undefined, {
                    name: leadUser.data?.data?.fullName ?? "…",
                  })}
                </Button>
              ) : null}
              <Controller
                name="leadUserId"
                control={control}
                render={({ field }) => (
                  <PersonUserPicker
                    value={field.value}
                    excludeUserId={userId}
                    roleCodesAny={[ROLE.LEAD_COMP]}
                    onChange={field.onChange}
                    placeholder={t("people.profile.picker.lead")}
                  />
                )}
              />
              {errors.leadUserId ? (
                <p className="text-sm text-destructive">{errors.leadUserId.message}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>{t("people.profile.field.pm")}</Label>
              <Controller
                name="pmUserId"
                control={control}
                render={({ field }) => (
                  <PersonUserPicker
                    value={field.value}
                    excludeUserId={userId}
                    roleCodesAny={[ROLE.CHEF_PROJET, ROLE.REF_REGIE]}
                    onChange={field.onChange}
                    placeholder={t("people.profile.picker.pm")}
                  />
                )}
              />
              {errors.pmUserId ? (
                <p className="text-sm text-destructive">{errors.pmUserId.message}</p>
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

          <DrawerFooter>
            <Button type="button" variant="outline" onClick={requestClose}>
              {t("people.profile.form.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={pending}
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