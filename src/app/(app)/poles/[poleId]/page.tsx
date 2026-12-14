"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";

import { CatalogPageFallback } from "@/components/auth/CatalogReadGate";
import { PoleDetailPageClient } from "@/components/features/organization/poles/PoleDetailPageClient";

export default function CompetencyPolePage() {
  return (
    <Suspense fallback={<CatalogPageFallback />}>
      <PoleDetailRoute />
    </Suspense>
  );
}

function PoleDetailRoute() {
  const params = useParams<{ poleId: string }>();
  const poleId = typeof params.poleId === "string" ? params.poleId : "";
  return <PoleDetailPageClient poleId={poleId} />;
}
