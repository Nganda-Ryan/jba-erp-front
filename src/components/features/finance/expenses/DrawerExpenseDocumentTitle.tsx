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
import { useExpenseDocumentUpdate } from "@/hooks/useExpenses";
import { t } from "@/i18n/t";

type FormValues = { title: string };

export function DrawerExpenseDocumentTitle({
  open,
  documentId,
  title,
  onOpenChange,
}: {
  open: boolean;
  documentId: string;
  title: string;
  onOpenChange: (open: boolean) => void;
}) {
  const update = useExpenseDocumentUpdate();
  const [discardOpen, setDiscardOpen] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({ defaultValues: { title } });

  function close() {
    onOpenChange(false);
  }

  function requestClose() {
    if (update.isPending) return;
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    close();
  }

  async function onSubmit(values: FormValues) {
    const toastId = toast.loading(t("expenses.form.saving"));
    const res = await update.mutateAsync({
      id: documentId,
      body: { title: values.title.trim() },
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
    toast.success(t("expenses.detail.titleUpdated"), { id: toastId });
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
            key={open ? documentId : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={handleSubmit(onSubmit)}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>{t("expenses.detail.editTitle")}</DrawerTitle>
              <DrawerDescription>{t("expenses.detail.editTitleHint")}</DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="document-edit-title">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("expenses.create.title")}
                </Label>
                <Input
                  id="document-edit-title"
                  maxLength={200}
                  aria-required
                  disabled={update.isPending}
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
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("expenses.form.cancel")}
              </Button>
              <Button type="submit" disabled={update.isPending}>
                {update.isPending ? t("expenses.form.saving") : t("expenses.form.save")}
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
