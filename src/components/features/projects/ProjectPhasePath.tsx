"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Columns3,
  ClipboardList,
  Eye,
  Files,
  LayoutList,
  Loader2,
  Paperclip,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { DrawerProjectTaskForm } from "@/components/features/projects/DrawerProjectTaskForm";
import {
  GatePathTasksPanel,
  GatePathTasksUnavailable,
  type GateTasksViewMode,
} from "@/components/features/projects/GatePathTasksPanel";
import { SidenavLayout, type SidenavItem } from "@/components/layout/SidenavLayout";
import { GenericDocumentUploader } from "@/components/storage/GenericDocumentUploader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAttachmentDelete,
  useAttachmentList,
  useAttachmentSignedUrl,
} from "@/hooks/useAttachments";
import {
  useProjectGateValidate,
  useProjectPhaseChange,
  useProjectPhaseRequirements,
} from "@/hooks/useProjects";
import { useGateTasks } from "@/hooks/useTasks";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { gateTypeToValidateOnAdvance } from "@/lib/projects/phase-advance-gate";
import {
  normalizeProjectPhase,
  projectNextPhase,
  projectPhaseIndex,
  projectGateTypeLabel,
  projectPhaseLabel,
  projectPhaseRequiredDocumentLabel,
} from "@/lib/projects/project-format";
import { LEGACY_PROJECT_FILE_NAME_LABEL_KEYS } from "@/lib/storage/attachment-entity-types";
import {
  ATTACHMENT_ENTITY_TYPE_PROJECT_PHASE_GATE,
  PROJECT_GATE_ATTACHMENT_ENTITY_TYPES,
  projectGateAttachmentEntityType,
} from "@/lib/storage/attachment-entity-types";
import { openAttachmentFile } from "@/lib/storage/open-attachment-file";
import { cn } from "@/lib/utils";
import type { AttachmentDto } from "@/types/dto/attachments/attachments.dto";
import {
  type ProjectGateDto,
  type ProjectGateTypeDto,
  type ProjectPhaseRequirementCodeDto,
  type ProjectPhaseRequirementDto,
  type ProjectPhaseRequirementsDto,
} from "@/types/dto/projects/project-gates.dto";
import {
  PROJECT_PHASES,
  type ProjectPhaseDto,
} from "@/types/dto/projects/projects.dto";

type PhaseStepStatus = "completed" | "current" | "next" | "future";
type GateDetailTab = "resources" | "tasks";

const PATH_PHASE_QUERY_KEY = "pathPhase";
const PATH_PANE_QUERY_KEY = "pathPane";

function normalizePathPane(value: string | null): GateDetailTab {
  return value === "tasks" ? "tasks" : "resources";
}

function pathPhaseFromQuery(value: string | null): ProjectPhaseDto | null {
  if (!value) return null;
  const phase = normalizeProjectPhase(value);
  if (phase && PROJECT_PHASES.includes(phase)) return phase;
  return null;
}

type ProjectPhasePathProps = {
  projectId: string;
  phase: string | null;
  canWrite: boolean;
  /** Persists step + Ressources/Tâches pane in `?pathPhase=&pathPane=` (project detail). */
  syncSearchParams?: boolean;
  initialStep?: "current" | "next";
};

type AttachmentUploadTarget = {
  entityType: string;
  entityId: string;
  entityTypesWithoutDocumentType: readonly string[];
  fileNameOverride?: string;
  allowCustomFileName?: boolean;
  ariaLabel: string;
};

function documentRequirements(
  items: ProjectPhaseRequirementDto[],
): ProjectPhaseRequirementDto[] {
  return items.filter((requirement) => requirement.code !== "GATE_VALIDATED");
}

function documentRequirementsSatisfied(items: ProjectPhaseRequirementDto[]): boolean {
  return documentRequirements(items).every((requirement) => requirement.satisfied);
}

/** Logical slot API for the mandatory gate proof (see core-api `SIGNED_DOCUMENT_SLOT`). */
const GATE_REQUIRED_PROOF_FILE_NAME = "SIGNED_DOCUMENT";

function gateUploadTargetBase(gate: ProjectGateDto) {
  return {
    entityType: projectGateAttachmentEntityType(gate.gateType),
    entityId: gate.id,
    entityTypesWithoutDocumentType: PROJECT_GATE_ATTACHMENT_ENTITY_TYPES,
  };
}

function gateSlotTarget(
  gate: ProjectGateDto,
  fileName: string,
  ariaLabel: AttachmentUploadTarget["ariaLabel"],
): AttachmentUploadTarget {
  return {
    ...gateUploadTargetBase(gate),
    allowCustomFileName: false,
    fileNameOverride: fileName,
    ariaLabel,
  };
}

