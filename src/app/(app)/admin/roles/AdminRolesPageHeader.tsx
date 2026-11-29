"use client";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { t } from "@/i18n/t";

export function AdminRolesPageHeader() {
  return (
    <PageBreadcrumb
      pageTitle={t("admin.roles.page.title")}
      pageDescription={t("admin.roles.page.breadcrumbDescription")}
    />
  );
}