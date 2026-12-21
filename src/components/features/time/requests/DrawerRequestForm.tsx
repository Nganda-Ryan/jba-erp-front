"use client";

import { useState } from "react";
import {
  Controller,
  useForm,
  useWatch,
  type Control,
} from "react-hook-form";
import { CircleHelp } from "lucide-react";
import { toast } from "sonner";

import {
  AbsenceDeclareSubjectField,
  type AbsenceSubjectFormValues,
} from "@/components/features/time/requests/AbsenceDeclareSubjectField";
import { AbsenceJustificationFileField } from "@/components/features/time/requests/AbsenceJustificationFileField";
import { applyAbsenceFormApiErrors } from "@/components/features/time/requests/absence-form-api-errors";
import { applyLeaveFormApiErrors } from "@/components/features/time/requests/leave-form-api-errors";
import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Drawer,
  DrawerContent,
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
import { useAbsenceCreate } from "@/hooks/useAbsences";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import {
  useLeaveRequestCreate,
  useLeaveRequestUpdate,
} from "@/hooks/useLeaveRequests";
import { useProjectList } from "@/hooks/useProjects";
import { useRemoteRequestCreate } from "@/hooks/useRemoteRequests";
import { t } from "@/i18n/t";
import {
  canDeclareAbsenceForAnyUser,
  isRegieCollaborator,
} from "@/lib/absence/absence-actions";
import { isAllowedAbsenceJustificationFile } from "@/lib/absence/justification-file";
import { uploadAbsenceJustificationAfterCreate } from "@/lib/absence/upload-justification-after-create";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import {
  compareBusinessDates,
  isBusinessDateOnOrAfter,
  isValidInclusiveBusinessDateRange,
  todayBusinessDateInTimeZone,
} from "@/lib/time";
import { isHhMm, parseHhMm } from "@/lib/time/hhmm";
import { parseIsoDate } from "@/lib/utils";
import { useEffectivePermissions } from "@/hooks/useMyPermissions";
import { useSessionRoles, useSessionUser } from "@/store/sessionUserStore";
import type { LeaveRequestDto } from "@/types/dto/leave/leave-requests.dto";
import type { ProjectDto } from "@/types/dto/projects/projects.dto";
import {
  REQUEST_TYPES,
  type RequestTypeDto,
} from "@/types/dto/requests/requests.dto";

type FormValues = {
  requestType: RequestTypeDto;
  subjectUserId: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  projectId: string;
};

function clockValue(value: string): string {
  return value.trim().slice(0, 5);
}

function distinctPmProjects(
  items: ProjectDto[],
  userId: string,
): ProjectDto[] {
  const byPm = new Map<string, ProjectDto>();
  for (const project of items) {
    if (project.pmUserId === userId) continue;
    if (!byPm.has(project.pmUserId)) byPm.set(project.pmUserId, project);
  }
  return [...byPm.values()];
}

function requestTypeLabel(type: RequestTypeDto): string {
  if (type === "LEAVE") return t("leave.requests.typeLeave");
  if (type === "ABSENCE") return t("leave.requests.typeAbsence");
  return t("leave.requests.typeRemote");
}

