"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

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
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useExpenseDocumentCreate } from "@/hooks/useExpenses";
import { t } from "@/i18n/t";
import { expenseDocumentKindLabel } from "@/lib/finance/expense-labels";
import type { ExpenseKindDto } from "@/types/dto/finance/expenses.dto";

type FormValues = {
  kind: ExpenseKindDto;
  title: string;
};

export function DrawerExpenseDocumentForm({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const create = useExpenseDocumentCreate();
  const [discardOpen, setDiscardOpen] = useState(false);
  const kindOptions: Option[] = [
    { value: "ALREADY_PAID", label: expenseDocumentKindLabel("ALREADY_PAID") },
    { value: "TO_PAY", label: expenseDocumentKindLabel("TO_PAY") },
  ];
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: { kind: "ALREADY_PAID", title: "" },
  });

  function close() {
    onOpenChange(false);
  }

  function requestClose() {
    if (create.isPending) return;
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    close();
  }

  async function onSubmit(values: FormValues) {
    const toastId = toast.loading(t("expenses.create.creating"));
    const res = await create.mutateAsync({
      kind: values.kind,
      title: values.title.trim(),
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
    toast.success(t("expenses.create.created"), { id: toastId });
    close();
    router.push(`/finance/expenses/${res.data.id}`);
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
            key={open ? "open" : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={handleSubmit(onSubmit)}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>{t("expenses.create.pageTitle")}</DrawerTitle>
              <DrawerDescription>{t("expenses.create.pageDescription")}</DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label>
                    <span className="text-destructive" aria-hidden>
                      *
                    </span>{" "}
                    {t("expenses.create.kind")}
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex text-muted-foreground hover:text-foreground"
                        aria-label={t("expenses.create.kindHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010] max-w-xs text-pretty" side="top">
                      {t("expenses.create.kindHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Controller
                  name="kind"
                  control={control}
                  rules={{ required: t("expenses.create.kindRequired") }}
                  render={({ field }) => (
                    <Combobox
                      value={field.value}
                      options={kindOptions}
                      placeholder={t("expenses.create.kind")}
                      disabled={create.isPending}
                      popoverClassName="z-[100020]"
                      onChange={field.onChange}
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
                <Label htmlFor="document-title">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("expenses.create.title")}
                </Label>
                <Input
                  id="document-title"
                  maxLength={200}
                  aria-required
                  disabled={create.isPending}
                  {...register("title", {
                    required: t("expenses.create.titleRequired"),
                    validate: (value) =>
                      value.trim().length > 0 || t("expenses.create.titleRequired"),
                  })}
                />
                {errors.title ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.title.message}
                  </p>
                ) : null}
              </div>
            </div>
            <DrawerFooter className="flex-row gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-9 min-w-0 flex-1"
                onClick={requestClose}
              >
                {t("expenses.create.cancel")}
              </Button>
              <Button
                type="submit"
                className="h-9 min-w-0 flex-1"
                disabled={create.isPending}
              >
                {create.isPending
                  ? t("expenses.create.creating")
                  : t("expenses.create.submit")}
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