/** Required proof: `fileName` = libellé métier du jalon (pas le nom du fichier déposé). */
function gateRequiredProofTarget(
  gate: ProjectGateDto,
  code: ProjectPhaseRequirementCodeDto,
  ariaLabel: AttachmentUploadTarget["ariaLabel"],
): AttachmentUploadTarget {
  return gateSlotTarget(
    gate,
    projectPhaseRequiredDocumentLabel(code, gate.gateType),
    ariaLabel,
  );
}

/** Extra gate documents: user-chosen `fileName`, same entity as the gate. */
function gateAdditionalDocumentTarget(gate: ProjectGateDto): AttachmentUploadTarget {
  return {
    ...gateUploadTargetBase(gate),
    allowCustomFileName: true,
    ariaLabel: "projects.phasePath.attachGateExtraAria",
  };
}

/** Phase proofs are stored on the gate row (`PROJECT_GATE.<type>` + `project_gates.id`), not on PROJECT. */
function attachmentTargetForRequirement(
  code: ProjectPhaseRequirementCodeDto,
  options: {
    gate: ProjectGateDto | null;
  },
): AttachmentUploadTarget | null {
  if (options.gate == null) return null;
  if (code === "CONTRACT_SIGNED") {
    return gateRequiredProofTarget(
      options.gate,
      code,
      "projects.phasePath.attachContractAria",
    );
  }
  if (code === "SIGNED_DOCUMENT") {
    return gateRequiredProofTarget(
      options.gate,
      code,
      "projects.phasePath.attachGateDocumentAria",
    );
  }
  return null;
}

function isRequiredProofAttachment(
  attachment: AttachmentDto,
  gate: ProjectGateDto | null,
  proofItems: ProjectPhaseRequirementDto[],
): boolean {
  if (attachment.fileName === GATE_REQUIRED_PROOF_FILE_NAME) return true;
  if (gate?.requiredDocuments.some((slot) => slot.fileName === attachment.fileName)) {
    return true;
  }
  if (gate == null || proofItems.length === 0) return false;
  const expectedNames = new Set(
    proofItems.map((requirement) =>
      projectPhaseRequiredDocumentLabel(requirement.code, gate.gateType),
    ),
  );
  return expectedNames.has(attachment.fileName);
}

function findRequiredProofAttachment(
  items: AttachmentDto[],
  gate: ProjectGateDto | null,
  proofItems: ProjectPhaseRequirementDto[],
): AttachmentDto | null {
  return items.find((item) => isRequiredProofAttachment(item, gate, proofItems)) ?? null;
}

function attachmentForProofRequirement(
  items: AttachmentDto[],
  gate: ProjectGateDto | null,
  requirement: ProjectPhaseRequirementDto,
): AttachmentDto | null {
  if (gate == null) return null;
  const expectedFileName = projectPhaseRequiredDocumentLabel(requirement.code, gate.gateType);
  const bySlot = items.find((item) => item.fileName === expectedFileName);
  if (bySlot) return bySlot;
  return findRequiredProofAttachment(items, gate, [requirement]);
}

function gateAttachmentListLabel(attachment: AttachmentDto): string {
  const legacyKey = LEGACY_PROJECT_FILE_NAME_LABEL_KEYS[attachment.fileName];
  if (legacyKey) return t(legacyKey);
  const logical = attachment.fileName.trim();
  if (logical && logical !== GATE_REQUIRED_PROOF_FILE_NAME && logical !== "SIGNED") {
    return logical;
  }
  if (attachment.originalFilename.trim()) return attachment.originalFilename;
  return attachment.fileName;
}

function requiredDocumentRowTitle(
  requirement: ProjectPhaseRequirementDto,
  gateType: ProjectGateTypeDto | null,
): string {
  return projectPhaseRequiredDocumentLabel(requirement.code, gateType);
}

