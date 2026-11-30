import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export default function AdminRulesPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Règles"
        pageDescription="Verrous, SLA et relances. Dry-Run plus tard."
      />
      <RouteAccessBoundary access="settingsRules">
        <ComingSoon
          title="Règles"
          description="Gates projets, SLA et scénarios v1. Le simulateur Dry-Run arrive au Sprint 3."
        />
      </RouteAccessBoundary>
    </>
  );
}
