import type { ReactNode } from "react";

import AuthFeatureCarousel from "@/components/auth/AuthFeatureCarousel";
import ThemeTogglerTwo from "@/components/common/ThemeTogglerTwo";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-1 bg-white p-6 sm:p-0 dark:bg-gray-900">
      <div className="relative flex h-screen w-full flex-col justify-center dark:bg-gray-900 sm:p-0 lg:flex-row">
        {children}
        <div className="hidden h-full w-full lg:block lg:w-1/2">
          <AuthFeatureCarousel />
        </div>
        <div className="fixed bottom-6 right-6 z-50 hidden sm:block">
          <ThemeTogglerTwo />
        </div>
      </div>
    </div>
  );
}
