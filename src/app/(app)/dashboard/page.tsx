import type { Metadata } from "next";

import { DashboardClient } from "./DashboardClient";

export const metadata: Metadata = {
  title: "Ma Routine | JBA Digital",
};

export default function DashboardPage() {
  return <DashboardClient />;
}
