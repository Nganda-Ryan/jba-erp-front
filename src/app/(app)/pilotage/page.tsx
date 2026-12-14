import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { PilotagePlaceholder } from "@/components/features/pilotage/PilotagePlaceholder";

export default function PilotagePage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb pageTitle="Pilotage Direction" />
      <PilotagePlaceholder />
    </div>
  );
}