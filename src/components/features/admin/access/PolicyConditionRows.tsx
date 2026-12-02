"use client";

import type { ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Control } from "react-hook-form";
import { Controller, useFieldArray, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "@/i18n/t";
import { emptyConditionRow, type PolicyFormValues } from "@/lib/abac/policy-form";
import { readableAttributeLabel } from "@/lib/abac/policy-sentence";
import type { AuthzVocabularyDto } from "@/types/dto/authz/authz-policies.dto";

export function PolicyConditionRows({
  control,
  vocabulary,
  disabled,
  lineErrors,
}: {
  control: Control<PolicyFormValues>;
  vocabulary: AuthzVocabularyDto;
  disabled?: boolean;
  lineErrors: Record<number, string>;
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "conditions",
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <Label>{t("admin.access.form.conditions")}</Label>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className="min-h-11"
          onClick={() => append(emptyConditionRow())}
        >
          <Plus size={16} aria-hidden />
          {t("admin.access.form.addCondition")}
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        {t("admin.access.form.conditionsHint")}
      </p>
      <ul className="space-y-3">
        {fields.map((field, index) => (
          <li key={field.id}>
            <ConditionRow
              control={control}
              index={index}
              vocabulary={vocabulary}
              disabled={disabled}
              error={lineErrors[index]}
              canRemove={fields.length > 1}
              onRemove={() => remove(index)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ConditionRow({
  control,
  index,
  vocabulary,
  disabled,
  error,
  canRemove,
  onRemove,
}: {
  control: Control<PolicyFormValues>;
  index: number;
  vocabulary: AuthzVocabularyDto;
  disabled?: boolean;
  error?: string;
  canRemove: boolean;
  onRemove: () => void;
}) {
  const left = useWatch({ control, name: `conditions.${index}.left` });
  const rightKind = useWatch({ control, name: `conditions.${index}.rightKind` });
  const leftAttr = vocabulary.attributes.find((item) => item.code === left);
  const operators = vocabulary.operators.filter((item) =>
    leftAttr ? item.dataTypes.includes(leftAttr.dataType) : true,
  );
  const sameTypeAttributes = vocabulary.attributes.filter(
    (item) => item.dataType === leftAttr?.dataType && item.code !== left,
  );

  return (
    <div className="rounded-md border border-border p-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr]">
        <Controller
          name={`conditions.${index}.left`}
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <FieldBlock label={t("admin.access.form.attribute")}>
              <Combobox
                options={vocabulary.attributes.map((item) => ({
                  value: item.code,
                  label: `${t(`admin.access.form.source.${item.source}`)} · ${readableAttributeLabel(
                    item.code,
                    item.label,
                  )}`,
                }))}
                value={field.value}
                onChange={field.onChange}
                disabled={disabled}
                placeholder={t("admin.access.form.attribute")}
              />
            </FieldBlock>
          )}
        />
        <Controller
          name={`conditions.${index}.op`}
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <FieldBlock label={t("admin.access.form.operator")}>
              <Combobox
                options={operators.map((item) => ({
                  value: item.code,
                  label: item.label,
                }))}
                value={field.value}
                onChange={field.onChange}
                disabled={disabled || !left}
                placeholder={t("admin.access.form.operator")}
              />
            </FieldBlock>
          )}
        />
      </div>

      <div className="mt-3 flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Controller
            name={`conditions.${index}.rightKind`}
            control={control}
            render={({ field }) => (
              <>
                <Button
                  type="button"
                  variant={field.value === "attribute" ? "default" : "outline"}
                  className="min-h-11"
                  disabled={disabled}
                  onClick={() => field.onChange("attribute")}
                >
                  {t("admin.access.form.valueAttribute")}
                </Button>
                <Button
                  type="button"
                  variant={field.value === "literal" ? "default" : "outline"}
                  className="min-h-11"
                  disabled={disabled}
                  onClick={() => field.onChange("literal")}
                >
                  {t("admin.access.form.valueLiteral")}
                </Button>
              </>
            )}
          />
        </div>

        {rightKind === "attribute" ? (
          <Controller
            name={`conditions.${index}.rightAttribute`}
            control={control}
            rules={{ required: rightKind === "attribute" }}
            render={({ field }) => (
              <Combobox
                options={sameTypeAttributes.map((item) => ({
                  value: item.code,
                  label: `${t(`admin.access.form.source.${item.source}`)} · ${readableAttributeLabel(
                    item.code,
                    item.label,
                  )}`,
                }))}
                value={field.value}
                onChange={field.onChange}
                disabled={disabled || !left}
                placeholder={t("admin.access.form.value")}
              />
            )}
          />
        ) : leftAttr?.dataType === "BOOLEAN" ? (
          <Controller
            name={`conditions.${index}.rightLiteral`}
            control={control}
            render={({ field }) => (
              <Combobox
                options={[
                  { value: "true", label: "oui" },
                  { value: "false", label: "non" },
                ]}
                value={field.value}
                onChange={field.onChange}
                disabled={disabled}
                placeholder={t("admin.access.form.value")}
              />
            )}
          />
        ) : (
          <Controller
            name={`conditions.${index}.rightLiteral`}
            control={control}
            render={({ field }) => (
              <Input
                className="min-h-11"
                value={field.value}
                onChange={field.onChange}
                disabled={disabled}
                type={leftAttr?.dataType === "NUMBER" ? "number" : leftAttr?.dataType === "DATE" ? "date" : "text"}
                aria-label={t("admin.access.form.value")}
              />
            )}
          />
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : (
          <span />
        )}
        {canRemove ? (
          <Button
            type="button"
            variant="ghost"
            className="min-h-11 min-w-11 text-destructive"
            aria-label={t("admin.access.form.removeCondition")}
            disabled={disabled}
            onClick={onRemove}
          >
            <Trash2 size={16} aria-hidden />
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function FieldBlock({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
