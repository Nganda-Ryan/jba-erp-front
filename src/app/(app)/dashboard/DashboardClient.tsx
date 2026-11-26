"use client";

import Link from "next/link";
import { CalendarCheck, FolderKanban, Gauge, ListChecks } from "lucide-react";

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
import { PILOTAGE_ROLES, roleLabel } from "@/lib/rbac/roles";
import { useSessionUser } from "@/store/sessionUserStore";

export function DashboardClient() {
  const data = useSessionUser();

  if (!data) {
    return (
      <p className="text-sm text-destructive" role="alert">
        Session expirée. Reconnectez-vous pour ouvrir Ma Routine.
      </p>
    );
  }

  const firstName = data.fullName.split(" ")[0] ?? data.fullName;

  return (
    <div>
      <PageBreadcrumb
        pageTitle="Ma Routine"
        pageDescription={`Bonjour ${firstName} : présence, temps et file du jour.`}
      />

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarCheck className="size-5" aria-hidden />
                Présence aujourd’hui
              </CardTitle>
              <CardDescription>
                À déclarer. Le registre n’est pas encore calculé par l’API.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/presence">Ouvrir Présence</Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FolderKanban className="size-5" aria-hidden />
                Timesheet du jour
              </CardTitle>
              <CardDescription>
                Saisir les heures avant de partir. Aucune ligne n’est encore
                disponible.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline">
                <Link href="/projects">Saisir le temps</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ListChecks className="size-5" aria-hidden />
              À faire aujourd’hui
            </CardTitle>
            <CardDescription>
              Maximum 5 actions. La file se remplira avec les validations N+1
              et les relances outil.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Rien à valider pour le moment. Quand une tâche arrivera, elle
            s’affichera ici avec un seul bouton.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alerte</CardTitle>
            <CardDescription>
              Une seule alerte critique à la fois, pour ne pas diluer l’attention.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Aucune alerte rouge. Le flux s’alimentera sur le cockpit de
            pilotage.
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Casquettes</span>
          {data.roles.map((role) => (
            <Badge key={role} variant="secondary">
              {roleLabel(role)}
            </Badge>
          ))}
          <Can rolesAny={PILOTAGE_ROLES}>
            <Button asChild variant="ghost">
              <Link href="/pilotage">
                <Gauge className="size-4" aria-hidden />
                Pilotage Direction
              </Link>
            </Button>
          </Can>
        </div>
      </div>
    </div>
  );
}