function GateDocumentRow({
  title,
  satisfied,
  showRequirementBadge,
  attachment,
  canWrite,
  isPastTarget,
  attachTarget,
  onRequestUpload,
  onRequestDelete,
  actionsDisabled,
  canUploadGateDocuments,
}: {
  title: string;
  satisfied?: boolean;
  showRequirementBadge: boolean;
  attachment: AttachmentDto | null;
  canWrite: boolean;
  isPastTarget: boolean;
  attachTarget: AttachmentUploadTarget | null;
  onRequestUpload: (target: AttachmentUploadTarget) => void;
  onRequestDelete: (attachment: AttachmentDto) => void;
  actionsDisabled: boolean;
  canUploadGateDocuments: boolean;
}) {
  const signedUrl = useAttachmentSignedUrl();

  async function previewDocument() {
    if (!attachment) return;
    const res = await signedUrl.mutateAsync(attachment.id);
    if (res.error || !res.data?.url) {
      toast.error(getApiErrorMessage(res, t("projects.phasePath.previewError")));
      return;
    }
    openAttachmentFile(res.data.url);
  }

  const rowOk = showRequirementBadge ? satisfied : attachment != null;

  return (
    <li
      className={cn(
        "flex min-h-8 min-w-0 items-center gap-2 rounded-md border px-2.5 py-1 text-xs",
        showRequirementBadge
          ? rowOk
            ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/30"
            : "border-destructive/30 bg-destructive/5"
          : "border-border/70 bg-background",
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        {showRequirementBadge ? (
          rowOk ? (
            <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" aria-hidden />
          ) : (
            <XCircle className="size-3.5 shrink-0 text-destructive" aria-hidden />
          )
        ) : (
          <CheckCircle2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
        )}
        <span className="truncate font-medium text-foreground">{title}</span>
      </span>
      <div className="inline-flex shrink-0 items-center gap-0.5">
        {showRequirementBadge ? (
          <Badge
            variant={rowOk ? "success" : "danger"}
            className="hidden px-1.5 py-0 text-[10px] leading-5 sm:inline-flex"
          >
            {rowOk
              ? t("projects.phasePath.requirementSatisfied")
              : t("projects.phasePath.requirementMissing")}
          </Badge>
        ) : null}
        {attachment != null ? (
          <>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7 shrink-0 text-muted-foreground"
              disabled={actionsDisabled || signedUrl.isPending}
              aria-label={t("projects.phasePath.previewDocumentAria")}
              onClick={() => void previewDocument()}
            >
              {signedUrl.isPending ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
              ) : (
                <Eye className="size-3.5" aria-hidden />
              )}
            </Button>
            {canUploadGateDocuments && !isPastTarget ? (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-7 shrink-0"
                disabled={actionsDisabled}
                aria-label={t("projects.documents.delete")}
                onClick={() => onRequestDelete(attachment)}
              >
                <Trash2 className="size-3.5 text-destructive" aria-hidden />
              </Button>
            ) : null}
          </>
        ) : canUploadGateDocuments && !isPastTarget && attachTarget != null ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7 shrink-0 text-muted-foreground"
            aria-label={t(attachTarget.ariaLabel)}
            onClick={() => onRequestUpload(attachTarget)}
          >
            <Paperclip className="size-3.5" aria-hidden />
          </Button>
        ) : null}
      </div>
    </li>
  );
}

function GateMilestoneDocuments({
  gate,
  gateType,
  proofItems,
  canWrite,
  isPastTarget,
  onRequestUpload,
  onAttachmentsChanged,
  canUploadGateDocuments,
}: {
  gate: ProjectGateDto | null;
  gateType: ProjectGateTypeDto | null;
  proofItems: ProjectPhaseRequirementDto[];
  canWrite: boolean;
  isPastTarget: boolean;
  canUploadGateDocuments: boolean;
  onRequestUpload: (target: AttachmentUploadTarget) => void;
  onAttachmentsChanged: () => void;
}) {
  const entityType = gate != null ? projectGateAttachmentEntityType(gate.gateType) : "";
  const entityId = gate?.id ?? "";
  const files = useAttachmentList(entityType, entityId, gate != null);
  const deleteAttachment = useAttachmentDelete(entityType, entityId);
  const [deleteTarget, setDeleteTarget] = useState<AttachmentDto | null>(null);
  const items = files.data?.error ? [] : (files.data?.data?.items ?? []);
  const requiredProof = findRequiredProofAttachment(items, gate, proofItems);
  const additionalItems = items.filter(
    (item) => !isRequiredProofAttachment(item, gate, proofItems),
  );
  const requiredSlots = gate?.requiredDocuments ?? [];

  if (gate == null && proofItems.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border px-2.5 py-1.5 text-sm text-muted-foreground">
        {t("projects.phasePath.requirementsEmpty")}
      </p>
    );
  }

  const listEmpty =
    requiredSlots.length === 0 && proofItems.length === 0 && additionalItems.length === 0;
  const actionsDisabled = deleteAttachment.isPending;

  async function confirmDelete() {
    if (!deleteTarget) return;
    const res = await deleteAttachment.mutateAsync(deleteTarget.id);
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("projects.documents.deleteError")));
      return;
    }
    toast.success(t("projects.documents.deleted"));
    setDeleteTarget(null);
    onAttachmentsChanged();
  }

  return (
    <>
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-foreground">
          {gate != null
            ? t("projects.phasePath.gateDocumentsTitle")
            : t("projects.phasePath.requiredActions")}
        </p>
        {listEmpty ? (
          <p className="rounded-md border border-dashed border-border px-2.5 py-1.5 text-xs text-muted-foreground">
            {t("projects.phasePath.gateDocumentsEmpty")}
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {requiredSlots.length > 0
              ? requiredSlots.map((slot) => {
                  const attachment =
                    items.find((item) => item.fileName === slot.fileName) ?? null;
                  const attachTarget =
                    gate != null
                      ? gateSlotTarget(
                          gate,
                          slot.fileName,
                          "projects.phasePath.attachGateDocumentAria",
                        )
                      : null;
                  const title =
                    slot.fileName === GATE_REQUIRED_PROOF_FILE_NAME
                      ? projectGateTypeLabel(gate?.gateType ?? gateType ?? "SPECS_APPROVED")
                      : slot.fileName;
                  return (
                    <GateDocumentRow
                      key={slot.fileName}
                      title={title}
                      satisfied={slot.isSatisfied || attachment != null}
                      showRequirementBadge
                      attachment={attachment}
                      canWrite={canWrite}
                      isPastTarget={isPastTarget}
                      attachTarget={attachTarget}
                      onRequestUpload={onRequestUpload}
                      onRequestDelete={setDeleteTarget}
                      actionsDisabled={actionsDisabled}
                      canUploadGateDocuments={canUploadGateDocuments}
                    />
                  );
                })
              : proofItems.map((requirement) => {
              const attachTarget = attachmentTargetForRequirement(requirement.code, { gate });
              const title = requiredDocumentRowTitle(requirement, gateType);
              const attachment = attachmentForProofRequirement(items, gate, requirement);
              const satisfied = requirement.satisfied || attachment != null;
              return (
                <GateDocumentRow
                  key={requirement.code}
                  title={title}
                  satisfied={satisfied}
                  showRequirementBadge
                  attachment={attachment}
                  canWrite={canWrite}
                  isPastTarget={isPastTarget}
                  attachTarget={attachTarget}
                  onRequestUpload={onRequestUpload}
                  onRequestDelete={setDeleteTarget}
                  actionsDisabled={actionsDisabled}
                  canUploadGateDocuments={canUploadGateDocuments}
                />
              );
            })}
            {additionalItems.map((attachment) => (
              <GateDocumentRow
                key={attachment.id}
                title={gateAttachmentListLabel(attachment)}
                showRequirementBadge={false}
                attachment={attachment}
                canWrite={canWrite}
                isPastTarget={isPastTarget}
                attachTarget={null}
                onRequestUpload={onRequestUpload}
                onRequestDelete={setDeleteTarget}
                actionsDisabled={actionsDisabled}
                canUploadGateDocuments={canUploadGateDocuments}
              />
            ))}
          </ul>
        )}
      </div>
      <ConfirmDialog
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("projects.phasePath.gateDocumentDeleteTitle")}
        description={t("projects.phasePath.gateDocumentDeleteDescription")}
        confirmLabel={t("projects.documents.delete")}
        confirmVariant="destructive"
        pending={deleteAttachment.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}

