import Link from "next/link";
import { X } from "lucide-react";

import { RoleBadgeList } from "@/components/features/organization/chart/RoleBadge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { t } from "@/i18n/t";
import type { OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";
import { resolvePersonName } from "@/lib/org-chart/build-org-index";

export function DrawerOrgMemberQuick({
  person,
  index,
  open,
  onOpenChange,
  variant,
}: {
  person: OrgChartPersonIndex | null;
  index: Map<string, OrgChartPersonIndex>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant: "drawer" | "panel";
}) {
  if (!person) return null;

  const leadName = resolvePersonName(index, person.leadUserId);
  const pmName = resolvePersonName(index, person.pmUserId);

  const body = (
    <>
      <dl className="grid gap-2 text-sm sm:grid-cols-[auto_1fr]">
        <dt className="text-muted-foreground">Email</dt>
        <dd className="min-w-0 break-all">{person.email}</dd>
        <dt className="text-muted-foreground">{t("org.chart.field.department")}</dt>
        <dd>{person.departmentName ?? t("people.profile.unset")}</dd>
        <dt className="text-muted-foreground">{t("org.chart.field.pole")}</dt>
        <dd>{person.poleName ?? t("people.profile.unset")}</dd>
        <dt className="text-muted-foreground">{t("org.chart.field.lead")}</dt>
        <dd>{leadName ?? t("people.profile.unset")}</dd>
        <dt className="text-muted-foreground">{t("org.chart.field.pm")}</dt>
        <dd>{pmName ?? t("people.profile.unset")}</dd>
        <dt className="text-muted-foreground">{t("org.chart.field.roles")}</dt>
        <dd>
          <RoleBadgeList roles={person.roles} />
        </dd>
      </dl>
      <div className="mt-4">
        <Button type="button" asChild>
          <Link href={`/people/${person.userId}`}>{t("org.chart.quick.openFull")}</Link>
        </Button>
      </div>
    </>
  );

  if (variant === "panel") {
    if (!open) return null;
    return (
      <aside
        className="w-[320px] border-l border-border bg-card p-4"
        aria-label={t("org.chart.quick.title")}
      >
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-semibold">{person.fullName}</h2>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={t("org.chart.quick.close")}
            onClick={() => onOpenChange(false)}
          >
            <X size={18} aria-hidden />
          </Button>
        </div>
        {body}
      </aside>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{person.fullName}</DrawerTitle>
        </DrawerHeader>
        <div className="px-4 pb-2">{body}</div>
        <DrawerFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("org.chart.quick.close")}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}