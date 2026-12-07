"use client";

import { useState } from "react";

import { DrawerCreateAccount } from "@/components/features/people/DrawerCreateAccount";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";

export function DrawerCreateUser() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" onClick={() => setOpen(true)}>
        {t("people.new")}
      </Button>
      <DrawerCreateAccount open={open} onOpenChange={setOpen} />
    </>
  );
}
