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
  firstName: string;
  lastName: string;
  gender: "" | "F" | "M";
  timezone: string;
};

const GENDER_OPTIONS: Option[] = [
  { value: "", label: t("people.form.genderNone") },
  { value: "F", label: t("people.form.genderF") },
  { value: "M", label: t("people.form.genderM") },
];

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
      firstName: user.firstName,
      lastName: user.lastName,
      gender: user.gender ?? "",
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
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      gender: values.gender === "" ? null : values.gender,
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
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="account-firstName">
                  <span className="text-destructive" aria-hidden>*</span> {t("people.form.firstName")}
                </Label>
                <Input
                  id="account-firstName"
                  aria-required
                  {...register("firstName", {
                    required: t("people.form.firstNameRequired"),
                  })}
                />
                {errors.firstName ? (
                  <p className="text-sm text-destructive">{errors.firstName.message}</p>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="account-lastName">
                  <span className="text-destructive" aria-hidden>*</span> {t("people.form.lastName")}
                </Label>
                <Input
                  id="account-lastName"
                  aria-required
                  {...register("lastName", {
                    required: t("people.form.lastNameRequired"),
                  })}
                />
                {errors.lastName ? (
                  <p className="text-sm text-destructive">{errors.lastName.message}</p>
                ) : null}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t("people.form.gender")}</Label>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <Combobox
                    value={field.value}
                    options={GENDER_OPTIONS}
                    onChange={field.onChange}
                  />
                )}
              />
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