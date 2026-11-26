import type { ReactNode } from "react";

import { MarketingFooter } from "@/components/features/marketing/MarketingFooter";
import { MarketingHeader } from "@/components/features/marketing/MarketingHeader";

export default function MarketingLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen text-gray-900 dark:text-gray-50">
      <MarketingHeader />
      <div className="overflow-x-hidden">
        <div className="mx-auto max-w-7xl border-x border-[#e6ebf1] bg-white dark:border-gray-800 dark:bg-gray-950">
          <main>{children}</main>
          <MarketingFooter />
        </div>
      </div>
    </div>
  );
}
