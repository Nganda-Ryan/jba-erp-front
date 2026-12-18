"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import {
  ContractFilePicker,
} from "@/components/features/people/contracts/ContractFilePicker";
import {
  ContractFormFields,
  type EmploymentContractFormValues,
} from "@/components/features/people/contracts/ContractFormFields";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { uploadAttachmentAction } from "@/actions/attachments.actions";
import { useCan } from "@/hooks/useCan";
import { useEmploymentContractCreate } from "@/hooks/useEmploymentContracts";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { parseMoneyInput } from "@/lib/people/employment-contracts";
import { ATTACHMENT_ENTITY_TYPE_EMPLOYEE_CONTRACT } from "@/lib/storage/attachment-entity-types";

const DEFAULTS: EmploymentContractFormValues = {
  contractType: "CDI",
  startDate: "",
  endDate: "",
  baseSalary: "",
  allowanceAmount: "",
};

function EmploymentContractCreateForm({
  userId,
  onClose,
}: {
  userId: string;
  onClose: () => void;
}) {
  const create = useEmploymentContractCreate(userId);
  const canWriteSalary = useCan(CATALOG_PERMISSION.salaryWrite);
  const [file, setFile] = useState<File | null>(null);
  const { control, handleSubmit, formState: { errors } } = useForm<EmploymentContractFormValues>({
    defaultValues: DEFAULTS,
  });
  const contractType = useWatch({ control, name: "contractType" }) ?? "CDI";

  const onSubmit = handleSubmit(async (values) => {
    const toastId = toast.loading(t("people.contracts.creating"));
    const body = {
      contractType: values.contractType,
      startDate: values.startDate,
      endDate: values.endDate.trim() === "" ? null : values.endDate,
      ...(canWriteSalary
        ? {
            baseSalary: parseMoneyInput(values.baseSalary),
            allowanceAmount: parseMoneyInput(values.allowanceAmount) ?? 0,
          }
        : {}),
    };
    const res = await create.mutateAsync(body);
    if (res.error || !res.data) {
      toast.error(getApiErrorMessage(res, t("people.contracts.creating")), { id: toastId });
      return;
    }
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      const uploaded = await uploadAttachmentAction(
        ATTACHMENT_ENTITY_TYPE_EMPLOYEE_CONTRACT,
        res.data.id,
        file.name,
        formData,
      );
      if (uploaded.error) {
        toast.error(getApiErrorMessage(uploaded, t("people.contracts.created")), { id: toastId });
        onClose();
        return;
      }
    }
    toast.success(t("people.contracts.created"), { id: toastId });
    onClose();
  });

  return (
    <form className="flex h-full min-h-0 flex-col" onSubmit={onSubmit}>
      <DrawerHeader className="border-b border-border px-4">
        <DrawerTitle>{t("people.contracts.new")}</DrawerTitle>
      </DrawerHeader>
      <ContractFormFields
        control={control}
        errors={errors}
        contractType={contractType}
        disabled={create.isPending}
        canWriteSalary={canWriteSalary}
      >
        <ContractFilePicker file={file} onFileChange={setFile} disabled={create.isPending} />
      </ContractFormFields>
      <DrawerFooter className="flex-row justify-end gap-2 border-t border-border">
        <Button type="button" variant="outline" onClick={onClose}>
          {t("people.form.cancel")}
        </Button>
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? t("people.form.saving") : t("people.contracts.save")}
        </Button>
      </DrawerFooter>
    </form>
  );
}

export function DrawerEmploymentContractCreate({
  open,
  userId,
  onOpenChange,
}: {
  open: boolean;
  userId: string;
  onOpenChange: (open: boolean) => void;
}) {
  function close() {
    onOpenChange(false);
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
        {open ? <EmploymentContractCreateForm userId={userId} onClose={close} /> : null}
      </DrawerContent>
    </Drawer>
  );
}