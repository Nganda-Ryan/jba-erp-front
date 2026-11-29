"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUserCreate } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ALL_ROLE_CODES, ROLE_LABELS } from "@/lib/rbac/roles";

export function DrawerCreateUser() {
  const createUser = useUserCreate();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [roleCodes, setRoleCodes] = useState<string[]>(["DEV"]);

  function toggleRole(code: string) {
    setRoleCodes((current) =>
      current.includes(code)
        ? current.filter((item) => item !== code)
        : [...current, code],
    );
  }

  function resetForm() {
    setEmail("");
    setFullName("");
    setRoleCodes(["DEV"]);
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) resetForm();
      }}
    >
      <DrawerTrigger asChild>
        <Button>Nouveau collaborateur</Button>
      </DrawerTrigger>
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
        <form
          className="flex h-full min-h-0 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            if (roleCodes.length === 0) {
              toast.error("Choisissez au moins un rôle.");
              return;
            }
            void createUser
              .mutateAsync({
                email: email.trim().toLowerCase(),
                fullName: fullName.trim(),
                roleCodes,
              })
              .then((res) => {
                if (res.error) {
                  toast.error(getApiErrorMessage(res, t("errors.users.create")));
                  return;
                }
                toast.success("Collaborateur créé.");
                setOpen(false);
                resetForm();
              });
          }}
        >
          <DrawerHeader className="border-b border-border px-4">
            <DrawerTitle>Créer un compte</DrawerTitle>
            <DrawerDescription>
              Le backend n’envoie pas encore d’invitation email. Le compte est
              utilisable immédiatement via cet email.
            </DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Nom affiché</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-email">Email</Label>
              <Input
                id="create-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Rôles</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ALL_ROLE_CODES.map((code) => (
                  <label key={code} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={roleCodes.includes(code)}
                      onChange={() => toggleRole(code)}
                    />
                    {ROLE_LABELS[code]}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <DrawerFooter className="flex-row justify-end gap-2">
            <DrawerClose asChild>
              <Button type="button" variant="outline">
                Annuler
              </Button>
            </DrawerClose>
            <Button type="submit" disabled={createUser.isPending}>
              {createUser.isPending ? "Création…" : "Créer"}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
