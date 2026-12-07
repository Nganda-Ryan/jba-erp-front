"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useEmploymentContractTerminate } from "@/hooks/useEmploymentContracts";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import type { EmploymentContractDto } from "@/types/dto/hr/employment-contracts.dto";

export function DialogEmploymentContractTerminate({
  userId,
  contract,
  open,
  onOpenChange,
}: {
  userId: string;
  contract: EmploymentContractDto | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [endDate, setEndDate] = useState("");
  const terminate = useEmploymentContractTerminate(userId);

  async function onConfirm() {
    if (!contract) return;
    if (!endDate) {
      toast.error(t("people.contracts.terminateDateRequired"));
      return;
    }
    const toastId = toast.loading(t("people.contracts.terminating"));
    const res = await terminate.mutateAsync({ id: contract.id, body: { endDate } });
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("people.contracts.terminating")), { id: toastId });
      return;
    }
    toast.success(t("people.contracts.terminated"), { id: toastId });
    setEndDate("");
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setEndDate("");
        onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("people.contracts.terminateTitle")}</DialogTitle>
          <DialogDescription>{t("people.contracts.terminateDescription")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label>
            <span className="text-destructive" aria-hidden>
              *
            </span>{" "}
            {t("people.contracts.end")}
          </Label>
          <DatePicker value={endDate} onChange={setEndDate} disabled={terminate.isPending} />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("people.form.cancel")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={terminate.isPending}
            onClick={() => void onConfirm()}
          >
            {t("people.contracts.terminate")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
