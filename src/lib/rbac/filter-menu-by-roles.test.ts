import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { MenuItem } from "@/config/menus/types";
import { filterMenuByRoles } from "@/lib/rbac/filter-menu-by-roles";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";
import { ROLE } from "@/lib/rbac/roles";

const menu: MenuItem[] = [
  {
    label: "Temps",
    href: "/time/me",
    children: [
      { label: "Personnel", href: "/time/me" },
      {
        label: "Équipe",
        href: "/time/team",
        requiredRolesAny: ["LEAD_COMP"],
      },
    ],
  },
];

describe("filterMenuByRoles", () => {
  it("collapses a parent with a single visible child into a direct link", () => {
    const filtered = filterMenuByRoles(menu, ["DEV"]);
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0]?.label, "Temps");
    assert.equal(filtered[0]?.href, "/time/me");
    assert.equal(filtered[0]?.children, undefined);
  });

  it("keeps a submenu when two children remain", () => {
    const filtered = filterMenuByRoles(menu, ["LEAD_COMP"]);
    assert.equal(filtered[0]?.children?.length, 2);
  });

  it("hides Accès for DEV even with a catalogue permission leftover", () => {
    const reglages: MenuItem[] = [
      {
        label: "Réglages",
        href: "/admin/schedules",
        children: [
          {
            label: "Accès",
            href: "/admin/access",
            requiredAccess: ROUTE_ACCESS.adminAccess,
            requiredPermissionsAny: ["roles.read"],
          },
        ],
      },
    ];
    const filtered = filterMenuByRoles(reglages, ["DEV"], [], {
      permissionCodes: ["roles.read"],
    });
    assert.equal(filtered.length, 0);
  });

  it("hides Temps Équipe when DEV has timesheets.read but no team role", () => {
    const temps: MenuItem[] = [
      {
        label: "Temps",
        href: "/time/me",
        children: [
          { label: "Personnel", href: "/time/me" },
          {
            label: "Équipe",
            href: "/time/team",
            requiredTimeTeamAccess: true,
          },
        ],
      },
    ];
    const filtered = filterMenuByRoles(temps, ["DEV"], [], {
      permissions: [
        { code: "timesheets.read", scopeType: "global", scopeId: null },
        { code: "timesheets.write", scopeType: "global", scopeId: null },
      ],
      isProjectManager: false,
      isPoleLead: false,
    });
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0]?.href, "/time/me");
    assert.equal(filtered[0]?.children, undefined);
  });

  it("hides Temps Équipe when the user only has self attendance.write", () => {
    const temps: MenuItem[] = [
      {
        label: "Temps",
        href: "/time/me",
        children: [
          { label: "Personnel", href: "/time/me" },
          {
            label: "Équipe",
            href: "/time/team",
            requiredTimeTeamAccess: true,
          },
        ],
      },
    ];
    const filtered = filterMenuByRoles(temps, ["DEV"], [], {
      permissions: [{ code: "attendance.write", scopeType: "global", scopeId: null }],
      isProjectManager: false,
      isPoleLead: false,
    });
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0]?.href, "/time/me");
    assert.equal(filtered[0]?.children, undefined);
  });

  it("shows Réglages when only a non-schedules child is allowed", () => {
    const reglages: MenuItem[] = [
      {
        label: "Réglages",
        href: "/admin/schedules",
        children: [
          {
            label: "Horaires & Telegram",
            href: "/admin/schedules",
            requiredAccess: ROUTE_ACCESS.adminSchedules,
          },
          {
            label: "Accès",
            href: "/admin/access",
            requiredAccess: ROUTE_ACCESS.adminAccess,
          },
        ],
      },
    ];
    const filtered = filterMenuByRoles(reglages, [], [
      {
        roleCode: ROLE.ASS_ADMIN,
        scopeType: "GLOBAL",
        scopeId: null,
        isDelegate: false,
      },
    ]);
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0]?.href, "/admin/access");
    assert.equal(filtered[0]?.children, undefined);
  });
});
