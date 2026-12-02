import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";

import { MeClient } from "./MeClient";

export default function MePage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("me.title")}
        pageDescription={t("me.description")}
      />
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <MeClient />
      </Suspense>
    </>
  );
}
