"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { ExpenseAttachmentsSection } from "@/components/features/finance/expenses/ExpenseAttachmentsSection";
import { ExpenseLineProofField } from "@/components/features/finance/expenses/ExpenseLineProofField";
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
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useAttachmentUploadTo } from "@/hooks/useAttachments";
import { useActiveCashoutTypes } from "@/hooks/useCashoutTypes";
import { useExpenseLineCreate, useExpenseLineUpdate } from "@/hooks/useExpenses";
import { t } from "@/i18n/t";
import {
  expenseDateBounds,
  isExpenseDateAllowed,
} from "@/lib/finance/expense-date-rules";
import { ATTACHMENT_ENTITY_TYPE_EXPENSE } from "@/lib/storage/attachment-entity-types";
import type {
  ExpenseDocumentDetailDto,
  ExpenseDto,
} from "@/types/dto/finance/expenses.dto";

type FormValues = {
  cashoutTypeId: string;
  label: string;
  description: string;
  quotedAmount: string;
  actualAmount: string;
  expenseDate: string;
};

function uniqueProofFileName(file: File, used: Set<string>): string {
  const base = file.name.trim().slice(0, 100) || "preuve";
  if (!used.has(base)) {
    used.add(base);
    return base;
  }
  let index = 2;
  let candidate = `${base.slice(0, 90)}-${index}`;
  while (used.has(candidate)) {
    index += 1;
    candidate = `${base.slice(0, 90)}-${index}`;
  }
  used.add(candidate);
  return candidate;
}

