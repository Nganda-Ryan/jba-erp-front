"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useState } from "react";

import { JbaWordmark } from "@/components/features/marketing/JbaWordmark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "@/hooks/useLogin";
import { EMAIL_REGEX } from "@/lib/utils";

export default function SignInForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? searchParams.get("redirect");
  const login = useLogin(callbackUrl);
  const emailInputId = useId();
  const [email, setEmail] = useState("admin@jba.local");

  return (
    <div className="flex w-full flex-1 flex-col px-6 lg:w-1/2">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <Link href="/" className="mb-10 inline-flex w-fit" aria-label="Retour à l’accueil">
          <JbaWordmark />
        </Link>

        <div className="mb-8">
          <h1 className="mb-2.5 text-[44px] font-normal leading-[1.05] tracking-[-0.01em] text-[#12221E] dark:text-white/90">
            Se connecter
          </h1>
          <p className="text-[15px] leading-normal text-[#6B7A75] dark:text-gray-400">
            Entrez l’email d’un compte actif pour ouvrir le portail interne.
          </p>
        </div>

        {login.error ? (
          <p className="mb-4 text-sm text-destructive" role="alert">
            {login.error.message}
          </p>
        ) : null}

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const value = email.trim().toLowerCase();
            if (!EMAIL_REGEX.test(value)) return;
            login.mutate(value);
          }}
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor={emailInputId}>
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id={emailInputId}
                type="email"
                autoComplete="email"
                placeholder="prenom@jba.local"
                disabled={login.isPending}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                Compte seed local : <code>admin@jba.local</code>
              </p>
            </div>
            <Button type="submit" className="w-full" disabled={login.isPending}>
              {login.isPending ? "Veuillez patienter…" : "Se connecter"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
