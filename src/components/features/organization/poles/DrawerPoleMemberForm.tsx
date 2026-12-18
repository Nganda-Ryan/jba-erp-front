"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { PersonUserPicker } from "@/components/features/people/PersonUserPicker";
import {
  applyProfileFormApiErrors,
  type ProfileFormValues,
} from "@/components/features/people/profile-form-api-errors";
import { Button } from "@/components/ui/button";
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
  useOrgMemberProfile,
  useOrgMemberProfilePut,
} from "@/hooks/useOrgMemberProfile";
import { useOrgProfileAbilities } from "@/hooks/useOrgProfileAbilities";
import { t } from "@/i18n/t";

type FormValues = ProfileFormValues & {
  userId: string | null;
};

export function DrawerPoleMemberForm({
  open,
  poleId,
  poleLeadUserId,
  existingMemberUserIds,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  poleId: string;
  poleLeadUserId: string | null;
  existingMemberUserIds: string[];
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const router = useRouter();
  const putProfile = useOrgMemberProfilePut();
  const orgProfileAccess = useOrgProfileAbilities();
  const [discardOpen, setDiscardOpen] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      userId: null,
      poleId,
      scheduleProfileId: "schedule_standard",
    },
  });

  const selectedUserId = watch("userId");
  const profileQuery = useOrgMemberProfile(
    selectedUserId ?? "",
    orgProfileAccess.loaded &&
      orgProfileAccess.canRead &&
      Boolean(selectedUserId),
  );
  const pending = putProfile.isPending || profileQuery.isFetching;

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
    if (!orgProfileAccess.canEdit) return;
    const userId = values.userId?.trim();
    if (!userId) {
      setError("userId", { message: t("org.poles.page.members.form.userRequired") });
      return;
    }
    if (existingMemberUserIds.includes(userId)) {
      setError("userId", { message: t("org.poles.page.members.form.alreadyMember") });
      return;
    }

    if (userId === poleLeadUserId) {
      setError("userId", { message: t("errors.USER_1111") });
      return;
    }

    const profile = profileQuery.data?.data;
    if (profileQuery.data?.error || !profile) {
      toast.error(t("org.poles.page.members.form.profileLoadError"));
      return;
    }

    const toastId = toast.loading(t("org.poles.page.members.form.saving"));
    const res = await putProfile.mutateAsync({
      userId,
      body: {
        poleId,
        scheduleProfileId: profile.scheduleProfileId || "schedule_standard",
        remoteSuspendedUntil: profile.remoteSuspendedUntil,
        onboardingCompletedAt: profile.onboardingCompletedAt,
      },
    });

    if (res.error) {
      if (!applyProfileFormApiErrors(res, setError, { toastId, router })) {
        toast.error(t("org.poles.page.members.form.saveError"), { id: toastId });
      }
      return;
    }

    toast.success(t("org.poles.page.members.form.added"), { id: toastId });
    onSaved();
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
              <DrawerTitle>{t("org.poles.page.members.form.title")}</DrawerTitle>
              <DrawerDescription>
                {t("org.poles.page.members.form.hint")}
              </DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pole-member-user">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("org.poles.page.members.form.userLabel")}
                </Label>
                <Controller
                  name="userId"
                  control={control}
                  rules={{ required: t("org.poles.page.members.form.userRequired") }}
                  render={({ field }) => (
                    <PersonUserPicker
                      value={field.value}
                      excludeUserIds={existingMemberUserIds}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.userId ? (
                  <p className="text-sm text-destructive">{errors.userId.message}</p>
                ) : null}
              </div>
            </div>
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("people.profile.form.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={
                  pending ||
                  !orgProfileAccess.canEdit ||
                  !selectedUserId ||
                  (Boolean(selectedUserId) &&
                    (profileQuery.isPending || !profileQuery.data?.data))
                }
              >
                {pending
                  ? t("org.poles.page.members.form.saving")
                  : t("org.poles.page.members.form.submit")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("org.poles.form.discardTitle")}
        description={t("org.poles.form.discardDescription")}
        confirmLabel={t("org.poles.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}