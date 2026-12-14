"use client";

import { Suspense } from "react";
import { useParams, useRouter } from "next/navigation";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { PeopleUserSheet } from "@/components/features/people/PeopleUserSheet";
import { ProfileAccessDenied } from "@/components/features/people/ProfileAccessDenied";
import { useUser } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { cn } from "@/lib/utils";

function PeopleUserPageSkeleton() {
  return (
    <div className="space-y-3 py-1">
      <div className="h-20 animate-pulse rounded-xl bg-muted" />
      <div className="h-10 animate-pulse rounded bg-muted" />
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    </div>
  );
}

export default function PeopleUserPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col">
          <PageBreadcrumb
            pageTitle={t("people.user.pageTitle")}
            pageDescription={t("people.user.pageDescription")}
            trail={[{ label: t("people.title"), href: "/people" }]}
            titleLoading
          />
          <PeopleUserPageSkeleton />
        </div>
      }
    >
      <PeopleUserPageBody />
    </Suspense>
  );
}

function PeopleUserPageBody() {
  const params = useParams();
  const router = useRouter();
  const userId = typeof params.userId === "string" ? params.userId : "";
  const userQuery = useUser(userId);
  const user = userQuery.data?.error ? null : userQuery.data?.data;
  const code = userQuery.data?.code;
  const denied =
    code === ErrorCode.RESOURCE_FORBIDDEN || code === ErrorCode.PERMISSION_DENIED;

  let body = <PeopleUserPageSkeleton />;
  if (!userQuery.isPending && denied) {
    body = <ProfileAccessDenied />;
  } else if (!userQuery.isPending && !user) {
    body = (
      <p className="text-sm text-destructive" role="alert">
        {userQuery.data?.error
          ? getApiErrorMessage(userQuery.data, t("errors.users.profile"))
          : t("errors.users.profile")}
      </p>
    );
  } else if (user) {
    body = <PeopleUserSheet user={user} />;
  }

  return (
    <div className={cn("flex flex-col", user && "min-h-0 flex-1")}>
      <PageBreadcrumb
        pageTitle={t("people.user.pageTitle")}
        pageDescription={t("people.user.pageDescription")}
        trail={[{ label: t("people.title"), href: "/people" }]}
        onBack={() => router.push("/people")}
      />
      {body}
    </div>
  );
}
