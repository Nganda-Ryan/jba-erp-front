"use client";

import Link from "next/link";
import { CalendarCheck, ChartLine, FolderKanban, ListChecks } from "lucide-react";
import { Can } from "@/components/auth/Can";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { t } from "@/i18n/t";
import { DASHBOARD_ACCESS_ROLES, roleLabel } from "@/lib/rbac/roles";
import { useSessionUser } from "@/store/sessionUserStore";

export function RoutineClient() {
  const data = useSessionUser();

  if (!data) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {t("routine.sessionExpired")}
      </p>
    );
  }

  const firstName = data.fullName.split(" ")[0] ?? data.fullName;

  return (
    <div>
      <PageBreadcrumb
        pageTitle={t("routine.title")}
        pageDescription={t("routine.descriptionWithName", undefined, {
          firstName,
        })}
        homeHref="/routine"
      />

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarCheck className="size-5" aria-hidden />
                {t("routine.presence.title")}
              </CardTitle>
              <CardDescription>{t("routine.presence.description")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline">
                <Link href="/time/me?tab=presence">{t("routine.presence.cta")}</Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FolderKanban className="size-5" aria-hidden />
                {t("routine.timesheet.title")}
              </CardTitle>
              <CardDescription>
                {t("routine.timesheet.description")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline">
                <Link href="/time/me?tab=activities">{t("routine.timesheet.cta")}</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ListChecks className="size-5" aria-hidden />
              {t("routine.todo.title")}
            </CardTitle>
            <CardDescription>{t("routine.todo.description")}</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {t("routine.todo.empty")}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("routine.alert.title")}</CardTitle>
            <CardDescription>{t("routine.alert.description")}</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {t("routine.alert.empty")}
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">{t("routine.roles.label")}</span>
          {data.roles.map((role) => (
            <Badge key={role} variant="secondary">
              {roleLabel(role)}
            </Badge>
          ))}
          <Can rolesAny={DASHBOARD_ACCESS_ROLES}>
            <Button asChild variant="ghost">
              <Link href="/dashboard">
                <ChartLine className="size-4" aria-hidden />
                {t("routine.link.dashboard")}
              </Link>
            </Button>
          </Can>
        </div>
      </div>
    </div>
  );
}