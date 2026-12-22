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
  email: string;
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
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(
    (values) => {
      login.mutate({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
    },
    () => {
      login.reset();
    },
  );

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
              <Label htmlFor="login-email">
                <span className="text-destructive" aria-hidden>
                  *
                </span>{" "}
                {t("login.email")}
              </Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                placeholder={t("login.emailPlaceholder")}
                disabled={login.isPending}
                aria-required
                aria-invalid={Boolean(errors.email)}
                {...register("email", {
                  required: t("login.emailRequired"),
                  onChange: (event) => {
                    event.target.value = event.target.value.trim().toLowerCase();
                  },
                })}
              />
              {errors.email ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.email.message}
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