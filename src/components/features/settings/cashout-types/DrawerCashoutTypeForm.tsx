"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import {
  useCashoutTypeCreate,
  useCashoutTypeUpdate,
} from "@/hooks/useCashoutTypes";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { CashoutTypeDto } from "@/types/dto/finance/cashout-types.dto";

type FormValues = {
  code: string;
  name: string;
  description: string;
  isActive: boolean;
};

type DrawerCashoutTypeFormProps = {
  open: boolean;
  cashoutType?: CashoutTypeDto | null;
  onOpenChange: (open: boolean) => void;
};

const CODE_PATTERN = /^[A-Za-z][A-Za-z0-9_]{1,49}$/;

export function DrawerCashoutTypeForm({
  open,
  cashoutType,
  onOpenChange,
}: DrawerCashoutTypeFormProps) {
  const isEdit = Boolean(cashoutType);
  const create = useCashoutTypeCreate();
  const update = useCashoutTypeUpdate();
  const [discardOpen, setDiscardOpen] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      code: cashoutType?.code ?? "",
      name: cashoutType?.name ?? "",
      description: cashoutType?.description ?? "",
      isActive: cashoutType?.isActive ?? true,
    },
  });
  const pending = create.isPending || update.isPending;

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
    const description = values.description.trim();
    const toastId = toast.loading(
      isEdit
        ? t("cashoutTypes.form.saving")
        : t("cashoutTypes.form.creating"),
    );
    const body = {
      code: values.code.trim().toUpperCase(),
      name: values.name.trim(),
      description: description.length > 0 ? description : null,
      isActive: values.isActive,
    };
    const res =
      isEdit && cashoutType
        ? await update.mutateAsync({ id: cashoutType.id, body })
        : await create.mutateAsync(body);
    if (res.error || !res.data) {
      if (res.code === ErrorCode.RESOURCE_ALREADY_EXISTS) {
        toast.dismiss(toastId);
        setError("code", { message: t("errors.cashoutTypes.codeTaken") });
        return;
      }
      applyApiMutationError({
        res,
        toastId,
        setError,
        fallbackMessage: t("errors.cashoutTypes.save"),
      });
      return;
    }
    toast.success(
      isEdit ? t("cashoutTypes.updated") : t("cashoutTypes.created"),
      { id: toastId },
    );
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
            key={open ? (cashoutType?.id ?? "create") : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={onSubmit}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit
                  ? t("cashoutTypes.form.editTitle")
                  : t("cashoutTypes.form.createTitle")}
              </DrawerTitle>
              <DrawerDescription>
                {isEdit
                  ? t("cashoutTypes.form.editHint")
                  : t("cashoutTypes.form.createHint")}
              </DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="cashout-type-code">
                    <span className="text-destructive" aria-hidden>
                      *
                    </span>{" "}
                    {t("cashoutTypes.form.code")}
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={t("cashoutTypes.form.codeHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]">
                      {t("cashoutTypes.form.codeHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="cashout-type-code"
                  maxLength={50}
                  aria-required
                  aria-invalid={Boolean(errors.code)}
                  disabled={pending}
                  {...register("code", {
                    required: t("cashoutTypes.form.codeRequired"),
                    validate: (value) => {
                      const code = value.trim();
                      if (code.length === 0) {
                        return t("cashoutTypes.form.codeRequired");
                      }
                      return (
                        CODE_PATTERN.test(code) ||
                        t("cashoutTypes.form.codeInvalid")
                      );
                    },
                  })}
                />
                {errors.code ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.code.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cashout-type-name">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("cashoutTypes.form.name")}
                </Label>
                <Input
                  id="cashout-type-name"
                  maxLength={100}
                  aria-required
                  aria-invalid={Boolean(errors.name)}
                  disabled={pending}
                  {...register("name", {
                    required: t("cashoutTypes.form.nameRequired"),
                    validate: (value) =>
                      value.trim().length > 0 ||
                      t("cashoutTypes.form.nameRequired"),
                  })}
                />
                {errors.name ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cashout-type-description">
                  {t("cashoutTypes.form.description")}
                </Label>
                <textarea
                  id="cashout-type-description"
                  maxLength={500}
                  rows={3}
                  disabled={pending}
                  className="w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30"
                  {...register("description")}
                />
              </div>
              <label className="flex items-start gap-2 rounded-md border border-border px-3 py-2 text-sm">
                <Controller
                  name="isActive"
                  control={control}
                  render={({ field }) => (
                    <input
                      type="checkbox"
                      className="mt-1 size-4 accent-primary"
                      checked={field.value}
                      disabled={pending}
                      onChange={(event) => field.onChange(event.target.checked)}
                    />
                  )}
                />
                <span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    {t("cashoutTypes.form.active")}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label={t("cashoutTypes.form.activeHelp")}
                        >
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-[100010]">
                        {t("cashoutTypes.form.activeHelp")}
                      </TooltipContent>
                    </Tooltip>
                  </span>
                </span>
              </label>
            </div>
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("cashoutTypes.form.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? isEdit
                    ? t("cashoutTypes.form.saving")
                    : t("cashoutTypes.form.creating")
                  : isEdit
                    ? t("cashoutTypes.form.save")
                    : t("cashoutTypes.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("cashoutTypes.form.discardTitle")}
        description={t("cashoutTypes.form.discardDescription")}
        confirmLabel={t("cashoutTypes.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}
