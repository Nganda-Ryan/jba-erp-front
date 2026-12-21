"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { ContractDetailSection } from "@/components/features/people/contracts/ContractDetailSection";
import { ContractFileSection } from "@/components/features/people/contracts/ContractFileSection";
import { ContractPanelHeader } from "@/components/features/people/contracts/ContractPanelHeader";
import { ContractSalarySection } from "@/components/features/people/contracts/ContractSalarySection";
import { ContractSidebar } from "@/components/features/people/contracts/ContractSidebar";
import { ContractsSidenavShell } from "@/components/features/people/contracts/ContractsSidenavShell";
import { DialogEmploymentContractTerminate } from "@/components/features/people/contracts/DialogEmploymentContractTerminate";
import { DrawerEmploymentContractCreate } from "@/components/features/people/contracts/DrawerEmploymentContractCreate";
import { DrawerEmploymentContractUpdate } from "@/components/features/people/contracts/DrawerEmploymentContractUpdate";
import { GenericDocumentUploader } from "@/components/storage/GenericDocumentUploader";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  useEmploymentContractActivate,
  useEmploymentContractDelete,
  useEmploymentContractReactivate,
  useEmploymentContractSuspend,
} from "@/hooks/useEmploymentContracts";
import { useCan } from "@/hooks/useCan";
import { usePeopleContractsTab } from "@/hooks/usePeopleContractsTab";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import {
  ATTACHMENT_ENTITY_TYPE_EMPLOYEE_CONTRACT,
  ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE,
} from "@/lib/storage/attachment-entity-types";
import type { ApiResponse } from "@/types/api-response";
import type { EmploymentContractDto } from "@/types/dto/hr/employment-contracts.dto";

export function PeopleContractsTab({ userId }: { userId: string }) {
  const tab = usePeopleContractsTab(userId);
  const canSalaryWrite = useCan(CATALOG_PERMISSION.salaryWrite);
  const canPayrollWrite = useCan(CATALOG_PERMISSION.payrollWrite);
  const canWrite = canSalaryWrite || canPayrollWrite;
  const canSalaryRead = useCan(CATALOG_PERMISSION.salaryRead);
  const canPayrollRead = useCan(CATALOG_PERMISSION.payrollRead);
  const canReadSalary = canSalaryRead || canPayrollRead;
  const activate = useEmploymentContractActivate(userId);
  const suspend = useEmploymentContractSuspend(userId);
  const reactivate = useEmploymentContractReactivate(userId);
  const remove = useEmploymentContractDelete(userId);

  const [listDrawerOpen, setListDrawerOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [terminateOpen, setTerminateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [target, setTarget] = useState<EmploymentContractDto | null>(null);
  const [attachId, setAttachId] = useState<string | null>(null);

  function runLifecycle(
    promise: Promise<ApiResponse<EmploymentContractDto>>,
    loading: string,
    success: string,
  ) {
    toast.promise(
      promise.then((res) => {
        if (res.error) throw new Error(getApiErrorMessage(res, loading));
      }),
      { loading, success, error: (err: unknown) => (err instanceof Error ? err.message : loading) },
    );
  }

  const header = (
    <ContractPanelHeader
      contract={tab.activeContract}
      canWrite={canWrite}
      isActivating={activate.isPending}
      isSuspending={suspend.isPending}
      isReactivating={reactivate.isPending}
      onUpdate={(contract) => {
        setTarget(contract);
        setUpdateOpen(true);
      }}
      onActivate={(id) =>
        runLifecycle(
          activate.mutateAsync(id),
          t("people.contracts.activating"),
          t("people.contracts.activated"),
        )
      }
      onDelete={(contract) => {
        setTarget(contract);
        setDeleteOpen(true);
      }}
      onSuspend={(id) =>
        runLifecycle(
          suspend.mutateAsync(id),
          t("people.contracts.suspending"),
          t("people.contracts.suspended"),
        )
      }
      onReactivate={(id) =>
        runLifecycle(
          reactivate.mutateAsync(id),
          t("people.contracts.reactivating"),
          t("people.contracts.reactivated"),
        )
      }
      onTerminate={(contract) => {
        setTarget(contract);
        setTerminateOpen(true);
      }}
    />
  );

  const sidebar = (
    <ContractSidebar
      contracts={tab.contracts}
      activeId={tab.selectedId}
      canCreate={canWrite}
      onSelect={(id) => {
        tab.selectContract(id);
        setListDrawerOpen(false);
      }}
      onCreate={() => {
        setCreateOpen(true);
        setListDrawerOpen(false);
      }}
    />
  );

  let main;
  if (tab.list.isPending) {
    main = (
      <div className="space-y-4">
        <div className="h-16 animate-pulse rounded-lg bg-muted" />
        <div className="h-40 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  } else if (tab.list.data?.error) {
    main = (
      <p className="text-sm text-destructive" role="alert">
        {getApiErrorMessage(tab.list.data, t("people.contracts.empty"))}
      </p>
    );
  } else if (!tab.activeContract) {
    main = (
      <EmptyStatePanel message={t("people.contracts.empty")}>
        {canWrite ? (
          <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" aria-hidden />
            {t("people.contracts.new")}
          </Button>
        ) : null}
      </EmptyStatePanel>
    );
  } else {
    main = (
      <div className="flex flex-col gap-3">
        <ContractDetailSection contract={tab.activeContract} />
        <ContractSalarySection contract={tab.activeContract} canReadSalary={canReadSalary} />
        <ContractFileSection
          contractId={tab.activeContract.id}
          canAttach={canWrite}
          onAttach={() => setAttachId(tab.activeContract!.id)}
        />
      </div>
    );
  }

  return (
    <>
      <ContractsSidenavShell
        header={header}
        sidebar={sidebar}
        drawerOpen={listDrawerOpen}
        onDrawerOpenChange={setListDrawerOpen}
      >
        {main}
      </ContractsSidenavShell>

      {createOpen ? (
        <DrawerEmploymentContractCreate
          open
          userId={userId}
          onOpenChange={setCreateOpen}
        />
      ) : null}
      {target && updateOpen ? (
        <DrawerEmploymentContractUpdate
          key={target.id}
          open={updateOpen}
          userId={userId}
          contract={target}
          onOpenChange={setUpdateOpen}
        />
      ) : null}
      <DialogEmploymentContractTerminate
        userId={userId}
        contract={target}
        open={terminateOpen}
        onOpenChange={setTerminateOpen}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t("people.contracts.deleteTitle")}
        description={t("people.contracts.deleteDescription")}
        confirmLabel={t("people.contracts.delete")}
        confirmVariant="destructive"
        pending={remove.isPending}
        onConfirm={() => {
          if (!target) return;
          void (async () => {
            const res = await remove.mutateAsync(target.id);
            if (res.error) {
              toast.error(getApiErrorMessage(res, t("people.contracts.delete")));
              return;
            }
            toast.success(t("people.contracts.deleted"));
            setDeleteOpen(false);
            tab.selectContract(null);
          })();
        }}
      />
      <GenericDocumentUploader
        open={Boolean(attachId)}
        onOpenChange={(next) => {
          if (!next) setAttachId(null);
        }}
        entityType={ATTACHMENT_ENTITY_TYPE_EMPLOYEE_CONTRACT}
        entityId={attachId ?? ""}
        entityTypesWithoutDocumentType={ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE}
        allowCustomFileName
        fileNameOverride="contrat"
      />
    </>
  );
}
