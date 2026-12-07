"use client";

import type { ReactNode } from "react";
import {
  Controller,
  type Control,
  type FieldErrors,
} from "react-hook-form";

import { Combobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "@/i18n/t";
import {
  contractNeedsBaseSalary,
  contractNeedsEndDate,
  EMPLOYMENT_CONTRACT_TYPE_OPTIONS,
} from "@/lib/people/employment-contracts";
import type { EmploymentContractTypeDto } from "@/types/dto/hr/employment-contracts.dto";

export type EmploymentContractFormValues = {
  contractType: EmploymentContractTypeDto;
  startDate: string;
  endDate: string;
  baseSalary: string;
  allowanceAmount: string;
};

export function ContractFormFields({
  control,
  errors,
  contractType,
  disabled,
  canWriteSalary,
  children,
}: {
  control: Control<EmploymentContractFormValues>;
  errors: FieldErrors<EmploymentContractFormValues>;
  contractType: EmploymentContractTypeDto;
  disabled: boolean;
  canWriteSalary: boolean;
  children?: ReactNode;
}) {
  const endRequired = contractNeedsEndDate(contractType);
  const salaryRequired = contractNeedsBaseSalary(contractType);

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
      <div className="space-y-1.5">
        <Label>
          <span className="text-destructive" aria-hidden>
            *
          </span>{" "}
          {t("people.contracts.type")}
        </Label>
        <Controller
          name="contractType"
          control={control}
          rules={{ required: t("people.contracts.typeRequired") }}
          render={({ field }) => (
            <Combobox
              value={field.value}
              options={EMPLOYMENT_CONTRACT_TYPE_OPTIONS}
              disabled={disabled}
              popoverClassName="z-[100020]"
              onChange={(value) =>
                field.onChange((value as EmploymentContractTypeDto) ?? "CDI")
              }
            />
          )}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>
            <span className="text-destructive" aria-hidden>
              *
            </span>{" "}
            {t("people.contracts.start")}
          </Label>
          <Controller
            name="startDate"
            control={control}
            rules={{ required: t("people.contracts.startRequired") }}
            render={({ field }) => (
              <DatePicker value={field.value} onChange={field.onChange} disabled={disabled} />
            )}
          />
          {errors.startDate ? (
            <p className="text-sm text-destructive" role="alert">
              {errors.startDate.message}
            </p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label>
            {endRequired ? (
              <span className="text-destructive" aria-hidden>
                *
              </span>
            ) : null}{" "}
            {t("people.contracts.end")}
          </Label>
          <Controller
            name="endDate"
            control={control}
            rules={{
              validate: (value) =>
                !endRequired || value.trim().length > 0 || t("people.contracts.endRequired"),
            }}
            render={({ field }) => (
              <DatePicker value={field.value} onChange={field.onChange} disabled={disabled} />
            )}
          />
          {errors.endDate ? (
            <p className="text-sm text-destructive" role="alert">
              {errors.endDate.message}
            </p>
          ) : null}
        </div>
      </div>

      {canWriteSalary ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="contract-salary">
              {salaryRequired ? (
                <span className="text-destructive" aria-hidden>
                  *
                </span>
              ) : null}{" "}
              {t("people.contracts.salary")}
            </Label>
            <Controller
              name="baseSalary"
              control={control}
              rules={{
                validate: (value) =>
                  !salaryRequired ||
                  Number(value.replace(",", ".")) > 0 ||
                  t("people.contracts.salaryRequired"),
              }}
              render={({ field }) => (
                <Input
                  id="contract-salary"
                  inputMode="decimal"
                  disabled={disabled}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.baseSalary ? (
              <p className="text-sm text-destructive" role="alert">
                {errors.baseSalary.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contract-allowance">{t("people.contracts.allowance")}</Label>
            <Controller
              name="allowanceAmount"
              control={control}
              render={({ field }) => (
                <Input
                  id="contract-allowance"
                  inputMode="decimal"
                  disabled={disabled}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </div>
      ) : null}

      {children}
    </div>
  );
}