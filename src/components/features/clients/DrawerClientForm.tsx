"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { PersonUserPicker } from "@/components/features/people/PersonUserPicker";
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
import { useClientCreate, useClientUpdate } from "@/hooks/useClients";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ClientDto } from "@/types/dto/clients/clients.dto";

type FormValues = {
  name: string;
  ownerId: string | null;
};

type DrawerClientFormProps = {
  open: boolean;
  client?: ClientDto | null;
  onOpenChange: (open: boolean) => void;
  onSaved?: (client: ClientDto) => void;
  onMissing?: () => void;
};

export function DrawerClientForm({
  open,
  client,
  onOpenChange,
  onSaved,
  onMissing,
}: DrawerClientFormProps) {
  const isEdit = Boolean(client);
  const create = useClientCreate();
  const update = useClientUpdate();
  const [discardOpen, setDiscardOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      name: client?.name ?? "",
      ownerId: client?.ownerId ?? null,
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
    const name = values.name.trim();
    const toastId = toast.loading(
      isEdit ? t("clients.form.updating") : t("clients.form.creating"),
    );

    if (isEdit && client) {
      const body = {
        name,
        ...(values.ownerId ? { ownerId: values.ownerId } : {}),
      };
      const res = await update.mutateAsync({ id: client.id, body });
      if (res.error || !res.data) {
        applyApiMutationError({
          res,
          toastId,
          setError,
          fallbackMessage: t("errors.clients.save"),
        });
        if (res.code === ErrorCode.RESOURCE_NOT_FOUND) {
          onMissing?.();
          close();
        }
        return;
      }
      toast.success(t("clients.updated"), { id: toastId });
      onSaved?.(res.data);
      close();
      return;
    }

    const res = await create.mutateAsync({
      name,
      ...(values.ownerId ? { ownerId: values.ownerId } : {}),
    });
    if (res.error || !res.data) {
      applyApiMutationError({
        res,
        toastId,
        setError,
        fallbackMessage: t("errors.clients.save"),
      });
      return;
    }
    toast.success(t("clients.created"), { id: toastId });
    onSaved?.(res.data);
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
            key={open ? (client?.id ?? "create") : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={onSubmit}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit ? t("clients.form.titleEdit") : t("clients.form.titleCreate")}
              </DrawerTitle>
              <DrawerDescription>
                {isEdit ? t("clients.form.hintEdit") : t("clients.form.hintCreate")}
              </DrawerDescription>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="client-name">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("clients.form.name")}
                </Label>
                <Input
                  id="client-name"
                  maxLength={200}
                  aria-required
                  aria-invalid={Boolean(errors.name)}
                  disabled={pending}
                  {...register("name", {
                    required: t("clients.form.nameRequired"),
                    validate: (value) =>
                      value.trim().length > 0 || t("clients.form.nameRequired"),
                  })}
                />
                {errors.name ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label>{t("clients.form.owner")}</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={
                          isEdit
                            ? t("clients.form.ownerHelpEdit")
                            : t("clients.form.ownerHelpCreate")
                        }
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]">
                      {isEdit
                        ? t("clients.form.ownerHelpEdit")
                        : t("clients.form.ownerHelpCreate")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Controller
                  name="ownerId"
                  control={control}
                  render={({ field }) => (
                    <PersonUserPicker
                      value={field.value}
                      onChange={field.onChange}
                      disabled={pending}
                      placeholder={t("clients.form.ownerPlaceholder")}
                    />
                  )}
                />
              </div>
            </div>

            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("clients.form.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? t("clients.form.saving")
                  : isEdit
                    ? t("clients.form.save")
                    : t("clients.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("clients.form.discardTitle")}
        description={t("clients.form.discardDescription")}
        confirmLabel={t("clients.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}