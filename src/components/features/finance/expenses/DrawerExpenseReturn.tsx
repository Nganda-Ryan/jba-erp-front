"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useExpenseLineReturn } from "@/hooks/useExpenses";
import { t } from "@/i18n/t";

type FormValues = { reason: string };

export function DrawerExpenseReturn({
  open,
  expenseId,
  onOpenChange,
}: {
  open: boolean;
  expenseId: string;
  onOpenChange: (open: boolean) => void;
}) {
  const sendBack = useExpenseLineReturn();
  const [discardOpen, setDiscardOpen] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({ defaultValues: { reason: "" } });

  function close() {
    onOpenChange(false);
  }

  function requestClose() {
    if (sendBack.isPending) return;
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    close();
  }

  async function onSubmit(values: FormValues) {
    const toastId = toast.loading(t("expenses.toast.lineReturning"));
    const res = await sendBack.mutateAsync({
      id: expenseId,
      body: { reason: values.reason.trim() },
    });
    if (res.error || !res.data) {
      applyApiMutationError({
        res,
        toastId,
        setError,
        fallbackMessage: t("errors.expenses.transition"),
      });
      return;
    }
    toast.success(t("expenses.toast.lineReturned"), { id: toastId });
    close();
  }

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
            key={open ? expenseId : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={handleSubmit(onSubmit)}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>{t("expenses.confirm.returnLineTitle")}</DrawerTitle>
              <DrawerDescription>
                {t("expenses.confirm.returnLineDescription")}
              </DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="return-reason">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("expenses.detail.returnReason")}
                </Label>
                <Input
                  id="return-reason"
                  maxLength={500}
                  aria-required
                  disabled={sendBack.isPending}
                  {...register("reason", {
                    required: t("expenses.detail.returnReasonRequired"),
                    validate: (value) =>
                      value.trim().length > 0 ||
                      t("expenses.detail.returnReasonRequired"),
                  })}
                />
                {errors.reason ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.reason.message}
                  </p>
                ) : null}
              </div>
            </div>
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("expenses.form.cancel")}
              </Button>
              <Button type="submit" disabled={sendBack.isPending}>
                {t("expenses.detail.returnLine")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("expenses.form.discardTitle")}
        description={t("expenses.form.discardDescription")}
        confirmLabel={t("expenses.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}