export function DrawerExpenseLineForm({
  open,
  document,
  expense,
  onOpenChange,
}: {
  open: boolean;
  document: ExpenseDocumentDetailDto;
  expense?: ExpenseDto | null;
  onOpenChange: (open: boolean) => void;
}) {
  const isEdit = Boolean(expense);
  const create = useExpenseLineCreate();
  const update = useExpenseLineUpdate();
  const uploadProof = useAttachmentUploadTo();
  const [discardOpen, setDiscardOpen] = useState(false);
  const [proofFiles, setProofFiles] = useState<File[]>([]);
  const [proofError, setProofError] = useState<string | null>(null);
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
  const disbursed = Boolean(document.disbursedAt);
  const showActual = document.kind === "TO_PAY" && disbursed;
  const proofRequiredOnCreate = !isEdit && document.kind === "ALREADY_PAID";
  const dateBounds = expenseDateBounds(document.kind, disbursed);
  const pending = create.isPending || update.isPending || uploadProof.isPending;

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      cashoutTypeId: expense?.cashoutTypeId ?? "",
      label: expense?.label ?? "",
      description: expense?.description ?? "",
      quotedAmount: expense ? String(expense.quotedAmount) : "",
      actualAmount: expense?.actualAmount != null ? String(expense.actualAmount) : "",
      expenseDate: expense?.expenseDate ?? "",
    },
  });

  function close() {
    onOpenChange(false);
  }

  function requestClose() {
    if (pending) return;
    if (isDirty || proofFiles.length > 0) {
      setDiscardOpen(true);
      return;
    }
    close();
  }

  async function onSubmit(values: FormValues) {
    if (proofRequiredOnCreate && proofFiles.length === 0) {
      setProofError(t("expenses.form.proofRequired"));
      return;
    }
    setProofError(null);
    const toastId = toast.loading(
      isEdit ? t("expenses.form.saving") : t("expenses.form.creating"),
    );
    const actualAmount = showActual ? Number(values.actualAmount) : undefined;
    const quotedAmount = showActual && !isEdit ? Number(values.actualAmount) : Number(values.quotedAmount);
    const description = values.description.trim();
    if (isEdit && expense) {
      const res = await update.mutateAsync({
        id: expense.id,
        body: {
          cashoutTypeId: values.cashoutTypeId,
          label: values.label.trim(),
          description: description.length > 0 ? description : null,
          quotedAmount,
          expenseDate: values.expenseDate,
          ...(actualAmount !== undefined ? { actualAmount } : {}),
        },
      });
      if (res.error || !res.data) {
        applyApiMutationError({
          res,
          toastId,
          setError,
          fallbackMessage: t("errors.expenses.save"),
        });
        return;
      }
      toast.success(t("expenses.form.updated"), { id: toastId });
      close();
      return;
    }
    const res = await create.mutateAsync({
      documentId: document.id,
      body: {
        cashoutTypeId: values.cashoutTypeId,
        label: values.label.trim(),
        ...(description.length > 0 ? { description } : {}),
        quotedAmount,
        expenseDate: values.expenseDate,
        ...(actualAmount !== undefined ? { actualAmount } : {}),
      },
    });
    if (res.error || !res.data) {
      applyApiMutationError({
        res,
        toastId,
        setError,
        fallbackMessage: t("errors.expenses.save"),
      });
      return;
    }
    const usedNames = new Set<string>();
    let uploadFailed = false;
    for (const file of proofFiles) {
      const uploadRes = await uploadProof.mutateAsync({
        entityType: ATTACHMENT_ENTITY_TYPE_EXPENSE,
        entityId: res.data.id,
        fileName: uniqueProofFileName(file, usedNames),
        file,
      });
      if (uploadRes.error) uploadFailed = true;
    }
    if (uploadFailed) {
      toast.warning(t("expenses.form.proofUploadFailed"), { id: toastId });
    } else {
      toast.success(t("expenses.form.created"), { id: toastId });
    }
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
                <Label>
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("expenses.form.cashoutType")}
                </Label>
                <Controller
                  name="cashoutTypeId"
                  control={control}
                  rules={{ required: t("expenses.form.cashoutTypeRequired") }}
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
                  disabled={pending}
                  {...register("label", {
                    required: t("expenses.form.labelRequired"),
                    validate: (value) =>
                      value.trim().length > 0 || t("expenses.form.labelRequired"),
                  })}
                />
                {errors.label ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.label.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="expense-description">
                  {t("expenses.form.description")}
                </Label>
                <textarea
                  id="expense-description"
                  maxLength={2000}
                  rows={3}
                  disabled={pending}
                  className="w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30"
                  {...register("description")}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {showActual && !isEdit ? null : (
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
                      disabled={pending || showActual}
                      {...register("quotedAmount", {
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
                    {errors.quotedAmount ? (
                      <p className="text-sm text-destructive" role="alert">
                        {errors.quotedAmount.message}
                      </p>
                    ) : null}
                  </div>
                )}
                {showActual ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="expense-actual">
                      <span className="text-destructive" aria-hidden>
                        *
                      </span>{" "}
                      {t("expenses.form.actualAmount")}
                    </Label>
                    <Input
                      id="expense-actual"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      aria-required
                      disabled={pending}
                      {...register("actualAmount", {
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
                    {errors.actualAmount ? (
                      <p className="text-sm text-destructive" role="alert">
                        {errors.actualAmount.message}
                      </p>
                    ) : null}
                  </div>
                ) : null}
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
                        if (!isExpenseDateAllowed(document.kind, value, disbursed)) {
                          if (document.kind === "ALREADY_PAID") {
                            return t("expenses.form.expenseDateReimbursementOnly");
                          }
                          return disbursed
                            ? t("expenses.form.expenseDateActualOnly")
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
              {isEdit && expense ? (
                <ExpenseAttachmentsSection
                  expenseId={expense.id}
                  canManage={expense.abilities.canManageAttachments}
                  title={t("expenses.form.proof")}
                />
              ) : (
                <ExpenseLineProofField
                  files={proofFiles}
                  disabled={pending}
                  required={proofRequiredOnCreate}
                  error={proofError ?? undefined}
                  onFilesChange={(files) => {
                    setProofFiles(files);
                    if (files.length > 0) setProofError(null);
                  }}
                />
              )}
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
