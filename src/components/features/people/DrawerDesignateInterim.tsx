"use client";

import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { PersonUserPicker } from "@/components/features/people/PersonUserPicker";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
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
import { useRoleDelegationCreate } from "@/hooks/useRoleDelegations";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

type FormValues = {
  toUserId: string | null;
  startDate: string;
  endDate: string;
  reason: string;
};

function toStartIso(date: string) {
  return `${date}T00:00:00.000Z`;
}

function toEndIso(date: string) {
  return `${date}T23:59:59.000Z`;
}

export function DrawerDesignateInterim({
  open,
  user,
  roleAssignmentId,
  onOpenChange,
}: {
  open: boolean;
  user: UserResponseDto;
  roleAssignmentId?: string;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useRoleDelegationCreate();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      toUserId: null,
      startDate: "",
      endDate: "",
      reason: "",
    },
  });

  const pending = create.isPending;

  const onSubmit = handleSubmit(async (values) => {
    if (!values.toUserId) return;
    const toastId = toast.loading(t("people.interim.creating"));
    const res = await create.mutateAsync({
      fromUserId: user.userId,
      toUserId: values.toUserId,
      ...(roleAssignmentId ? { roleAssignmentId } : {}),
      startAt: toStartIso(values.startDate),
      endAt: toEndIso(values.endDate),
      reason: values.reason.trim(),
    });
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("errors.generic")), { id: toastId });
      return;
    }
    toast.success(t("people.interim.created"), { id: toastId });
    reset();
    onOpenChange(false);
  });

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) reset();
      }}
    >
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
        <form className="flex h-full min-h-0 flex-col" onSubmit={onSubmit}>
          <DrawerHeader className="border-b border-border px-4">
            <DrawerTitle>{t("people.interim.designate")}</DrawerTitle>
            <DrawerDescription>{t("people.interim.hint")}</DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <div className="space-y-1.5">
              <Label>
                <span className="text-destructive" aria-hidden>*</span> {t("people.interim.delegate")}
              </Label>
              <Controller
                name="toUserId"
                control={control}
                rules={{ required: t("people.profile.picker.person") }}
                render={({ field }) => (
                  <PersonUserPicker
                    value={field.value}
                    onChange={field.onChange}
                    excludeUserId={user.userId}
                    disabled={pending}
                  />
                )}
              />
              {errors.toUserId ? (
                <p className="text-sm text-destructive" role="alert">{errors.toUserId.message}</p>
              ) : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>
                  <span className="text-destructive" aria-hidden>*</span> {t("people.interim.start")}
                </Label>
                <Controller
                  name="startDate"
                  control={control}
                  rules={{ required: t("people.interim.startRequired") }}
                  render={({ field }) => (
                    <DatePicker value={field.value} onChange={field.onChange} disabled={pending} />
                  )}
                />
                {errors.startDate ? (
                  <p className="text-sm text-destructive" role="alert">{errors.startDate.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label>
                  <span className="text-destructive" aria-hidden>*</span> {t("people.interim.end")}
                </Label>
                <Controller
                  name="endDate"
                  control={control}
                  rules={{ required: t("people.interim.endRequired") }}
                  render={({ field }) => (
                    <DatePicker value={field.value} onChange={field.onChange} disabled={pending} />
                  )}
                />
                {errors.endDate ? (
                  <p className="text-sm text-destructive" role="alert">{errors.endDate.message}</p>
                ) : null}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="interim-reason">
                <span className="text-destructive" aria-hidden>*</span> {t("people.interim.reason")}
              </Label>
              <Input
                id="interim-reason"
                aria-required
                {...register("reason", { required: t("people.interim.reasonRequired") })}
              />
              {errors.reason ? (
                <p className="text-sm text-destructive" role="alert">{errors.reason.message}</p>
              ) : null}
            </div>
          </div>
          <DrawerFooter className="flex-row justify-end gap-2 border-t border-border">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("people.form.cancel")}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? t("people.interim.creating") : t("people.interim.create")}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
