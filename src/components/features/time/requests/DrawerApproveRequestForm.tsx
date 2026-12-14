"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { applyLeaveFormApiErrors } from "@/components/features/time/requests/leave-form-api-errors";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import { useLeaveRequestDecide } from "@/hooks/useLeaveRequests";
import { useRemoteRequestDecide } from "@/hooks/useRemoteRequests";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import {
  isBusinessDateOnOrAfter,
  isValidInclusiveBusinessDateRange,
  todayBusinessDateInTimeZone,
} from "@/lib/time";
import { parseIsoDate } from "@/lib/utils";
import { useSessionUser } from "@/store/sessionUserStore";

type ApproveTarget = {
  id: string;
  type: "LEAVE" | "REMOTE";
  startDate: string;
  endDate: string;
};

type FormValues = {
  startDate: string;
  endDate: string;
};

export function DrawerApproveRequestForm({
  open,
  onOpenChange,
  target,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  target: ApproveTarget | null;
  onSuccess?: () => void;
}) {
  const session = useSessionUser();
  const todayYmd = todayBusinessDateInTimeZone(session?.timezone ?? "UTC");
  const startMinDate = parseIsoDate(todayYmd);
  const leaveDecide = useLeaveRequestDecide(target?.type === "LEAVE" ? target.id : "");
  const remoteDecide = useRemoteRequestDecide(
    target?.type === "REMOTE" ? target.id : "",
  );

  const {
    control,
    handleSubmit,
    reset,
    setError,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      startDate: target?.startDate ?? "",
      endDate: target?.endDate ?? "",
    },
    values: target
      ? { startDate: target.startDate, endDate: target.endDate }
      : undefined,
  });

  const watchedStart = useWatch({ control, name: "startDate" });
  const pending = leaveDecide.isPending || remoteDecide.isPending;
  const endRequired = target?.type === "LEAVE";

  async function onSubmit(values: FormValues) {
    if (!target) return;
    const toastId = toast.loading(t("leave.decision.approving"));
    const body = {
      decision: "APPROVED" as const,
      startDate: values.startDate,
      endDate: values.endDate,
    };

    const res =
      target.type === "LEAVE"
        ? await leaveDecide.mutateAsync(body)
        : await remoteDecide.mutateAsync(body);

    if (res.error) {
      if (target.type === "LEAVE") {
        applyLeaveFormApiErrors(res, setError, toastId);
        return;
      }
      applyApiMutationError({
        res,
        setError,
        toastId,
        fallbackMessage: t("leave.decision.approving"),
      });
      return;
    }

    toast.success(t("leave.decision.approved"), { id: toastId });
    reset();
    onOpenChange(false);
    onSuccess?.();
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
        <form className="flex h-full min-h-0 flex-col" onSubmit={handleSubmit(onSubmit)}>
          <DrawerHeader className="border-b border-border px-4">
            <DrawerTitle>{t("leave.decision.approveTitle")}</DrawerTitle>
          </DrawerHeader>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <p className="text-sm text-muted-foreground">
              {t("leave.decision.approveAdjustDates")}
            </p>

            <div className="space-y-1.5">
              <Label htmlFor="approve-start">
                <span className="text-destructive" aria-hidden>
                  *
                </span>{" "}
                {t("leave.form.start")}
              </Label>
              <Controller
                name="startDate"
                control={control}
                rules={{
                  required: t("leave.form.startRequired"),
                  validate: (value) =>
                    isBusinessDateOnOrAfter(value, todayYmd) ||
                    t("leave.form.startNotPast"),
                }}
                render={({ field }) => (
                  <DatePicker
                    id="approve-start"
                    value={field.value}
                    minDate={startMinDate}
                    clearable={false}
                    onChange={(value) => {
                      field.onChange(value);
                      const end = getValues("endDate");
                      if (
                        value &&
                        end &&
                        !isValidInclusiveBusinessDateRange(value, end)
                      ) {
                        setValue("endDate", "", { shouldValidate: true });
                      }
                    }}
                  />
                )}
              />
              {errors.startDate ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.startDate.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="approve-end">
                {endRequired ? (
                  <>
                    <span className="text-destructive" aria-hidden>
                      *
                    </span>{" "}
                  </>
                ) : null}
                {t("leave.form.end")}
              </Label>
              <Controller
                name="endDate"
                control={control}
                rules={{
                  validate: (value, values) => {
                    if (endRequired && !value) {
                      return t("leave.form.endRequired");
                    }
                    if (
                      value &&
                      values.startDate &&
                      !isValidInclusiveBusinessDateRange(values.startDate, value)
                    ) {
                      return t("leave.form.endNotBeforeStart");
                    }
                    return true;
                  },
                }}
                render={({ field }) => (
                  <DatePicker
                    id="approve-end"
                    value={field.value}
                    minDate={parseIsoDate(watchedStart) ?? startMinDate}
                    onChange={field.onChange}
                    clearable={!endRequired}
                  />
                )}
              />
              {errors.endDate ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.endDate.message}
                </p>
              ) : null}
            </div>
          </div>

          <DrawerFooter className="flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              {t("leave.requests.cancel")}
            </Button>
            <Button type="submit" disabled={pending || !target}>
              {t("leave.requests.approve")}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}