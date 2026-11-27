import { Suspense } from "react";
import type { Metadata } from "next";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";

import { OrganizationClient } from "./OrganizationClient";

export const metadata: Metadata = {
  title: "Organisation | JBA Digital",
};

export default function OrganizationPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Organisation"
        pageDescription="Directions de JBA Digital."
      />
      <Suspense fallback={<p className="text-sm text-muted-foreground">Chargement.</p>}>
        <OrganizationClient />
      </Suspense>
    </>
  );
}
