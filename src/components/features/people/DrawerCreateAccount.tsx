"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { applyCreateAccountFormApiErrors } from "@/components/features/people/user-form-api-errors";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUserCreate } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  isPermissionDenied,
  refreshAppSessionAfterDenied,
} from "@/lib/api/permission-denied";
import { ROLE } from "@/lib/rbac/roles";
import {
  DEFAULT_IANA_TIMEZONE,
  listIanaTimeZones,
} from "@/lib/timezone/iana-timezones";

type FormValues = {
  fullName: string;
  email: string;
  timezone: string;
};

const TIMEZONE_OPTIONS: Option[] = listIanaTimeZones().map((zone) => ({
  value: zone,
  label: zone,
}));

export function DrawerCreateAccount({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const createUser = useUserCreate();
  const [profilePrompt, setProfilePrompt] = useState<{
    userId: string;
    fullName: string;
  } | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      fullName: "",
      email: "",
      timezone: DEFAULT_IANA_TIMEZONE,
    },
  });

  const pending = createUser.isPending;

  function close() {
    onOpenChange(false);
    reset();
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
    const toastId = toast.loading(t("people.form.creating"));
    const res = await createUser.mutateAsync({
      fullName: values.fullName.trim(),
      email: values.email.trim().toLowerCase(),
      timezone: values.timezone,
      roleCodes: [ROLE.DEV],
    });

    if (res.error) {
      if (applyCreateAccountFormApiErrors(res, setError)) {
        toast.dismiss(toastId);
        return;
      }
      toast.error(getApiErrorMessage(res, t("errors.users.create")), {
        id: toastId,
      });
      if (isPermissionDenied(res)) {
        void refreshAppSessionAfterDenied(() => router.refresh());
      }
      return;
    }

    toast.success(t("people.created"), { id: toastId });
    if (res.data) {
      setProfilePrompt({
        userId: res.data.userId,
        fullName: res.data.fullName,
      });
    }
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
          <form className="flex h-full min-h-0 flex-col" onSubmit={onSubmit}>
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>{t("people.form.title")}</DrawerTitle>
              <DrawerDescription>{t("people.form.hint")}</DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="account-fullName">{t("people.form.name")}</Label>
                <Input
                  id="account-fullName"
                  maxLength={120}
                  aria-invalid={Boolean(errors.fullName)}
                  {...register("fullName", {
                    required: t("people.form.nameRequired"),
                    validate: (value) =>
                      value.trim().length > 0 || t("people.form.nameRequired"),
                  })}
                />
                {errors.fullName ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.fullName.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="account-email">{t("people.form.email")}</Label>
                <Input
                  id="account-email"
                  type="email"
                  autoCapitalize="none"
                  aria-invalid={Boolean(errors.email)}
                  {...register("email", {
                    required: t("people.form.emailRequired"),
                    onChange: (event) => {
                      event.target.value = event.target.value
                        .trim()
                        .toLowerCase();
                    },
                  })}
                />
                <p className="text-xs text-muted-foreground">
                  {t("people.form.emailHelp")}
                </p>
                {errors.email ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="account-timezone">
                  {t("people.form.timezone")}
                </Label>
                <Controller
                  name="timezone"
                  control={control}
                  rules={{ required: t("people.form.timezoneRequired") }}
                  render={({ field }) => (
                    <Combobox
                      value={field.value}
                      options={TIMEZONE_OPTIONS}
                      disabled={pending}
                      placeholder={DEFAULT_IANA_TIMEZONE}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.timezone ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.timezone.message}
                  </p>
                ) : null}
              </div>
            </div>
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("people.form.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? t("people.form.saving") : t("people.form.create")}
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

      <ConfirmDialog
        open={Boolean(profilePrompt)}
        onOpenChange={(next) => {
          if (!next) setProfilePrompt(null);
        }}
        title={t("people.profilePrompt.title", undefined, {
          name: profilePrompt?.fullName ?? "",
        })}
        description={t("people.profilePrompt.description")}
        confirmLabel={t("people.profilePrompt.confirm")}
        cancelLabel={t("people.profilePrompt.later")}
        onConfirm={() => {
          if (profilePrompt) {
            router.push(`/people/${profilePrompt.userId}`);
          }
          setProfilePrompt(null);
        }}
      />
    </>
  );
}