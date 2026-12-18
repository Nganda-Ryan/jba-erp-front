"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleHelp } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useActiveCashoutTypes } from "@/hooks/useCashoutTypes";
import { useExpenseCreate, useExpenseUpdate } from "@/hooks/useExpenses";
import { t } from "@/i18n/t";
import {
  expenseDateBounds,
  isExpenseDateAllowed,
} from "@/lib/finance/expense-date-rules";
import { expenseKindLabel } from "@/lib/finance/expense-labels";
import type {
  ExpenseDto,
  ExpenseKindDto,
} from "@/types/dto/finance/expenses.dto";

type FormValues = {
  kind: ExpenseKindDto;
  cashoutTypeId: string;
  label: string;
  amount: string;
  expenseDate: string;
};

type DrawerExpenseFormProps = {
  open: boolean;
  expense?: ExpenseDto | null;
  onOpenChange: (open: boolean) => void;
  onCreated?: (expense: ExpenseDto) => void;
};

export function DrawerExpenseForm({
  open,
  expense,
  onOpenChange,
  onCreated,
}: DrawerExpenseFormProps) {
  const isEdit = Boolean(expense);
  const router = useRouter();
  const create = useExpenseCreate();
  const update = useExpenseUpdate();
  const [discardOpen, setDiscardOpen] = useState(false);
  const typesQuery = useActiveCashoutTypes(open);
  const types = typesQuery.data?.error ? [] : (typesQuery.data?.data ?? []);
  const typeOptions: Option[] = types.map((type) => ({
    value: type.id,
    label: type.name,
  }));
  if (expense && !types.some((type) => type.id === expense.cashoutTypeId)) {
    typeOptions.push({
      value: expense.cashoutTypeId,
      label: `${expense.cashoutTypeName} ${t("expenses.form.cashoutTypeInactive")}`,
    });
  }
  const kindOptions: Option[] = [
    { value: "ALREADY_PAID", label: expenseKindLabel("ALREADY_PAID") },
    { value: "TO_PAY", label: expenseKindLabel("TO_PAY") },
  ];

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    getValues,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      kind: expense?.kind ?? "ALREADY_PAID",
      cashoutTypeId: expense?.cashoutTypeId ?? "",
      label: expense?.label ?? "",
      amount: expense ? String(expense.amount) : "",
      expenseDate: expense?.expenseDate ?? "",
    },
  });
  const kind = useWatch({ control, name: "kind" }) ?? expense?.kind ?? "ALREADY_PAID";
  const dateBounds = expenseDateBounds(kind);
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

  async function onSubmit(values: FormValues) {
    const toastId = toast.loading(
      isEdit ? t("expenses.form.saving") : t("expenses.form.creating"),
    );
    const amount = Number(values.amount);
    if (isEdit && expense) {
      const res = await update.mutateAsync({
        id: expense.id,
        body: {
          cashoutTypeId: values.cashoutTypeId,
          label: values.label.trim(),
          amount,
          expenseDate: values.expenseDate,
        },
      });
      if (res.error || !res.data) {
        applyApiMutationError({
          res,
          toastId,
          setError,
          router,
          fallbackMessage: t("errors.expenses.save"),
        });
        return;
      }
      toast.success(t("expenses.form.updated"), { id: toastId });
      close();
      return;
    }
    const res = await create.mutateAsync({
      kind: values.kind,
      cashoutTypeId: values.cashoutTypeId,
      label: values.label.trim(),
      amount,
      expenseDate: values.expenseDate,
    });
    if (res.error || !res.data) {
      applyApiMutationError({
        res,
        toastId,
        setError,
        router,
        fallbackMessage: t("errors.expenses.save"),
      });
      return;
    }
    toast.success(t("expenses.form.created"), { id: toastId });
    onCreated?.(res.data);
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
            key={open ? (expense?.id ?? "create") : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={handleSubmit(onSubmit)}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit
                  ? t("expenses.form.editTitle")
                  : t("expenses.form.createTitle")}
              </DrawerTitle>
              <DrawerDescription>
                {isEdit
                  ? t("expenses.form.editHint")
                  : t("expenses.form.createHint")}
              </DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label>
                    <span className="text-destructive" aria-hidden>
                      *
                    </span>{" "}
                    {t("expenses.form.kind")}
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex text-muted-foreground hover:text-foreground"
                        aria-label={t("expenses.form.kindHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      className="z-[100010] max-w-xs text-pretty"
                      side="top"
                    >
                      {t("expenses.form.kindHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Controller
                  name="kind"
                  control={control}
                  rules={{ required: t("expenses.form.kindRequired") }}
                  render={({ field }) => (
                    <Combobox
                      value={field.value}
                      options={kindOptions}
                      placeholder={t("expenses.form.kindPlaceholder")}
                      disabled={isEdit || pending}
                      popoverClassName="z-[100020]"
                      onChange={(value) => {
                        const nextKind = value as ExpenseKindDto;
                        field.onChange(nextKind);
                        const currentDate = getValues("expenseDate");
                        if (
                          currentDate &&
                          !isExpenseDateAllowed(nextKind, currentDate)
                        ) {
                          setValue("expenseDate", "", { shouldValidate: true });
                        }
                      }}
                    />
                  )}
                />
                {errors.kind ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.kind.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label>
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("expenses.form.cashoutType")}
                </Label>
                <Controller
                  name="cashoutTypeId"
                  control={control}
                  rules={{
                    required: t("expenses.form.cashoutTypeRequired"),
                  }}
                  render={({ field }) => (
                    <Combobox
                      value={field.value}
                      options={typeOptions}
                      placeholder={t("expenses.form.cashoutTypePlaceholder")}
                      disabled={pending}
                      isLoading={typesQuery.isPending}
                      popoverClassName="z-[100020]"
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.cashoutTypeId ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.cashoutTypeId.message}
                  </p>
                ) : typeOptions.length === 0 && !typesQuery.isPending ? (
                  <p className="text-sm text-muted-foreground">
                    {t("expenses.form.cashoutTypeEmpty")}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="expense-label">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("expenses.form.label")}
                </Label>
                <Input
                  id="expense-label"
                  maxLength={200}
                  aria-required
                  aria-invalid={Boolean(errors.label)}
                  disabled={pending}
                  {...register("label", {
                    required: t("expenses.form.labelRequired"),
                    validate: (value) =>
                      value.trim().length > 0 ||
                      t("expenses.form.labelRequired"),
                  })}
                />
                {errors.label ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.label.message}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="expense-amount">
                    <span className="text-destructive" aria-hidden>
                      *
                    </span>{" "}
                    {t("expenses.form.amount")}
                  </Label>
                  <Input
                    id="expense-amount"
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    aria-required
                    aria-invalid={Boolean(errors.amount)}
                    disabled={pending}
                    {...register("amount", {
                      required: t("expenses.form.amountRequired"),
                      validate: (value) => {
                        const parsed = Number(value);
                        return (
                          (Number.isInteger(parsed) && parsed > 0) ||
                          t("expenses.form.amountInvalid")
                        );
                      },
                    })}
                  />
                  {errors.amount ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.amount.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label>
                    <span className="text-destructive" aria-hidden>
                      *
                    </span>{" "}
                    {t("expenses.form.expenseDate")}
                  </Label>
                  <Controller
                    name="expenseDate"
                    control={control}
                    rules={{
                      required: t("expenses.form.expenseDateRequired"),
                      validate: (value) => {
                        if (!isExpenseDateAllowed(kind, value)) {
                          return kind === "ALREADY_PAID"
                            ? t("expenses.form.expenseDateReimbursementOnly")
                            : t("expenses.form.expenseDateAdvanceOnly");
                        }
                        return true;
                      },
                    }}
                    render={({ field }) => (
                      <DatePicker
                        id="expense-date"
                        value={field.value}
                        onChange={field.onChange}
                        disabled={pending}
                        clearable={false}
                        minDate={dateBounds.minDate}
                        maxDate={dateBounds.maxDate}
                      />
                    )}
                  />
                  {errors.expenseDate ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.expenseDate.message}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("expenses.form.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? isEdit
                    ? t("expenses.form.saving")
                    : t("expenses.form.creating")
                  : isEdit
                    ? t("expenses.form.save")
                    : t("expenses.form.create")}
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
