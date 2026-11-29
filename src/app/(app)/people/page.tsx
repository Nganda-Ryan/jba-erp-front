import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { PeopleDirectoryClient } from "@/components/features/people/PeopleDirectoryClient";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { t } from "@/i18n/t";

export default function PeoplePage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("people.title")}
        pageDescription={t("people.description")}
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <PeopleDirectoryClient />
      </Suspense>
    </>
  );
}
