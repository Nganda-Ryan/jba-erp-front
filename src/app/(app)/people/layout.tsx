import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Annuaire | JBA Digital",
};

export default function PeopleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}