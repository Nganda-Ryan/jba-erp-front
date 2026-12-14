import Link from "next/link";
import React, { type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

export type BreadcrumbTrailItem = {
  label: string;
  href: string;
};

export type BreadcrumbTrailPlacement = "top" | "right";

const breadcrumbSkeletonClass = "bg-border";

export function PageBreadcrumbTitleSkeleton() {
  return (
    <Skeleton
      className={cn("h-7 w-48 max-w-full md:h-8 md:w-64", breadcrumbSkeletonClass)}
      aria-hidden
    />
  );
}

/** Ligne de description type méta (segments séparés). */
export function PageBreadcrumbDescriptionSkeleton() {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1.5" aria-hidden>
      <Skeleton className={cn("h-4 w-32 max-w-[40vw]", breadcrumbSkeletonClass)} />
      <Skeleton className={cn("h-4 w-20", breadcrumbSkeletonClass)} />
      <Skeleton className={cn("h-4 w-28 max-w-[35vw]", breadcrumbSkeletonClass)} />
      <Skeleton className={cn("h-4 w-24", breadcrumbSkeletonClass)} />
    </span>
  );
}

interface BreadcrumbProps {
  pageTitle: string;
  pageDescription?: ReactNode;
  titleLoading?: boolean;
  descriptionLoading?: boolean;
  descriptionLoadingFallback?: ReactNode;
  /** Boutons ou liens alignés à droite du titre (ex. création). */
  actions?: ReactNode;
  onBack?: () => void;
  showTrail?: boolean;
  /** Position du fil d'Ariane : au-dessus du titre ou à droite sur la même ligne. */
  trailPlacement?: BreadcrumbTrailPlacement;
  /** Accueil pointe vers Ma Routine. */
  homeHref?: string;
  /** Segments entre Accueil et la page courante. */
  trail?: BreadcrumbTrailItem[];
  /** Masque le titre H1 (le fil d'Ariane conserve le libellé courant). */
  hideTitle?: boolean;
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

function BreadcrumbTrail({
  homeHref,
  trail,
  pageTitle,
  titleLoading,
  placement,
}: {
  homeHref: string;
  trail: BreadcrumbTrailItem[];
  pageTitle: string;
  /** Masque le libellé courant dans le fil (squelette uniquement sur le H1). */
  titleLoading?: boolean;
  placement: BreadcrumbTrailPlacement;
}) {
  return (
    <nav
      aria-label="Fil d'Ariane"
      className={cn(
        placement === "right" ? "max-w-full shrink-0" : "w-full",
      )}
    >
      <ol
        className={cn(
          "flex items-center gap-1.5",
          placement === "right" ? "justify-end whitespace-nowrap" : "flex-wrap",
        )}
      >
        <li>
          <Link
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground md:text-sm"
            href={homeHref}
          >
            Accueil
            <TrailSep />
          </Link>
        </li>
        {trail.map((item, index) => {
          const isLastTrail = index === trail.length - 1;
          const showSepAfter = !isLastTrail || !titleLoading;
          return (
            <li key={item.href}>
              <Link
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground md:text-sm"
                href={item.href}
              >
                {item.label}
                {showSepAfter ? <TrailSep /> : null}
              </Link>
            </li>
          );
        })}
        {titleLoading ? null : (
          <li className="text-xs font-medium text-foreground md:text-sm">{pageTitle}</li>
        )}
      </ol>
    </nav>
  );
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({
  pageTitle,
  pageDescription,
  titleLoading = false,
  descriptionLoading = false,
  descriptionLoadingFallback,
  actions,
  onBack,
  showTrail = true,
  trailPlacement = "right",
  homeHref = "/dashboard",
  trail = [],
  hideTitle = false,
}) => {
  const showDescription = descriptionLoading || Boolean(pageDescription);
  const descriptionNode = descriptionLoading ? (
    descriptionLoadingFallback ?? <PageBreadcrumbDescriptionSkeleton />
  ) : (
    pageDescription
  );

  const trailNode = showTrail ? (
    <BreadcrumbTrail
      homeHref={homeHref}
      trail={trail}
      pageTitle={pageTitle}
      titleLoading={titleLoading}
      placement={trailPlacement}
    />
  ) : null;

  const rightColumn =
    trailPlacement === "right" && (trailNode || actions) ? (
      <div className="ml-auto flex shrink-0 flex-col items-end gap-2">
        {trailNode}
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
    ) : actions ? (
      <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>
    ) : null;

  return (
    <header className="flex w-full min-w-0 flex-col gap-2 md:gap-2.5">
      {trailPlacement === "top" && trailNode}

      <div className="flex w-full min-w-0 items-start gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-1">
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
          <div
            className="min-w-0 flex-1"
            {...(titleLoading || descriptionLoading
              ? { role: "status" as const, "aria-label": t("layout.loading") }
              : {})}
          >
            {hideTitle ? null : titleLoading ? (
              <PageBreadcrumbTitleSkeleton />
            ) : (
              <h1 className="truncate text-xl font-semibold leading-tight text-foreground md:text-2xl md:leading-8">
                {pageTitle}
              </h1>
            )}
            {showDescription ? (
              <div className="mt-0.5 text-xs text-muted-foreground md:text-sm">
                {descriptionNode}
              </div>
            ) : null}
          </div>
        </div>
        {rightColumn}
      </div>
    </header>
  );
};

export default PageBreadcrumb;