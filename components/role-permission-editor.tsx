"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const roles = [
  "Owner / Admin",
  "HR",
  "Finance",
  "Operations",
  "Approver",
  "Viewer",
];
const modules = [
  "Workers",
  "Attendance",
  "Timesheets",
  "Assignments",
  "Payroll",
  "Invoices",
  "Expenses",
  "Reports",
];
const permissions = [
  "View",
  "Create",
  "Edit",
  "Delete / Void",
  "Approve",
  "Print",
  "Export",
] as const;
type Permission = (typeof permissions)[number];
type Matrix = Record<string, Record<string, Record<Permission, boolean>>>;
const STORAGE_KEY = "nizam-erp-permissions-v1";

function initialMatrix(): Matrix {
  return Object.fromEntries(
    roles.map((role) => [
      role,
      Object.fromEntries(
        modules.map((module) => {
          const workforce = [
            "Workers",
            "Attendance",
            "Timesheets",
            "Assignments",
          ].includes(module);
          const finance = ["Payroll", "Invoices", "Expenses"].includes(module);
          const reports = module === "Reports";
          const allowed = (permission: Permission) => {
            if (role === "Owner / Admin") return true;
            if (role === "Viewer") return permission === "View";
            if (role === "Approver")
              return (
                ["View", "Approve", "Print"].includes(permission) &&
                (module === "Timesheets" ||
                  module === "Payroll" ||
                  module === "Invoices" ||
                  reports)
              );
            if (role === "HR")
              return (
                permission === "View" ||
                (workforce &&
                  ["Create", "Edit", "Approve", "Print", "Export"].includes(
                    permission,
                  ))
              );
            if (role === "Finance")
              return (
                permission === "View" ||
                ((finance || reports) &&
                  ["Create", "Edit", "Approve", "Print", "Export"].includes(
                    permission,
                  ))
              );
            return (
              permission === "View" ||
              ((workforce || module === "Assignments") &&
                ["Create", "Edit", "Approve", "Print"].includes(permission))
            );
          };
          return [
            module,
            Object.fromEntries(
              permissions.map((permission) => [
                permission,
                allowed(permission),
              ]),
            ),
          ];
        }),
      ),
    ]),
  ) as Matrix;
}

export function RolePermissionEditor({
  onToast,
}: {
  onToast: (message: string) => void;
}) {
  const [matrix, setMatrix] = useState<Matrix>(() => initialMatrix());
  const [role, setRole] = useState("HR");
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      if (value) setMatrix({ ...initialMatrix(), ...JSON.parse(value) });
    } catch {
      /* Keep the defaults when storage is unavailable. */
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(matrix));
  }, [matrix, ready]);
  const setPermission = (
    module: string,
    permission: Permission,
    value: boolean,
  ) => {
    setMatrix((current) => ({
      ...current,
      [role]: {
        ...current[role],
        [module]: { ...current[role][module], [permission]: value },
      },
    }));
    setSaved(false);
  };
  return (
    <Card className="erp-panel">
      <CardContent className="permission-panel">
        <div className="permission-heading">
          <div>
            <strong>Role permission matrix</strong>
            <span>
              Configure view, write and approval access for each module.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="permission-role">
              Select role
            </label>
            <select
              id="permission-role"
              className="erp-select"
              value={role}
              onChange={(event) => setRole(event.target.value)}
            >
              {roles.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <Button
              size="sm"
              disabled={saved}
              onClick={() => {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(matrix));
                setSaved(true);
                onToast(`${role} permissions saved.`);
              }}
            >
              {saved ? "Saved" : "Save changes"}
            </Button>
          </div>
        </div>
        <div className="permission-scroll">
          <table className="permission-table">
            <thead>
              <tr>
                <th>Module</th>
                {permissions.map((permission) => (
                  <th key={permission}>{permission}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {modules.map((module) => (
                <tr key={module}>
                  <th scope="row">{module}</th>
                  {permissions.map((permission) => (
                    <td key={permission}>
                      <label className="permission-check">
                        <input
                          aria-label={`${permission} permission for ${module}`}
                          type="checkbox"
                          checked={
                            matrix[role]?.[module]?.[permission] ?? false
                          }
                          onChange={(event) =>
                            setPermission(
                              module,
                              permission,
                              event.target.checked,
                            )
                          }
                        />
                        <span className="sr-only">{permission}</span>
                      </label>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="permission-footnote">
          Changes are stored in this browser for the demo. Production roles
          should be enforced server-side.
        </p>
      </CardContent>
    </Card>
  );
}