const STEP_NOTCH = "0.45rem";

/** Flat left, arrow on the right (first segment; left cap is rounded via parent). */
const STEP_CLIP_PATH_FIRST = `polygon(0 0, calc(100% - ${STEP_NOTCH}) 0, 100% 50%, calc(100% - ${STEP_NOTCH}) 100%, 0 100%)`;
const STEP_CLIP_PATH_MIDDLE = `polygon(0 0, calc(100% - ${STEP_NOTCH}) 0, 100% 50%, calc(100% - ${STEP_NOTCH}) 100%, 0 100%, ${STEP_NOTCH} 50%)`;
/** Arrow notch on the left, flat right (last segment; right cap is rounded via parent). */
const STEP_CLIP_PATH_LAST = `polygon(0 0, 100% 0, 100% 100%, 0 100%, ${STEP_NOTCH} 50%)`;

const STEP_STATUS_CLASSES: Record<PhaseStepStatus, string> = {
  completed: "bg-emerald-600 text-white hover:bg-emerald-700",
  current: "bg-primary text-primary-foreground hover:bg-primary/90",
  next: "bg-accent text-accent-foreground hover:bg-accent/90",
  future: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
};

function stepStatus(index: number, currentIndex: number): PhaseStepStatus {
  if (index < currentIndex) return "completed";
  if (index === currentIndex) return "current";
  if (index === currentIndex + 1) return "next";
  return "future";
}

function stepClipPath(index: number): string {
  const lastIndex = PROJECT_PHASES.length - 1;
  if (index === 0) return STEP_CLIP_PATH_FIRST;
  if (index === lastIndex) return STEP_CLIP_PATH_LAST;
  return STEP_CLIP_PATH_MIDDLE;
}

/** Rounds only the outer ends of the path; chevrons stay on inner joins. */
function stepShellClass(index: number): string {
  const lastIndex = PROJECT_PHASES.length - 1;
  if (lastIndex === 0) return "overflow-hidden rounded-full";
  if (index === 0) return "overflow-hidden rounded-l-full";
  if (index === lastIndex) return "overflow-hidden rounded-r-full";
  return "overflow-hidden";
}

