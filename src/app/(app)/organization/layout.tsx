import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Organisation | JBA Digital",
};

export default function OrganizationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
