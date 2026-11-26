"use client";

import { useSidebar } from "@/context/SidebarContext";

export default function Backdrop() {
  const { isMobileOpen, closeMobileSidebar } = useSidebar();
  if (!isMobileOpen) return null;

  return (
    <button
      type="button"
      className="fixed inset-x-0 top-0 bottom-16 z-40 bg-black/50 lg:hidden"
      aria-label="Fermer le menu"
      onClick={closeMobileSidebar}
    />
  );
}