function PhasePathStepButton({
  stepPhase,
  index,
  status,
  isSelected,
  reduceMotion,
  onSelect,
}: {
  stepPhase: ProjectPhaseDto;
  index: number;
  status: PhaseStepStatus;
  isSelected: boolean;
  reduceMotion: boolean | null;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      aria-current={status === "current" ? "step" : undefined}
      aria-pressed={isSelected}
      onClick={onSelect}
      initial={false}
      animate={{ opacity: 1 }}
      whileHover={reduceMotion ? undefined : { filter: "brightness(1.04)" }}
      whileTap={reduceMotion ? undefined : { scale: 0.995 }}
      transition={{ duration: reduceMotion ? 0 : 0.15 }}
      className={cn(
        "relative flex h-7 w-full items-center justify-center gap-1 px-2 text-center text-[11px] font-semibold leading-none transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
        STEP_STATUS_CLASSES[status],
      )}
      style={{ clipPath: stepClipPath(index) }}
    >
      {status === "completed" ? (
        <Check className="size-3 shrink-0" aria-hidden />
      ) : null}
      {status === "current" ? (
        <span className="size-1 shrink-0 rounded-full bg-current" aria-hidden />
      ) : null}
      <span className="truncate">{projectPhaseLabel(stepPhase)}</span>
      {isSelected ? (
        <motion.span
          layoutId="project-phase-path-selection"
          className="pointer-events-none absolute inset-x-2 bottom-0.5 h-px rounded-full bg-current opacity-90"
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 520, damping: 38 }
          }
        />
      ) : null}
    </motion.button>
  );
}

type PhasePathGateDetailProps = {
  projectId: string;
  navItems: SidenavItem<GateDetailTab>[];
  activeIndex: number;
  activePhase: ProjectPhaseDto;
  canWrite: boolean;
  showGateExtraUpload: boolean;
  gateForStep: ProjectGateDto | null;
  showAdvanceCta: boolean;
  advanceTargetPhase: ProjectPhaseDto | null;
  requirementsInSync: boolean;
  advanceReady: boolean;
  phaseAdvancePending: boolean;
  onConfirmAdvance: () => void;
  activeRequirements: ProjectPhaseRequirementsDto | null;
  onRequestUpload: (target: AttachmentUploadTarget) => void;
  onRequirementsInvalidate: (upload?: { entityType: string; entityId: string }) => void;
  gateDetailTab: GateDetailTab;
  onGateDetailTabChange: (tab: GateDetailTab) => void;
};