export function DrawerRequestForm({
  open,
  onOpenChange,
  presenceDeadline,
  workStart,
  workEnd,
  defaultType,
  editing,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  presenceDeadline: string;
  workStart: string;
  workEnd: string;
  defaultType: RequestTypeDto;
  editing: LeaveRequestDto | null;
}) {
  const session = useSessionUser();
  const roles = useSessionRoles();
  const permissions = useEffectivePermissions();
  const isEdit = Boolean(editing);
  const todayYmd = todayBusinessDateInTimeZone(session?.timezone ?? "UTC");
  const startMinYmd =
    isEdit && editing && compareBusinessDates(editing.startDate, todayYmd) < 0
      ? editing.startDate
      : todayYmd;
  const startMinDate = parseIsoDate(startMinYmd);
  const leaveCreate = useLeaveRequestCreate();
  const leaveUpdate = useLeaveRequestUpdate(editing?.id ?? "");
  const absenceCreate = useAbsenceCreate();
  const remoteCreate = useRemoteRequestCreate();
  const projectsQuery = useProjectList(
    { limit: 100, orderBy: "name", order: "ASC", mine: true },
    open && !isEdit,
  );
  const [discardOpen, setDiscardOpen] = useState(false);
  const [justificationFile, setJustificationFile] = useState<File | undefined>();
  const [justificationFieldKey, setJustificationFieldKey] = useState(0);
  const showRegieHelp = isRegieCollaborator(roles);

  const typeOptions: Option[] = REQUEST_TYPES.map((value) => ({
    value,
    label: requestTypeLabel(value),
  }));

  const {
    control,
    handleSubmit,
    reset,
    setError,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      requestType: editing ? "LEAVE" : defaultType,
      subjectUserId: session?.userId ?? "",
      startDate: editing?.startDate ?? "",
      endDate: editing?.endDate ?? "",
      startTime: workStart,
      endTime: workEnd,
      projectId: "",
    },
  });

  const requestType = useWatch({ control, name: "requestType" });
  const startDate = useWatch({ control, name: "startDate" });
  const memberships =
    projectsQuery.data?.error || !projectsQuery.data?.data
      ? []
      : projectsQuery.data.data.items;
  const pmChoices = distinctPmProjects(
    memberships,
    session?.userId ?? "",
  );
  const needsProject = !isEdit && pmChoices.length > 1;
  const pending =
    leaveCreate.isPending ||
    leaveUpdate.isPending ||
    absenceCreate.isPending ||
    remoteCreate.isPending;

  function close() {
    onOpenChange(false);
    reset();
    setJustificationFile(undefined);
    setJustificationFieldKey((key) => key + 1);
  }

  function requestClose() {
    if (pending) return;
    if (isDirty || justificationFile) {
      setDiscardOpen(true);
      return;
    }
    close();
  }

  const onSubmit = handleSubmit(async (values) => {
    if (!isBusinessDateOnOrAfter(values.startDate, startMinYmd)) {
      setError("startDate", { message: t("leave.form.startNotPast") });
      return;
    }
    if (
      !isValidInclusiveBusinessDateRange(values.startDate, values.endDate)
    ) {
      setError("endDate", { message: t("leave.form.endNotBeforeStart") });
      return;
    }

    if (isEdit && editing) {
      const toastId = toast.loading(t("leave.form.updating"));
      const res = await leaveUpdate.mutateAsync({
        startDate: values.startDate,
        endDate: values.endDate,
      });
      if (res.error) {
        applyLeaveFormApiErrors(res, setError, toastId);
        return;
      }
      toast.success(t("leave.form.updated"), { id: toastId });
      close();
      return;
    }

    if (needsProject && !values.projectId) {
      setError("projectId", { message: t("leave.form.projectRequired") });
      return;
    }
    const projectId = needsProject ? values.projectId : undefined;

    if (values.requestType === "LEAVE") {
      const toastId = toast.loading(t("leave.form.creating"));
      const res = await leaveCreate.mutateAsync({
        startDate: values.startDate,
        endDate: values.endDate,
        ...(projectId ? { projectId } : {}),
      });
      if (res.error) {
        applyLeaveFormApiErrors(res, setError, toastId);
        return;
      }
      toast.success(t("leave.form.created"), { id: toastId });
      close();
      return;
    }

    if (values.requestType === "ABSENCE") {
      const startClock = clockValue(values.startTime);
      const endClock = clockValue(values.endTime);
      const absenceEndDate = values.endDate || values.startDate;
      if (!isHhMm(startClock)) {
        setError("startTime", { message: t("absence.form.startTimeRequired") });
        return;
      }
      if (!isHhMm(endClock)) {
        setError("endTime", { message: t("absence.form.endTimeRequired") });
        return;
      }
      if (
        values.startDate === absenceEndDate &&
        parseHhMm(endClock)! <= parseHhMm(startClock)!
      ) {
        setError("endTime", { message: t("absence.form.endTimeAfterStart") });
        return;
      }
      if (
        justificationFile &&
        !isAllowedAbsenceJustificationFile(justificationFile)
      ) {
        toast.error(t("absence.form.justificationInvalid"));
        return;
      }
      const toastId = toast.loading(t("absence.form.creating"));
      const userId =
        values.subjectUserId && values.subjectUserId !== session?.userId
          ? values.subjectUserId
          : undefined;
      const absenceUserId = userId ?? session?.userId ?? "";
      const res = await absenceCreate.mutateAsync({
        startDate: values.startDate,
        startTime: clockValue(values.startTime),
        endTime: clockValue(values.endTime),
        ...(values.endDate ? { endDate: values.endDate } : {}),
        ...(userId ? { userId } : {}),
        ...(projectId ? { projectId } : {}),
      });
      if (res.error) {
        applyAbsenceFormApiErrors(res, setError, toastId);
        return;
      }
      const notified = res.data?.notifiedOnTime;
      let uploadFailed = false;
      if (
        justificationFile &&
        res.data?.id &&
        (absenceUserId === session?.userId ||
          canDeclareAbsenceForAnyUser(permissions))
      ) {
        toast.loading(t("absence.detail.uploading"), { id: toastId });
        const uploadRes = await uploadAbsenceJustificationAfterCreate(
          res.data.id,
          justificationFile,
        );
        uploadFailed = Boolean(uploadRes.error);
      }
      if (uploadFailed) {
        toast.warning(t("absence.form.createdUploadFailed"), { id: toastId });
      } else {
        toast.success(
          notified === true
            ? t("absence.form.createdNotified")
            : notified === false
              ? t("absence.form.createdUnnotified")
              : t("absence.form.created"),
          { id: toastId },
        );
      }
      close();
      return;
    }

    const toastId = toast.loading(t("remote.form.creating"));
    const res = await remoteCreate.mutateAsync({
      startDate: values.startDate,
      ...(values.endDate ? { endDate: values.endDate } : {}),
      ...(projectId ? { projectId } : {}),
    });
    if (res.error) {
      if (res.code === ErrorCode.DATE_ORDER_INVALID) {
        setError("endDate", { message: t("errors.VAL_1302") });
        toast.dismiss(toastId);
        return;
      }
      applyApiMutationError({
        res,
        setError,
        toastId,
        fallbackMessage: t("remote.form.ruleViolation"),
        onDomainError: (error) => {
          if (error.code !== "PERM_1205") return false;
          toast.error(t("remote.form.suspended"), { id: toastId });
          return true;
        },
      });
      return;
    }
    toast.success(t("remote.form.created"), { id: toastId });
    close();
  });

  const startHelp =
    requestType === "LEAVE"
      ? t("leave.form.startNotPast")
      : requestType === "ABSENCE"
        ? t("absence.form.deadlineHelp", undefined, {
            deadline: presenceDeadline || "09:45",
          })
        : null;
  const endHelp =
    requestType === "REMOTE"
      ? t("remote.form.endHelp")
      : requestType === "ABSENCE"
        ? t("absence.form.endHelp")
        : null;
  const endRequired = isEdit || requestType === "LEAVE";

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(next) => {
          if (!next) requestClose();
        }}
      >
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
          <form className="flex h-full min-h-0 flex-col" onSubmit={onSubmit}>
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit ? t("leave.form.editTitle") : t("leave.requests.new")}
              </DrawerTitle>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="request-type">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("leave.form.type")}
                </Label>
                <Controller
                  name="requestType"
                  control={control}
                  rules={{ required: t("leave.form.typeRequired") }}
                  render={({ field }) => (
                    <Combobox
                      value={field.value}
                      options={typeOptions}
                      disabled={isEdit}
                      className="w-full"
                      onChange={(value) =>
                        field.onChange((value || "LEAVE") as RequestTypeDto)
                      }
                    />
                  )}
                />
                {errors.requestType ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.requestType.message}
                  </p>
                ) : null}
              </div>

              {requestType === "ABSENCE" && !isEdit ? (
                <AbsenceDeclareSubjectField
                  control={
                    control as unknown as Control<AbsenceSubjectFormValues>
                  }
                  subjectUserIdError={errors.subjectUserId?.message}
                />
              ) : null}

              {needsProject ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="request-project">
                      <span className="text-destructive" aria-hidden>
                        *
                      </span>{" "}
                      {t("leave.form.project")}
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label={t("leave.form.projectHelp")}
                        >
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-[100010]">
                        {t("leave.form.projectHelp")}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Controller
                    name="projectId"
                    control={control}
                    rules={{
                      validate: (value) =>
                        !needsProject ||
                        Boolean(value) ||
                        t("leave.form.projectRequired"),
                    }}
                    render={({ field }) => (
                      <Combobox
                        value={field.value}
                        options={pmChoices.map((project) => ({
                          value: project.id,
                          label: project.name,
                        }))}
                        className="w-full"
                        onChange={(value) => field.onChange(value ?? "")}
                      />
                    )}
                  />
                  {errors.projectId ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.projectId.message}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="request-start">
                    <span className="text-destructive" aria-hidden>
                      *
                    </span>{" "}
                    {t("leave.form.start")}
                  </Label>
                  {startHelp ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button type="button" aria-label={startHelp}>
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-[100010]">
                        {startHelp}
                      </TooltipContent>
                    </Tooltip>
                  ) : null}
                  {requestType === "ABSENCE" && showRegieHelp ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label={t("absence.form.regieHelp")}
                        >
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-[100010]">
                        {t("absence.form.regieHelp")}
                      </TooltipContent>
                    </Tooltip>
                  ) : null}
                </div>
                <Controller
                  name="startDate"
                  control={control}
                  rules={{
                    required: t("leave.form.startRequired"),
                    validate: (value) =>
                      isBusinessDateOnOrAfter(value, startMinYmd) ||
                      t("leave.form.startNotPast"),
                  }}
                  render={({ field }) => (
                    <DatePicker
                      id="request-start"
                      value={field.value}
                      minDate={startMinDate}
                      clearable={false}
                      onChange={(value) => {
                        field.onChange(value);
                        const end = getValues("endDate");
                        if (
                          value &&
                          end &&
                          !isValidInclusiveBusinessDateRange(value, end)
                        ) {
                          setValue("endDate", "", { shouldValidate: true });
                        }
                      }}
                    />
                  )}
                />
                {errors.startDate ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.startDate.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="request-end">
                    {endRequired ? (
                      <>
                        <span className="text-destructive" aria-hidden>
                          *
                        </span>{" "}
                      </>
                    ) : null}
                    {t("leave.form.end")}
                  </Label>
                  {endHelp ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button type="button" aria-label={endHelp}>
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-[100010]">
                        {endHelp}
                      </TooltipContent>
                    </Tooltip>
                  ) : null}
                </div>
                <Controller
                  name="endDate"
                  control={control}
                  rules={{
                    validate: (value, values) => {
                      if (values.requestType === "LEAVE" && !value) {
                        return t("leave.form.endRequired");
                      }
                      if (
                        value &&
                        values.startDate &&
                        !isValidInclusiveBusinessDateRange(
                          values.startDate,
                          value,
                        )
                      ) {
                        return t("leave.form.endNotBeforeStart");
                      }
                      return true;
                    },
                  }}
                  render={({ field }) => (
                    <DatePicker
                      id="request-end"
                      value={field.value}
                      minDate={parseIsoDate(startDate) ?? startMinDate}
                      onChange={field.onChange}
                      clearable={!endRequired}
                    />
                  )}
                />
                {errors.endDate ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.endDate.message}
                  </p>
                ) : null}
              </div>

              {requestType === "ABSENCE" && !isEdit ? (
                <>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <Label htmlFor="request-absence-start-time">
                        <span className="text-destructive" aria-hidden>
                          *
                        </span>{" "}
                        {t("absence.form.startTime")}
                      </Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            aria-label={t("absence.form.timeHelp")}
                          >
                            <CircleHelp size={14} aria-hidden />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent className="z-[100010]">
                          {t("absence.form.timeHelp")}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Controller
                      name="startTime"
                      control={control}
                      rules={{
                        validate: (value, values) => {
                          if (values.requestType !== "ABSENCE") return true;
                          return (
                            isHhMm(clockValue(value)) ||
                            t("absence.form.startTimeRequired")
                          );
                        },
                      }}
                      render={({ field }) => (
                        <Input
                          id="request-absence-start-time"
                          type="time"
                          aria-required
                          aria-invalid={Boolean(errors.startTime)}
                          value={field.value}
                          onChange={(event) =>
                            field.onChange(clockValue(event.target.value))
                          }
                        />
                      )}
                    />
                    {errors.startTime ? (
                      <p className="text-sm text-destructive" role="alert">
                        {errors.startTime.message}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="request-absence-end-time">
                      <span className="text-destructive" aria-hidden>
                        *
                      </span>{" "}
                      {t("absence.form.endTime")}
                    </Label>
                    <Controller
                      name="endTime"
                      control={control}
                      rules={{
                        validate: (value, values) => {
                          if (values.requestType !== "ABSENCE") return true;
                          const endClock = clockValue(value);
                          if (!isHhMm(endClock)) {
                            return t("absence.form.endTimeRequired");
                          }
                          const startClock = clockValue(values.startTime);
                          const absenceEndDate =
                            values.endDate || values.startDate;
                          if (
                            values.startDate &&
                            values.startDate === absenceEndDate &&
                            isHhMm(startClock) &&
                            parseHhMm(endClock)! <= parseHhMm(startClock)!
                          ) {
                            return t("absence.form.endTimeAfterStart");
                          }
                          return true;
                        },
                      }}
                      render={({ field }) => (
                        <Input
                          id="request-absence-end-time"
                          type="time"
                          aria-required
                          aria-invalid={Boolean(errors.endTime)}
                          value={field.value}
                          onChange={(event) =>
                            field.onChange(clockValue(event.target.value))
                          }
                        />
                      )}
                    />
                    {errors.endTime ? (
                      <p className="text-sm text-destructive" role="alert">
                        {errors.endTime.message}
                      </p>
                    ) : null}
                  </div>
                </>
              ) : null}

              {requestType === "ABSENCE" && !isEdit ? (
                <AbsenceJustificationFileField
                  key={justificationFieldKey}
                  id="request-absence-justification"
                  disabled={pending}
                  onChange={setJustificationFile}
                />
              ) : null}
            </div>

            <DrawerFooter className="flex-row justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={requestClose}
              >
                {t("leave.requests.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {isEdit
                  ? t("leave.form.save")
                  : requestType === "ABSENCE"
                    ? t("absence.form.create")
                    : t("leave.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("leave.form.discardTitle")}
        description={t("leave.form.discardDescription")}
        confirmLabel={t("leave.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}
