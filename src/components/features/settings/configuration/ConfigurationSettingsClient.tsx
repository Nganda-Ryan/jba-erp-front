"use client";

import { RemoteWorkConfigurationSection } from "@/components/features/settings/configuration/RemoteWorkConfigurationSection";

export function ConfigurationSettingsClient() {
  return (
    <div className="flex flex-col gap-4">
      <RemoteWorkConfigurationSection />
    </div>
  );
}