function PhasePathGateDetail({
  projectId,
  navItems,
  activeIndex,
  activePhase,
  canWrite,
  showGateExtraUpload,
  gateForStep,
  showAdvanceCta,
  advanceTargetPhase,
  requirementsInSync,
  advanceReady,
  phaseAdvancePending,
  onConfirmAdvance,
  activeRequirements,
  onRequestUpload,
  onRequirementsInvalidate,
  gateDetailTab,
  onGateDetailTabChange,
}: PhasePathGateDetailProps) {
  const [taskCreateOpen, setTaskCreateOpen] = useState(false);
  const [gateTasksView, setGateTasksView] = useState<GateTasksViewMode>("list");

  return (
    <>
      <SidenavLayout
        title={t("projects.phasePath.gateNavTitle")}
        items={navItems}
        activeId={gateDetailTab}
        onActiveChange={onGateDetailTabChange}
        minHeight="min(28rem, 70vh)"
        headerTitle={
          <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0 font-normal">
            <span className="shrink-0 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              {t("projects.phasePath.step", undefined, {
                current: activeIndex + 1,
                total: PROJECT_PHASES.length,
              })}
            </span>
            <span className="min-w-0 truncate font-semibold text-foreground">
              {projectPhaseLabel(activePhase)}
            </span>
          </span>
        }
        headerActions={
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {showGateExtraUpload && gateForStep && gateDetailTab === "resources" ? (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-8 text-muted-foreground"
                aria-label={t("projects.phasePath.attachGateExtraAria")}
                onClick={() => onRequestUpload(gateAdditionalDocumentTarget(gateForStep))}
              >
                <Paperclip className="size-4" aria-hidden />
              </Button>
            ) : null}
            {gateDetailTab === "tasks" && gateForStep ? (
              <div
                className="inline-flex h-10 items-center rounded-md border border-border p-0.5 sm:h-8"
                role="group"
                aria-label={t("projects.gateTasks.viewToggle")}
              >
                <Button
                  type="button"
                  size="sm"
                  variant={gateTasksView === "list" ? "secondary" : "ghost"}
                  className="h-full! min-w-8 gap-0 rounded-sm px-2 shadow-none"
                  aria-label={t("projects.gateTasks.viewList")}
                  aria-pressed={gateTasksView === "list"}
                  onClick={() => setGateTasksView("list")}
                >
                  <LayoutList className="size-4" aria-hidden />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={gateTasksView === "kanban" ? "secondary" : "ghost"}
                  className="h-full! min-w-8 gap-0 rounded-sm px-2 shadow-none"
                  aria-label={t("projects.gateTasks.viewKanban")}
                  aria-pressed={gateTasksView === "kanban"}
                  onClick={() => setGateTasksView("kanban")}
                >
                  <Columns3 className="size-4" aria-hidden />
                </Button>
              </div>
            ) : null}
            {gateDetailTab === "tasks" && canWrite && gateForStep ? (
              <Button type="button" size="sm" onClick={() => setTaskCreateOpen(true)}>
                <Plus size={16} aria-hidden />
                {t("projects.gateTasks.new")}
              </Button>
            ) : null}
            {gateDetailTab === "resources" &&
            canWrite &&
            showAdvanceCta &&
            advanceTargetPhase ? (
              <Button
                type="button"
                size="sm"
                disabled={!requirementsInSync || !advanceReady || phaseAdvancePending}
                onClick={onConfirmAdvance}
              >
                {phaseAdvancePending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : null}
                {t("projects.phasePath.advanceTo", undefined, {
                  phase: projectPhaseLabel(advanceTargetPhase),
                })}
                <ChevronRight className="size-4" aria-hidden />
              </Button>
            ) : null}
          </div>
        }
      >
        {!requirementsInSync ? (
          <div
            className="min-h-[12rem] space-y-2"
            role="status"
            aria-label={t("projects.phasePath.loading")}
          >
            <Skeleton className="h-10 w-full max-w-md" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : activeRequirements && gateDetailTab === "resources" ? (
          <div className="space-y-2">
            <GateMilestoneDocuments
              gate={activeRequirements.gate}
              gateType={activeRequirements.gateType}
              proofItems={documentRequirements(activeRequirements.requirements)}
              canWrite={canWrite}
              isPastTarget={activeRequirements.isPastTarget}
              canUploadGateDocuments={
                activeRequirements.canUploadGateDocuments ??
                (canWrite && activeRequirements.canAttachGateDocuments)
              }
              onRequestUpload={onRequestUpload}
              onAttachmentsChanged={() => {
                if (activeRequirements.gate) {
                  onRequirementsInvalidate(gateUploadTargetBase(activeRequirements.gate));
                } else {
                  onRequirementsInvalidate();
                }
              }}
            />
            {(activeRequirements.phaseGates ?? [])
              .filter((gate) => gate.systemCode == null)
              .map((gate) => (
                <div
                  key={gate.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2"
                >
                  <span className="text-sm">{gate.name}</span>
                  {gate.satisfied ? (
                    <span className="text-xs text-muted-foreground">
                      {t("projects.phasePath.phaseGateReady")}
                    </span>
                  ) : activeRequirements.canUploadGateDocuments ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        onRequestUpload({
                          entityType: ATTACHMENT_ENTITY_TYPE_PROJECT_PHASE_GATE,
                          entityId: gate.id,
                          entityTypesWithoutDocumentType: [
                            ATTACHMENT_ENTITY_TYPE_PROJECT_PHASE_GATE,
                          ],
                          allowCustomFileName: false,
                          fileNameOverride: gate.name,
                          ariaLabel: "projects.phasePath.attachPhaseGateAria",
                        })
                      }
                    >
                      <Paperclip size={16} aria-hidden />
                      {t("projects.phasePath.attachPhaseGate")}
                    </Button>
                  ) : null}
                </div>
              ))}
            {!advanceTargetPhase && !activeRequirements.isPastTarget ? (
              <p className="text-xs text-muted-foreground">
                {t("projects.phasePath.lastPhase")}
              </p>
            ) : null}
          </div>
        ) : gateForStep ? (
          <GatePathTasksPanel
            gateId={gateForStep.id}
            view={gateTasksView}
            canWrite={canWrite}
          />
        ) : gateDetailTab === "tasks" ? (
          <GatePathTasksUnavailable />
        ) : null}
      </SidenavLayout>

      {canWrite && gateForStep ? (
        <DrawerProjectTaskForm
          projectId={projectId}
          gateId={gateForStep.id}
          open={taskCreateOpen}
          onOpenChange={setTaskCreateOpen}
        />
      ) : null}
    </>
  );
}

