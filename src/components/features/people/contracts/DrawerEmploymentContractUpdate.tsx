"use client";

import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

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
import { useCan } from "@/hooks/useCan";
import { useEmploymentContractPatch } from "@/hooks/useEmploymentContracts";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { parseMoneyInput } from "@/lib/people/employment-contracts";
import type { EmploymentContractDto } from "@/types/dto/hr/employment-contracts.dto";

export function DrawerEmploymentContractUpdate({
  open,
  userId,
  contract,
  onOpenChange,
}: {
  open: boolean;
  userId: string;
  contract: EmploymentContractDto;
  onOpenChange: (open: boolean) => void;
}) {
  const patch = useEmploymentContractPatch(userId);
  const canWriteSalary = useCan(CATALOG_PERMISSION.salaryWrite);
  const { control, handleSubmit, formState: { errors } } = useForm<EmploymentContractFormValues>({
    defaultValues: {
      contractType: contract.contractType,
      startDate: contract.startDate,
      endDate: contract.endDate ?? "",
      baseSalary: contract.baseSalary != null ? String(contract.baseSalary) : "",
      allowanceAmount: contract.allowanceAmount != null ? String(contract.allowanceAmount) : "",
    },
  });
  const contractType = useWatch({ control, name: "contractType" }) ?? contract.contractType;

  const onSubmit = handleSubmit(async (values) => {
    const toastId = toast.loading(t("people.contracts.creating"));
    const res = await patch.mutateAsync({
      id: contract.id,
      body: {
        contractType: values.contractType,
        startDate: values.startDate,
        endDate: values.endDate.trim() === "" ? null : values.endDate,
        ...(canWriteSalary
          ? {
              baseSalary: parseMoneyInput(values.baseSalary) ?? null,
              allowanceAmount: parseMoneyInput(values.allowanceAmount) ?? 0,
            }
          : {}),
      },
    });
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("people.contracts.creating")), { id: toastId });
      return;
    }
    toast.success(t("people.contracts.updated"), { id: toastId });
    onOpenChange(false);
  });

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
        <form className="flex h-full min-h-0 flex-col" onSubmit={onSubmit}>
          <DrawerHeader className="border-b border-border px-4">
            <DrawerTitle>{t("people.contracts.edit")}</DrawerTitle>
          </DrawerHeader>
          <ContractFormFields
            control={control}
            errors={errors}
            contractType={contractType}
            disabled={patch.isPending}
            canWriteSalary={canWriteSalary}
          />
          <DrawerFooter className="flex-row justify-end gap-2 border-t border-border">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("people.form.cancel")}
            </Button>
            <Button type="submit" disabled={patch.isPending}>
              {patch.isPending ? t("people.form.saving") : t("people.contracts.save")}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
