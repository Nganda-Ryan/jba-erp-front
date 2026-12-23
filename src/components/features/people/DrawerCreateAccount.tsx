"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { FieldMaxLengthCounter } from "@/components/common/FieldMaxLengthCounter";
import { applyCreateAccountFormApiErrors } from "@/components/features/people/user-form-api-errors";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useRoleList } from "@/hooks/useRoles";
import { useScheduleProfiles } from "@/hooks/useScheduleProfiles";
import { useUserCreate } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import {
  DEFAULT_IANA_TIMEZONE,
  listIanaTimeZones,
} from "@/lib/timezone/iana-timezones";
import { roleLabel } from "@/lib/rbac/roles";
import { isAccountEmailFormatValid } from "@/lib/validation/account-email";

type FormValues = {
  firstName: string;
  lastName: string;
  gender: "" | "F" | "M";
  email: string;
  timezone: string;
  roleCodes: string[];
  poleId: string | null;
  scheduleProfileId: string;
};

const GENDER_OPTIONS: Option[] = [
  { value: "", label: t("people.form.genderNone") },
  { value: "F", label: t("people.form.genderF") },
  { value: "M", label: t("people.form.genderM") },
];

const TIMEZONE_OPTIONS: Option[] = listIanaTimeZones().map((zone) => ({
  value: zone,
  label: zone,
}));

const PERSON_NAME_MAX_LENGTH = 80;

function RequiredMark() {
  return (
    <span className="text-destructive" aria-hidden>
      *
    </span>
  );
}

export function DrawerCreateAccount({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const createUser = useUserCreate();
  const rolesQuery = useRoleList(open);
  const [profilePrompt, setProfilePrompt] = useState<{
    userId: string;
    fullName: string;
  } | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);

  const roleOptions: Option[] =
    rolesQuery.data?.data?.map((role) => ({
      value: role.code,
      label: roleLabel(role.code),
      keywords: [role.code, role.name],
    })) ?? [];

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      firstName: "",
      lastName: "",
      gender: "",
      email: "",
      timezone: DEFAULT_IANA_TIMEZONE,
      roleCodes: [],
      poleId: null,
      scheduleProfileId: "schedule_standard",
    },
  });
  const schedules = useScheduleProfiles(open);

  const pending = createUser.isPending;
  const firstNameValue = watch("firstName");
  const lastNameValue = watch("lastName");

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
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      gender: values.gender === "" ? null : values.gender,
      email: values.email.trim().toLowerCase(),
      timezone: values.timezone,
      roleCodes: values.roleCodes,
      poleId: values.poleId,
      scheduleProfileId: values.scheduleProfileId,
    });

    if (res.error) {
      applyCreateAccountFormApiErrors(res, setError, toastId);
      return;
    }

    if (!res.data?.userId) {
      toast.error(t("errors.users.create"), { id: toastId });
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
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="account-firstName">
                    <RequiredMark /> {t("people.form.firstName")}
                  </Label>
                  <Input
                    id="account-firstName"
                    maxLength={PERSON_NAME_MAX_LENGTH}
                    aria-required
                    aria-invalid={Boolean(errors.firstName)}
                    aria-describedby="account-firstName-count"
                    {...register("firstName", {
                      required: t("people.form.firstNameRequired"),
                      validate: (value) =>
                        value.trim().length > 0 || t("people.form.firstNameRequired"),
                    })}
                  />
                  <FieldMaxLengthCounter
                    id="account-firstName-count"
                    value={firstNameValue}
                    max={PERSON_NAME_MAX_LENGTH}
                  />
                  {errors.firstName ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.firstName.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="account-lastName">
                    <RequiredMark /> {t("people.form.lastName")}
                  </Label>
                  <Input
                    id="account-lastName"
                    maxLength={PERSON_NAME_MAX_LENGTH}
                    aria-required
                    aria-invalid={Boolean(errors.lastName)}
                    aria-describedby="account-lastName-count"
                    {...register("lastName", {
                      required: t("people.form.lastNameRequired"),
                      validate: (value) =>
                        value.trim().length > 0 || t("people.form.lastNameRequired"),
                    })}
                  />
                  <FieldMaxLengthCounter
                    id="account-lastName-count"
                    value={lastNameValue}
                    max={PERSON_NAME_MAX_LENGTH}
                  />
                  {errors.lastName ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.lastName.message}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>{t("people.form.gender")}</Label>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <Combobox
                      value={field.value}
                      options={GENDER_OPTIONS}
                      disabled={pending}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="account-email">
                    <RequiredMark /> {t("people.form.email")}
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex text-muted-foreground hover:text-foreground"
                        aria-label={t("people.form.emailHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]" side="top">
                      {t("people.form.emailHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="account-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  aria-required
                  aria-invalid={Boolean(errors.email)}
                  {...register("email", {
                    required: t("people.form.emailRequired"),
                    validate: (value) =>
                      isAccountEmailFormatValid(value) ||
                      t("people.form.emailInvalid"),
                    onChange: (event) => {
                      event.target.value = event.target.value
                        .trim()
                        .toLowerCase();
                    },
                  })}
                />
                {errors.email ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="account-roleCodes">
                  <RequiredMark /> {t("people.form.roles")}
                </Label>
                <Controller
                  name="roleCodes"
                  control={control}
                  rules={{
                    validate: (value) =>
                      value.length > 0 || t("people.form.rolesRequired"),
                  }}
                  render={({ field }) => (
                    <Combobox
                      multiple
                      value={field.value}
                      options={roleOptions}
                      isLoading={rolesQuery.isPending}
                      disabled={pending}
                      placeholder={t("people.form.rolesPlaceholder")}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.roleCodes ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.roleCodes.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="account-timezone">
                  <RequiredMark /> {t("people.form.timezone")}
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
              <div className="space-y-1.5">
                <Label>{t("people.profile.field.pole")}</Label>
                <Controller
                  name="poleId"
                  control={control}
                  render={({ field }) => (
                    <PoleByDepartmentPicker
                      value={field.value}
                      onChange={field.onChange}
                      disabled={pending}
                    />
                  )}
                />
              </div>
              <div className="space-y-1.5">
                <Label><RequiredMark /> {t("people.profile.field.schedule")}</Label>
                <Controller
                  name="scheduleProfileId"
                  control={control}
                  rules={{ required: t("people.form.scheduleRequired") }}
                  render={({ field }) => (
                    <Combobox
                      value={field.value}
                      options={(schedules.data?.data ?? []).map((item) => ({
                        value: item.id,
                        label: item.name,
                      }))}
                      isLoading={schedules.isPending}
                      disabled={pending}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.scheduleProfileId ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.scheduleProfileId.message}
                  </p>
                ) : null}
              </div>
            </div>
            <DrawerFooter className="flex-row justify-end gap-2 border-t border-border">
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
