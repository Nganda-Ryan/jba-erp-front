"use client";

import { useParams } from "next/navigation";

import { PoleDetailPageClient } from "@/components/features/organization/poles/PoleDetailPageClient";

export default function CompetencyPolePage() {
  const params = useParams();
  const poleId = typeof params.poleId === "string" ? params.poleId : "";

  return <PoleDetailPageClient poleId={poleId} />;
}