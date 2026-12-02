"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PolicyConditionRows } from "@/components/features/admin/access/PolicyConditionRows";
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
import {
  useAuthzPolicyCreate,
  useAuthzPolicyUpdate,
  useAuthzPolicyValidate,
  useAuthzVocabulary,
} from "@/hooks/useAuthzPolicies";
import { t } from "@/i18n/t";
import {
  emptyConditionRow,
  formConditionsToDto,
  isBroadDeny,
  policyToFormValues,
  type PolicyFormValues,
} from "@/lib/abac/policy-form";
import { policySentence } from "@/lib/abac/policy-sentence";
import { authzActionLabel, policyDisplayName } from "@/lib/abac/presentation";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import type { AuthzActionDto, PolicyDto } from "@/types/dto/authz/authz-policies.dto";

export function DrawerPolicyForm({
  open,
  action,
  policy,
  isFirstAllow,
  onOpenChange,
}: {
  open: boolean;
  action: AuthzActionDto;
  policy?: PolicyDto | null;
  isFirstAllow: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isEdit = Boolean(policy);
  const vocabularyQuery = useAuthzVocabulary(open ? action.code : "");
  const vocabulary = vocabularyQuery.data?.error ? null : vocabularyQuery.data?.data;
  const createPolicy = useAuthzPolicyCreate();
  const updatePolicy = useAuthzPolicyUpdate();
  const validatePolicy = useAuthzPolicyValidate();
  const [lineErrors, setLineErrors] = useState<Record<number, string>>({});
  const [firstAllowOpen, setFirstAllowOpen] = useState(false);
  const [broadDenyOpen, setBroadDenyOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<PolicyFormValues | null>(null);

  const form = useForm<PolicyFormValues>({
    defaultValues: policy
      ? { ...policyToFormValues(policy), name: policyDisplayName(policy) }
      : {
          name: "",
          effect: "DENY",
          message: "",
          conditions: [emptyConditionRow()],
        },
  });

  const values = form.watch();
  const pending = createPolicy.isPending || updatePolicy.isPending;

  const sentence =
    vocabulary &&
    policySentence(
      {
        effect: values.effect,
        conditions: formConditionsToDto(values.conditions, vocabulary),
      },
      vocabulary,
      {
        allow: t("admin.access.abac.effectAllow"),
        deny: t("admin.access.abac.effectDeny"),
        ifWord: t("admin.access.abac.ifWord"),
        andWord: t("admin.access.abac.andWord"),
      },
    );

  function close() {
    onOpenChange(false);
  }

  async function persist(formValues: PolicyFormValues) {
    if (!vocabulary) return;
    const conditions = formConditionsToDto(formValues.conditions, vocabulary);
    if (formValues.effect === "DENY" && conditions.length === 0) {
      toast.error(t("admin.access.form.denyNoCondition"));
      return;
    }

    const toastId = toast.loading(
      isEdit ? t("admin.access.form.updating") : t("admin.access.form.creating"),
    );
    const validated = await validatePolicy.mutateAsync({
      action: action.code,
      effect: formValues.effect,
      conditions,
      message: formValues.message.trim() || null,
    });
    if (validated.error) {
      toast.error(getApiErrorMessage(validated, t("admin.access.form.saveError")), {
        id: toastId,
      });
      return;
    }
    if (validated.data && !validated.data.ok) {
      const next: Record<number, string> = {};
      for (const issue of validated.data.issues) {
        if (issue.index >= 0) next[issue.index] = issue.message;
        else toast.error(issue.message, { id: toastId });
      }
      setLineErrors(next);
      if (validated.data.issues.some((issue) => issue.index >= 0)) {
        toast.error(t("admin.access.form.saveError"), { id: toastId });
      }
      return;
    }
    setLineErrors({});

    if (isEdit && policy) {
      const res = await updatePolicy.mutateAsync({
        id: policy.id,
        body: {
          name: formValues.name.trim(),
          effect: formValues.effect,
          conditions,
          message: formValues.message.trim() || null,
          updatedAt: policy.updatedAt,
        },
      });
      if (res.error) {
        toast.error(
          res.code === ErrorCode.RESOURCE_LOCKED
            ? t("admin.access.form.conflict")
            : getApiErrorMessage(res, t("admin.access.form.saveError")),
          { id: toastId },
        );
        return;
      }
      toast.success(t("admin.access.form.updated"), { id: toastId });
    } else {
      const res = await createPolicy.mutateAsync({
        name: formValues.name.trim(),
        action: action.code,
        effect: formValues.effect,
        conditions,
        message: formValues.message.trim() || null,
      });
      if (res.error) {
        toast.error(getApiErrorMessage(res, t("admin.access.form.saveError")), {
          id: toastId,
        });
        return;
      }
      toast.success(t("admin.access.form.created"), { id: toastId });
    }
    close();
  }

  function requestSave(formValues: PolicyFormValues) {
    if (!vocabulary) return;
    const conditions = formConditionsToDto(formValues.conditions, vocabulary);
    const creatingAllow = !isEdit && formValues.effect === "ALLOW" && isFirstAllow;
    if (creatingAllow) {
      setPendingValues(formValues);
      setFirstAllowOpen(true);
      return;
    }
    if (isBroadDeny(formValues.effect, conditions)) {
      setPendingValues(formValues);
      setBroadDenyOpen(true);
      return;
    }
    void persist(formValues);
  }

  return (
    <>
      <Drawer open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-[720px]">
          <DrawerHeader>
            <DrawerTitle>
              {isEdit ? t("admin.access.form.editTitle") : t("admin.access.form.createTitle")}
            </DrawerTitle>
            <DrawerDescription>{t("admin.access.form.createHint")}</DrawerDescription>
          </DrawerHeader>

          <form
            key={policy?.id ?? "create"}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-2"
            onSubmit={form.handleSubmit(requestSave)}
          >
            <p className="text-sm text-muted-foreground">
              {authzActionLabel(action)}
            </p>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="policy-name">{t("admin.access.form.name")}</Label>
              <Input
                id="policy-name"
                className="min-h-11"
                {...form.register("name", {
                  required: t("admin.access.form.nameRequired"),
                })}
              />
              {form.formState.errors.name ? (
                <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
              ) : null}
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="text-sm font-medium">{t("admin.access.form.effect")}</legend>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  className="min-h-11"
                  variant={values.effect === "ALLOW" ? "secondary" : "outline"}
                  onClick={() => form.setValue("effect", "ALLOW")}
                >
                  {t("admin.access.abac.effectAllow")}
                </Button>
                <Button
                  type="button"
                  className="min-h-11"
                  variant={values.effect === "DENY" ? "destructive" : "outline"}
                  onClick={() => form.setValue("effect", "DENY")}
                >
                  {t("admin.access.abac.effectDeny")}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                {values.effect === "ALLOW"
                  ? t("admin.access.form.effectAllowHint")
                  : t("admin.access.form.effectDenyHint")}
              </p>
            </fieldset>

            {vocabulary ? (
              <PolicyConditionRows
                control={form.control}
                vocabulary={vocabulary}
                lineErrors={lineErrors}
              />
            ) : (
              <p className="text-sm text-muted-foreground">{t("admin.access.abac.loading")}</p>
            )}

            {values.effect === "DENY" ? (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="policy-message">{t("admin.access.form.message")}</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button type="button" aria-label={t("admin.access.form.messageHelp")}>
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]">
                      {t("admin.access.form.messageHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="policy-message"
                  className="min-h-11"
                  {...form.register("message")}
                />
              </div>
            ) : null}

            <div
              className="rounded-md border border-border bg-muted/30 p-3 text-sm"
              aria-live="polite"
            >
              <p className="text-xs font-medium uppercase text-muted-foreground">
                {t("admin.access.form.preview")}
              </p>
              <p className="mt-1">{sentence}</p>
            </div>
          </form>

          <DrawerFooter>
            <Button type="button" variant="outline" className="min-h-11" onClick={close}>
              {t("admin.access.form.cancel")}
            </Button>
            <Button
              type="submit"
              className="min-h-11"
              disabled={pending || !vocabulary}
              onClick={form.handleSubmit(requestSave)}
            >
              {pending ? t("admin.access.form.saving") : t("admin.access.form.save")}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={firstAllowOpen}
        onOpenChange={setFirstAllowOpen}
        title={t("admin.access.form.firstAllowTitle")}
        description={t("admin.access.form.firstAllowDescription")}
        confirmLabel={t("admin.access.form.firstAllowConfirm")}
        onConfirm={() => {
          setFirstAllowOpen(false);
          if (pendingValues) void persist(pendingValues);
        }}
      />
      <ConfirmDialog
        open={broadDenyOpen}
        onOpenChange={setBroadDenyOpen}
        title={t("admin.access.form.broadDenyTitle")}
        description={t("admin.access.form.broadDenyDescription")}
        confirmLabel={t("admin.access.form.broadDenyConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setBroadDenyOpen(false);
          if (pendingValues) void persist(pendingValues);
        }}
      />
    </>
  );
}
