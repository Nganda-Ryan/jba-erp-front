"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { applyAccountFormApiErrors } from "@/components/features/people/account-form-api-errors";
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
import { useUserAccountUpdate } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import {
  DEFAULT_IANA_TIMEZONE,
  listIanaTimeZones,
} from "@/lib/timezone/iana-timezones";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

const TIMEZONE_OPTIONS: Option[] = listIanaTimeZones().map((zone) => ({
  value: zone,
  label: zone,
}));

type DrawerUserAccountFormProps = {
  open: boolean;
  user: UserResponseDto;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

type FormValues = {
  fullName: string;
  timezone: string;
};

export function DrawerUserAccountForm({
  open,
  user,
  onOpenChange,
  onSaved,
}: DrawerUserAccountFormProps) {
  const updateAccount = useUserAccountUpdate(user.userId);
  const [discardOpen, setDiscardOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      fullName: user.fullName,
      timezone: user.timezone ?? DEFAULT_IANA_TIMEZONE,
    },
  });

  const pending = updateAccount.isPending;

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
    const toastId = toast.loading(t("people.profile.account.updating"));
    const res = await updateAccount.mutateAsync({
      fullName: values.fullName.trim(),
      timezone: values.timezone,
    });
    if (res.error) {
      if (!applyAccountFormApiErrors(res, setError, toastId)) {
        toast.error(t("people.profile.errors.accountSave"), { id: toastId });
      }
      return;
    }
    toast.success(t("people.profile.account.updated"), { id: toastId });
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
            <DrawerTitle>{t("people.profile.account.title")}</DrawerTitle>
            <DrawerDescription>{t("people.profile.account.hint")}</DrawerDescription>
          </DrawerHeader>

          <form
            key={user.userId}
            className="flex flex-col gap-4 px-4 pb-2"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="account-email">{t("people.form.email")}</Label>
              <Input id="account-email" value={user.email} readOnly disabled />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="account-name">{t("people.form.name")}</Label>
              <Input
                id="account-name"
                {...register("fullName", {
                  required: t("people.form.nameRequired"),
                })}
              />
              {errors.fullName ? (
                <p className="text-sm text-destructive">{errors.fullName.message}</p>
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t("people.form.timezone")}</Label>
              <Controller
                name="timezone"
                control={control}
                rules={{ required: t("people.form.timezoneRequired") }}
                render={({ field }) => (
                  <Combobox
                    value={field.value}
                    options={TIMEZONE_OPTIONS}
                    placeholder={t("people.form.timezone")}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.timezone ? (
                <p className="text-sm text-destructive">{errors.timezone.message}</p>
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
              {pending
                ? t("people.profile.account.saving")
                : t("people.profile.account.save")}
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