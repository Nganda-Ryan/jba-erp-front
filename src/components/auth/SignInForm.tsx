"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";

import { JbaWordmark } from "@/components/features/marketing/JbaWordmark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "@/hooks/useLogin";
import { t } from "@/i18n/t";

type SignInFormValues = {
  username: string;
  password: string;
};

export default function SignInForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? searchParams.get("redirect");
  const login = useLogin(callbackUrl);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormValues>({
    defaultValues: { username: "admin", password: "" },
  });

  const onSubmit = handleSubmit((values) => {
    login.mutate({
      username: values.username.trim(),
      password: values.password,
    });
  });

  return (
    <div className="flex w-full flex-1 flex-col px-6 lg:w-1/2">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <Link href="/" className="mb-10 inline-flex w-fit" aria-label={t("login.homeAria")}>
          <JbaWordmark />
        </Link>

        <div className="mb-8">
          <h1 className="mb-2.5 text-[44px] font-normal leading-[1.05] tracking-[-0.01em] text-[#12221E] dark:text-white/90">
            {t("login.title")}
          </h1>
          <p className="text-[15px] leading-normal text-[#6B7A75] dark:text-gray-400">
            {t("login.description")}
          </p>
        </div>

        {login.error ? (
          <p className="mb-4 text-sm text-destructive" role="alert">
            {login.error.message}
          </p>
        ) : null}

        <form noValidate onSubmit={onSubmit}>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="login-username">
                <span className="text-destructive" aria-hidden>
                  *
                </span>{" "}
                {t("login.username")}
              </Label>
              <Input
                id="login-username"
                type="text"
                autoComplete="username"
                placeholder={t("login.usernamePlaceholder")}
                disabled={login.isPending}
                aria-required
                aria-invalid={Boolean(errors.username)}
                {...register("username", { required: t("login.usernameRequired") })}
              />
              {errors.username ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.username.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">
                <span className="text-destructive" aria-hidden>
                  *
                </span>{" "}
                {t("login.password")}
              </Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                disabled={login.isPending}
                aria-required
                aria-invalid={Boolean(errors.password)}
                {...register("password", { required: t("login.passwordRequired") })}
              />
              {errors.password ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.password.message}
                </p>
              ) : null}
              <p className="text-xs text-muted-foreground">{t("login.seedHint")}</p>
            </div>
            <Button type="submit" className="w-full" disabled={login.isPending}>
              {login.isPending ? t("login.submitting") : t("login.submit")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
