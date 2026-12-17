"use client";

import { CircleHelp, Home } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Can } from "@/components/auth/Can";
import { DetailCard } from "@/components/cards/detail-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useOrgConfigurationUpdate,
  useOrgConfigurations,
} from "@/hooks/useOrgConfigurations";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ROLE } from "@/lib/rbac/roles";
import { ORG_CONFIGURATION_CODE_REMOTE_MAX_DAYS_PER_WEEK } from "@/types/dto/organization/org-configuration.dto";

const CONFIG_WRITE_ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT] as const;
const FORM_ID = "remote-work-configuration-form";

type FormValues = {
  valueInt: number;
};

function RemoteWorkConfigurationSkeleton() {
  return (
    <DetailCard title={t("configuration.remote.sectionTitle")} icon={Home}>
      <div className="space-y-3 py-1">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-9 w-24" />
      </div>
    </DetailCard>
  );
}

export function RemoteWorkConfigurationSection() {
  const listQuery = useOrgConfigurations();
  const update = useOrgConfigurationUpdate(
    ORG_CONFIGURATION_CODE_REMOTE_MAX_DAYS_PER_WEEK,
  );

  const remoteConfig = listQuery.data?.data?.find(
    (row) => row.code === ORG_CONFIGURATION_CODE_REMOTE_MAX_DAYS_PER_WEEK,
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: { valueInt: remoteConfig?.valueInt ?? 2 },
  });

  useEffect(() => {
    if (remoteConfig?.valueInt !== null && remoteConfig?.valueInt !== undefined) {
      reset({ valueInt: remoteConfig.valueInt });
    }
  }, [remoteConfig?.valueInt, remoteConfig?.updatedAt, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const toastId = toast.loading(t("configuration.remote.saving"));
    const res = await update.mutateAsync({ valueInt: values.valueInt });
    if (res.error || !res.data) {
      toast.error(
        getApiErrorMessage(res, t("configuration.remote.saveError")),
        { id: toastId },
      );
      return;
    }
    toast.success(t("configuration.remote.saved"), { id: toastId });
    reset({ valueInt: res.data.valueInt ?? values.valueInt });
  });

  if (listQuery.isPending) {
    return (
      <div role="status" aria-label={t("configuration.loading")}>
        <RemoteWorkConfigurationSkeleton />
      </div>
    );
  }

  if (listQuery.data?.error || !listQuery.data?.data) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {getApiErrorMessage(listQuery.data, t("configuration.loadError"))}
      </p>
    );
  }

  if (!remoteConfig) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        {t("configuration.remote.missing")}
      </p>
    );
  }

  return (
    <DetailCard
      title={t("configuration.remote.sectionTitle")}
      icon={Home}
      action={
        <Can rolesAny={CONFIG_WRITE_ROLES}>
          <Button
            type="submit"
            form={FORM_ID}
            size="sm"
            disabled={!isDirty || update.isPending}
          >
            {update.isPending
              ? t("configuration.remote.saving")
              : t("configuration.remote.save")}
          </Button>
        </Can>
      }
    >
      <Can
        rolesAny={CONFIG_WRITE_ROLES}
        fallback={
          <p className="py-1 text-sm font-medium tabular-nums">
            {remoteConfig.valueInt ?? t("schedules.profiles.detail.none")}
          </p>
        }
      >
        <form
          id={FORM_ID}
          className="max-w-md space-y-3 py-1"
          onSubmit={onSubmit}
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Label htmlFor="remote-max-days-week">
                <span className="text-destructive" aria-hidden>
                  *
                </span>{" "}
                {t("configuration.remote.maxDaysPerWeek")}
              </Label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className="text-muted-foreground"
                    aria-label={t("configuration.remote.maxDaysHelp")}
                  >
                    <CircleHelp size={14} aria-hidden />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  {t("configuration.remote.maxDaysHelp")}
                </TooltipContent>
              </Tooltip>
            </div>
            <Input
              id="remote-max-days-week"
              type="number"
              min={0}
              max={5}
              step={1}
              inputMode="numeric"
              aria-required
              aria-invalid={Boolean(errors.valueInt)}
              disabled={update.isPending}
              className="w-24"
              {...register("valueInt", {
                required: t("configuration.remote.maxDaysRequired"),
                valueAsNumber: true,
                min: {
                  value: 0,
                  message: t("configuration.remote.maxDaysRange"),
                },
                max: {
                  value: 5,
                  message: t("configuration.remote.maxDaysRange"),
                },
              })}
            />
            {errors.valueInt ? (
              <p className="text-xs text-destructive" role="alert">
                {errors.valueInt.message}
              </p>
            ) : null}
          </div>
        </form>
      </Can>
    </DetailCard>
  );
}