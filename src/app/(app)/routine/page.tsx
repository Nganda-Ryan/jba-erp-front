import type { Metadata } from "next";

import { RoutineClient } from "./RoutineClient";
import { t } from "@/i18n/t";

export const metadata: Metadata = {
  title: `${t("routine.title")} | JBA Digital`,
};

export default function RoutinePage() {
  return <RoutineClient />;
}