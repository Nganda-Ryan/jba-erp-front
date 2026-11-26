import Link from "next/link";
import React, { type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

export type BreadcrumbTrailItem = {
  label: string;
  href: string;
};

interface BreadcrumbProps {
  pageTitle: string;
  pageDescription?: ReactNode;
  onBack?: () => void;
  showTrail?: boolean;
  /** Accueil pointe vers Ma Routine. */
  homeHref?: string;
  /** Segments entre Accueil et la page courante. */
  trail?: BreadcrumbTrailItem[];
}

function TrailSep() {
  return (
    <svg
      className="stroke-current"
      width="17"
      height="16"
      viewBox="0 0 17 16"
      fill="none"
      aria-hidden
    >
      <path
        d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({
  pageTitle,
  pageDescription,
  onBack,
  showTrail = true,
  homeHref = "/dashboard",
  trail = [],
}) => {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-0 md:gap-3 md:items-start">
      <div className="flex min-w-0 items-center gap-1">
        {onBack ? (
          <Button
            type="button"
            onClick={onBack}
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            aria-label="Retour"
          >
            <ChevronLeft className="size-4" />
          </Button>
        ) : null}
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold leading-8 text-foreground">
            {pageTitle}
          </h2>
          {pageDescription ? (
            <div className="hidden text-xs text-muted-foreground md:block">
              {pageDescription}
            </div>
          ) : null}
        </div>
      </div>
      {showTrail ? (
        <nav className="hidden md:block" aria-label="Fil d'Ariane">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                href={homeHref}
              >
                Accueil
                <TrailSep />
              </Link>
            </li>
            {trail.map((item) => (
              <li key={item.href}>
                <Link
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                  href={item.href}
                >
                  {item.label}
                  <TrailSep />
                </Link>
              </li>
            ))}
            <li className="text-sm text-foreground">{pageTitle}</li>
          </ol>
        </nav>
      ) : null}
    </div>
  );
};

export default PageBreadcrumb;