export function ProjectPhasePath({
  projectId,
  phase,
  canWrite,
  syncSearchParams = false,
  initialStep = "current",
}: ProjectPhasePathProps) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentIndexFromProp = projectPhaseIndex(phase);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(() => {
    if (initialStep !== "next") return null;
    const nextIndex = currentIndexFromProp + 1;
    return nextIndex < PROJECT_PHASES.length ? nextIndex : null;
  });
  const [localPathPane, setLocalPathPane] = useState<GateDetailTab>("resources");
  const [attachmentUpload, setAttachmentUpload] =
    useState<AttachmentUploadTarget | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  function replacePathSearchParams(patch: Record<string, string | null>) {
    if (!syncSearchParams) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "path");
    for (const [key, value] of Object.entries(patch)) {
      if (value == null || value === "") params.delete(key);
      else params.set(key, value);
    }
    const query = params.toString();
    router.replace(`/projects/${projectId}?${query}`, { scroll: false });
  }

  function setGateDetailTab(tab: GateDetailTab) {
    if (syncSearchParams) {
      replacePathSearchParams({
        [PATH_PANE_QUERY_KEY]: tab === "resources" ? null : tab,
      });
      return;
    }
    setLocalPathPane(tab);
  }

  const gateDetailNavItems = useMemo<SidenavItem<GateDetailTab>[]>(
    () => [
      {
        id: "resources",
        label: t("projects.phasePath.tabs.resources"),
        icon: Files,
      },
      {
        id: "tasks",
        label: t("projects.phasePath.tabs.tasks"),
        icon: ClipboardList,
      },
    ],
    [],
  );

  const projectCurrentPhase = phase != null ? normalizeProjectPhase(phase) : null;
  const currentIndex =
    projectCurrentPhase != null
      ? Math.max(PROJECT_PHASES.indexOf(projectCurrentPhase), 0)
      : Math.max(currentIndexFromProp, 0);
  const pathPhaseFromUrl = syncSearchParams
    ? pathPhaseFromQuery(searchParams.get(PATH_PHASE_QUERY_KEY))
    : null;
  const activeIndex = (() => {
    if (pathPhaseFromUrl) {
      return Math.min(Math.max(PROJECT_PHASES.indexOf(pathPhaseFromUrl), 0), PROJECT_PHASES.length - 1);
    }
    if (selectedIndex != null) {
      return Math.min(Math.max(selectedIndex, 0), PROJECT_PHASES.length - 1);
    }
    return currentIndex;
  })();
  const activePhase = PROJECT_PHASES[activeIndex]!;
  const gateDetailTab = syncSearchParams
    ? normalizePathPane(searchParams.get(PATH_PANE_QUERY_KEY))
    : localPathPane;
  const advanceTargetPhase =
    projectCurrentPhase != null ? projectNextPhase(projectCurrentPhase) : null;

  const requirementsQuery = useProjectPhaseRequirements(
    projectId,
    phase != null ? activePhase : null,
    phase != null,
  );
  const changePhase = useProjectPhaseChange(projectId);
  const validateGate = useProjectGateValidate(projectId);

  const requirements = requirementsQuery.data?.error
    ? null
    : requirementsQuery.data?.data;

  const requirementsInSync = requirements?.targetPhase === activePhase;
  const activeRequirements = requirementsInSync ? requirements : null;

  const showAdvanceCta = Boolean(
    advanceTargetPhase &&
      projectCurrentPhase != null &&
      activePhase === projectCurrentPhase &&
      activeIndex === currentIndex,
  );
  const advanceReady = Boolean(
    activeRequirements &&
      documentRequirementsSatisfied(activeRequirements.requirements),
  );
  const gateForStep = activeRequirements?.gate ?? null;
  const gateIdForStep = gateForStep?.id ?? "";
  const canUploadGateDocuments =
    activeRequirements?.canUploadGateDocuments ??
    (canWrite && (activeRequirements?.canAttachGateDocuments ?? false));
  const showGateExtraUpload = canUploadGateDocuments && gateForStep != null;

  useGateTasks(
    gateIdForStep,
    { page: 1, limit: 20, order: "DESC", orderBy: "createdAt" },
    requirementsInSync && gateIdForStep.length > 0,
  );

  const loadError =
    requirementsQuery.data?.error === true
      ? getApiErrorMessage(requirementsQuery.data, t("projects.phasePath.loadError"))
      : requirementsQuery.isError
        ? t("projects.phasePath.loadError")
        : null;

  async function changePhaseTo(next: ProjectPhaseDto) {
    const toastId = toast.loading(t("projects.form.saving"));
    const res = await changePhase.mutateAsync({ phase: next });
    if (res.error) {
      if (res.code === ErrorCode.PROJECT_GATE_REQUIRED) {
        toast.error(t("projects.phasePath.blockedError"), { id: toastId });
      } else if (res.code === ErrorCode.RESOURCE_STATE_CONFLICT) {
        toast.error(t("projects.phasePath.orderError"), { id: toastId });
      } else {
        toast.error(getApiErrorMessage(res, t("projects.phasePath.changeError")), {
          id: toastId,
        });
      }
      return;
    }
    const changedPhase = res.data?.phase ?? next;
    if (res.data?.warning) {
      toast.warning(res.data.warning.message, { id: toastId });
    } else {
      toast.success(
        t("projects.phasePath.changed", undefined, {
          phase: projectPhaseLabel(changedPhase),
        }),
        { id: toastId },
      );
    }
    setSelectedIndex(null);
    setConfirmOpen(false);
    if (syncSearchParams) {
      replacePathSearchParams({ [PATH_PHASE_QUERY_KEY]: null });
    }
  }

  function selectPhaseStep(index: number) {
    const stepPhase = PROJECT_PHASES[index]!;
    if (syncSearchParams) {
      replacePathSearchParams({
        [PATH_PHASE_QUERY_KEY]: index === currentIndex ? null : stepPhase,
      });
      return;
    }
    setSelectedIndex(index === currentIndex ? null : index);
  }

  async function advanceToNextPhase(next: ProjectPhaseDto) {
    const gateTypeToValidate = activeRequirements
      ? gateTypeToValidateOnAdvance(activeRequirements, next)
      : null;
    if (gateTypeToValidate) {
      const validateRes = await validateGate.mutateAsync(gateTypeToValidate);
      if (validateRes.error) {
        toast.error(
          getApiErrorMessage(validateRes, t("projects.phasePath.gateValidateError")),
        );
        return;
      }
    }
    await changePhaseTo(next);
  }

  function invalidateRequirements(upload?: { entityType: string; entityId: string }) {
    void queryClient.invalidateQueries({
      queryKey: ["projects", "phase-requirements", projectId],
    });
    if (upload) {
      void queryClient.invalidateQueries({
        queryKey: ["attachments", "list", upload.entityType, upload.entityId],
      });
    }
  }

  const path = (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-lg border border-border/70 bg-card p-2">
        <ol className="flex min-w-34rem items-stretch gap-px">
          {PROJECT_PHASES.map((stepPhase, index) => {
            const status = stepStatus(index, currentIndex);
            const isSelected = index === activeIndex;
            return (
              <li
                key={stepPhase}
                className={cn("min-w-0 flex-1", stepShellClass(index))}
              >
                <PhasePathStepButton
                  stepPhase={stepPhase}
                  index={index}
                  status={status}
                  isSelected={isSelected}
                  reduceMotion={reduceMotion}
                  onSelect={() => selectPhaseStep(index)}
                />
              </li>
            );
          })}
        </ol>
      </div>

      {loadError ? (
        <p className="text-sm text-destructive" role="alert">
          {loadError}
        </p>
      ) : requirementsQuery.isPending && requirements == null ? (
        <div className="space-y-2" role="status" aria-label={t("projects.phasePath.loading")}>
          <Skeleton className="h-[min(28rem,70vh)] w-full rounded-xl" />
        </div>
      ) : !requirements && loadError ? (
        <p className="text-sm text-muted-foreground">{loadError}</p>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activePhase}
            className="space-y-2"
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={
              reduceMotion ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }
            }
          >

            <PhasePathGateDetail
              projectId={projectId}
              navItems={gateDetailNavItems}
              activeIndex={activeIndex}
              activePhase={activePhase}
              canWrite={canWrite}
              showGateExtraUpload={showGateExtraUpload}
              gateForStep={gateForStep}
              showAdvanceCta={showAdvanceCta}
              advanceTargetPhase={advanceTargetPhase}
              requirementsInSync={requirementsInSync}
              advanceReady={advanceReady}
              phaseAdvancePending={changePhase.isPending || validateGate.isPending}
              onConfirmAdvance={() => setConfirmOpen(true)}
              activeRequirements={activeRequirements}
              onRequestUpload={setAttachmentUpload}
              onRequirementsInvalidate={invalidateRequirements}
              gateDetailTab={gateDetailTab}
              onGateDetailTabChange={setGateDetailTab}
            />
          </motion.div>
        </AnimatePresence>
      )}

      {attachmentUpload ? (
        <GenericDocumentUploader
          open
          onOpenChange={(open) => {
            if (!open) setAttachmentUpload(null);
          }}
          entityType={attachmentUpload.entityType}
          entityId={attachmentUpload.entityId}
          entityTypesWithoutDocumentType={
            attachmentUpload.entityTypesWithoutDocumentType
          }
          allowCustomFileName={attachmentUpload.allowCustomFileName === true}
          fileNameOverride={attachmentUpload.fileNameOverride}
          maxFileCount={3}
          onUploaded={() => invalidateRequirements(attachmentUpload)}
        />
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("projects.phasePath.confirmTitle", undefined, {
          phase:
            advanceTargetPhase != null ? projectPhaseLabel(advanceTargetPhase) : "",
        })}
        description={t("projects.phasePath.confirmDescription")}
        confirmLabel={t("projects.phasePath.confirmLabel")}
        pending={changePhase.isPending || validateGate.isPending}
        onConfirm={() => {
          if (advanceTargetPhase != null) void advanceToNextPhase(advanceTargetPhase);
        }}
      />

    </div>
  );

  if (phase == null) {
    return (
      <p className="text-sm text-muted-foreground">{t("projects.phasePath.regie")}</p>
    );
  }

  return path;
}
