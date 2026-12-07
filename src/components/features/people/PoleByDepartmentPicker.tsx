"use client";

import { Eraser } from "lucide-react";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { useDepartmentList } from "@/hooks/useDepartments";
import { useCompetencyPoleList } from "@/hooks/useCompetencyPoles";
import { t } from "@/i18n/t";

export function PoleByDepartmentPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: string | null;
  onChange: (poleId: string | null) => void;
  disabled?: boolean;
}) {
  const departmentsQuery = useDepartmentList();
  const polesQuery = useCompetencyPoleList();
  const departments = departmentsQuery.data?.data ?? [];
  const poles = polesQuery.data?.data ?? [];

  const departmentNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const department of departments) {
      map.set(department.id, department.name);
    }
    return map;
  }, [departments]);

  const options: Option[] = useMemo(() => {
    const sorted = [...poles].sort((a, b) => {
      const deptA = departmentNameById.get(a.departmentId) ?? "";
      const deptB = departmentNameById.get(b.departmentId) ?? "";
      const byDept = deptA.localeCompare(deptB, "fr");
      if (byDept !== 0) return byDept;
      return a.name.localeCompare(b.name, "fr");
    });
    return sorted.map((pole) => ({
      value: pole.id,
      label: `${departmentNameById.get(pole.departmentId) ?? "-"} · ${pole.name}`,
      keywords: [pole.code, pole.name],
    }));
  }, [poles, departmentNameById]);

  const pending = departmentsQuery.isPending || polesQuery.isPending;

  return (
    <div className="flex items-center gap-2">
      <Combobox
        className="min-w-0 flex-1"
        value={value ?? ""}
        disabled={disabled}
        isLoading={pending}
        options={options}
        placeholder={t("people.profile.picker.pole")}
        emptyMessage={t("people.profile.picker.empty")}
        onChange={(next) => onChange(next || null)}
      />
      {value ? (
        <Button
          type="button"
          variant="outline"
          className="size-10 shrink-0 px-0 sm:size-8"
          disabled={disabled}
          aria-label={t("people.profile.picker.clear")}
          onClick={() => onChange(null)}
        >
          <Eraser className="size-4" aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}