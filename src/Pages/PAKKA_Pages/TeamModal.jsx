// ===============================================
// frontend/src/Pages/PAKKA_Pages/TeamModal.jsx
// ===============================================
import React, { useMemo, useState } from "react";

/** Why: normalize 0/1/"true" variants coming from backend. */
const toBool = (v) => {
  if (v === true || v === 1) return true;
  if (v === false || v === 0 || v == null) return false;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    if (["1", "true", "yes", "y"].includes(s)) return true;
    if (["0", "false", "no", "n"].includes(s)) return false;
  }
  return Boolean(v);
};


function useEmployeeResolver(employees = []) {
  return useMemo(() => {
    const fullName = (e) => {
      if (!e) return "";

      // Try different name field combinations
      if (e.name) return e.name;
      if (e.Display_name) return e.Display_name;
      if (e.FullName) return e.FullName;
      if (e.First_name && e.Last_name) return `${e.First_name} ${e.Last_name}`;
      if (e.firstName && e.lastName) return `${e.firstName} ${e.lastName}`;
      if (e.First_name) return e.First_name;
      if (e.firstName) return e.firstName;

      return "";
    };

    const byId = new Map(); // Map IDs to names
    const valueToName = new Map(); // Map any value to name

    const idLikeKeys = [
      "id",
      "Emp_id",
      "empId",
      "employee_id",
      "Employee_id",
      "EMP_ID",
    ];

    const codeLikeKeys = [
      "employeeCode",
      "Employee_code",
      "employee_code",
      "emp_code",
      "Emp_code",
      "code",
      "Code",
      "Ecode",
    ];

    employees.forEach((e) => {
      const name = fullName(e);
      if (!name) return; // Skip if no valid name

      // Index all ID-like fields
      [...idLikeKeys, ...codeLikeKeys].forEach((k) => {
        const v = e?.[k];
        if (v !== undefined && v !== null && v !== "") {
          const key = String(v);
          byId.set(key, name);
          valueToName.set(key.toLowerCase(), name);
        }
      });

      // Index email
      const email = e?.Email || e?.email || e?.Work_email;
      if (email) {
        valueToName.set(String(email).toLowerCase(), name);
      }

      // Catch-all: map ANY field value to this name
      Object.keys(e).forEach((k) => {
        const v = e[k];
        if (v == null) return;
        const t = typeof v;
        if (t === "string" || t === "number" || t === "boolean") {
          const key = String(v).toLowerCase();
          if (!valueToName.has(key)) {
            valueToName.set(key, name);
          }
        }
      });
    });

    console.log("🔍 Employee Resolver - Indexed employees:", {
      totalEmployees: employees.length,
      byIdSize: byId.size,
      valueToNameSize: valueToName.size,
      sampleMappings: Array.from(byId.entries()).slice(0, 5),
    });

    const resolveOne = (val) => {
      if (val == null || val === "") return "";

      // If it's already an object with a name
      if (typeof val === "object") {
        const maybe =
          val?.id ?? val?.Emp_id ?? val?.empId ?? val?.employeeCode ?? "";
        const nm = fullName(val);
        if (nm) return nm;
        if (maybe) {
          const s = String(maybe);
          const resolved = byId.get(s) || valueToName.get(s.toLowerCase());
          console.log(`🔍 Resolved object value ${s} to:`, resolved || s);
          return resolved || s;
        }
        return "";
      }

      const s = String(val);
      const resolved = byId.get(s) || valueToName.get(s.toLowerCase()) || s;

      console.log(`🔍 Resolved "${val}" to:`, resolved);
      return resolved;
    };

    const resolveMany = (value) => {
      if (Array.isArray(value)) {
        return value.map(resolveOne).filter(Boolean).join(", ");
      }
      if (value == null) return "";
      return String(value)
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
        .map(resolveOne)
        .join(", ");
    };

    return { resolveOne, resolveMany };
  }, [employees]);
}

/** Compact project meta row. Accepts `employees` for ID->name and `clients` for code/manager fallback. */

function MetaBar({ project, employees = [], clients = [] }) {
  const { resolveOne, resolveMany } = useEmployeeResolver(employees);

  const pick = (...keys) => {
    for (const k of keys) {
      const v = project?.[k];
      if (v !== undefined && v !== null && v !== "") return v;
    }
    return "";
  };

  // Find client record
  const clientMatch =
    clients.find((c) => String(c.id) === String(project?.clientId)) ||
    clients.find((c) => String(c.name) === String(project?.clientName)) ||
    null;

  // const clientName =
  //   pick("clientName", "client_name", "Client_name") ||
  //   clientMatch?.name ||
  //   "—";

  // ✅ FIX: Always prefer the client record's name over stored clientName
const clientName = clientMatch?.name || pick("clientName", "client_name", "Client_name") || "—";

  const clientCode =
    pick("clientCode", "client_code", "Client_code", "Code") ||
    clientMatch?.code ||
    clientMatch?.clientCode ||
    String(project?.clientId || "—");

  const clientManagerRaw =
    pick("clientManager", "client_manager", "Client_manager") ||
    clientMatch?.clientManager ||
    "";
  const clientManagerName = resolveMany(clientManagerRaw) || "—";

  const projectManagersRaw =
    pick("projectManagers", "project_managers", "manager") || "";
  const projectManagersName = resolveMany(projectManagersRaw) || "—";

  return (
    <div className="px-6 pt-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-lg border bg-white p-3">
        <div className="text-sm">
          <div className="text-gray-500 text-xs">Client</div>
          <div className="font-medium">{clientName}</div>
          <div className="text-xs text-gray-400">
            ID: {project?.clientId || clientCode}
          </div>
        </div>
        <div className="text-sm">
          <div className="text-gray-500 text-xs">Client Manager</div>
          <div className="font-medium">{clientManagerName}</div>
        </div>
        <div className="text-sm">
          <div className="text-gray-500 text-xs">Project Manager</div>
          <div className="font-medium">{projectManagersName}</div>
        </div>
        <div className="text-sm">
          <div className="text-gray-500 text-xs">Client Code</div>
          <div className="font-medium">{clientCode}</div>
        </div>
      </div>
    </div>
  );
}

/** Filters + Team table + MetaBar. */
export function TeamTable({
  project,
  team = [],
  employees = [],
  clients = [],
  onEdit,
  onRemove,
  filters,
  onFiltersChange,
}) {
  const [local, setLocal] = useState({ status: "", type: "", search: "" });
  const f = filters ?? local;
  const setF =
    onFiltersChange ??
    ((updater) => {
      setLocal((prev) =>
        typeof updater === "function" ? updater(prev) : updater
      );
    });

  const filtered = useMemo(() => {
    const s = (f.search || "").trim().toLowerCase();
    return (team || []).filter((r) => {
      const byType = f.type
        ? String(r.allocationType || "").toLowerCase() === f.type.toLowerCase()
        : true;
      const byStatus = f.status
        ? String(project?.status || "").toLowerCase() === f.status.toLowerCase()
        : true;
      const bySearch = s
        ? `${r.resourceName || ""} ${r.department || ""} ${
            r.departmentType || ""
          } ${r.billingRole || ""}`
            .toLowerCase()
            .includes(s)
        : true;
      return byType && byStatus && bySearch;
    });
  }, [f, team, project]);

  return (
    <>
      <MetaBar project={project} employees={employees} clients={clients} />

      {/* Filters */}
      <div className="flex items-center gap-3 p-4">
        <select
          className="border px-3 py-2 rounded-md text-sm"
          value={f.status || ""}
          onChange={(e) => setF((cur) => ({ ...cur, status: e.target.value }))}
          title="Project-level status filter"
        >
          <option value="">Allocation Status</option>
          <option value="Active">Active</option>
          <option value="Closed">Closed</option>
        </select>
        <select
          className="border px-3 py-2 rounded-md text-sm"
          value={f.type || ""}
          onChange={(e) => setF((cur) => ({ ...cur, type: e.target.value }))}
        >
          <option value="">Allocation Type</option>
          <option value="Billable">Billable</option>
          <option value="Non-Billable">Non-Billable</option>
        </select>
        <input
          type="text"
          placeholder="Search name/role/department"
          className="border px-3 py-2 rounded-md text-sm w-64"
          value={f.search || ""}
          onChange={(e) => setF((cur) => ({ ...cur, search: e.target.value }))}
        />
      </div>

      {/* Team Table */}
      <div className="overflow-x-auto px-6 pb-6">
        <table className="min-w-full border rounded-lg">
          <thead className="bg-indigo-100 text-indigo-700">
            <tr>
              <th className="py-2 px-3 text-left">Name</th>
              <th className="py-2 px-3 text-left">Department</th>
              <th className="py-2 px-3 text-left">Sub Department</th>
              <th className="py-2 px-3 text-left">Allocation Duration</th>
              <th className="py-2 px-3 text-left">Allocation Billability</th>
              <th className="py-2 px-3 text-left">Billing Role</th>
              <th className="py-2 px-3 text-left">Bill Rate</th>
              <th className="py-2 px-3 text-left">Allocation % / Hours</th>
              <th className="py-2 px-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length ? (
              filtered.map((r, i) => (
                <tr key={r.empId || i} className="border-t">
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2">
                      {/* <span>{r.resourceName || "—"}</span>
                      {toBool(r.isTeamHead) && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                          Head
                        </span>
                      )} */}
                      <span>
                        {(() => {
                          // Try to resolve the employee name
                          const employee = employees.find(
                            (emp) =>
                              String(emp.id) === String(r.empId) ||
                              String(emp.Emp_id) === String(r.empId)
                          );

                          const displayName = employee
                            ? employee.name ||
                              employee.Display_name ||
                              `${employee.First_name || ""} ${
                                employee.Last_name || ""
                              }`.trim()
                            : r.resourceName || "Unknown";

                          console.log(
                            `🔍 Displaying name for empId ${r.empId}:`,
                            displayName
                          );
                          return displayName;
                        })()}
                      </span>
                    </div>
                  </td>
                  {/* <td className="py-2 px-3">{r.departmentType || "—"}</td> */}
                  <td className="py-2 px-3">{r.departmentParentName || r.departmentType || "—"}</td>
                  <td className="py-2 px-3">{r.department || "—"}</td>
                  <td className="py-2 px-3">
                    {(r.startDate || "NA") + " - " + (r.endDate || "NA")}
                  </td>
                  <td className="py-2 px-3">{r.allocationType || "—"}</td>
                  <td className="py-2 px-3">{r.billingRole || "—"}</td>
                  <td className="py-2 px-3">{r.billingRate ?? "NA"}</td>
                  <td className="py-2 px-3">
                    {r.allocation || r.hours || "—"}
                  </td>
                  <td className="py-2 px-3 space-x-2">
                    <button
                      onClick={() => onEdit && onEdit(r)}
                      className="text-indigo-600 hover:underline text-sm font-medium"
                      title="Edit this member"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onRemove && onRemove(r.empId)}
                      className="text-red-600 hover:underline text-sm font-medium"
                      title="Remove this member from project"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="py-4 text-center text-gray-500">
                  No team members found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

/** Modal wrapper: header + MetaBar/filters/table. */
export default function TeamModal({
  isOpen,
  onClose,
  project,
  team,
  employees = [],
  clients = [],
  onEdit,
  onRemove,
}) {
  if (!isOpen || !project) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-6xl max-h-[95vh] overflow-auto">
        {/* Header */}
        <div className="flex justify-between items-center border-b p-4">
          <h3 className="text-xl font-bold text-gray-800">Team Allocation</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 text-2xl"
          >
            &times;
          </button>
        </div>

        {/* Meta + filters + table */}
        <TeamTable
          project={project}
          team={team}
          employees={employees}
          clients={clients}
          onEdit={onEdit}
          onRemove={onRemove}
        />
      </div>
    </div>
  );
}

/*
USAGE (in Projects.jsx):

<TeamModal
  isOpen={isTeamModalOpen}
  onClose={closeTeamModal}
  project={viewingProject}
  team={viewingTeam}
  employees={availableResources}  // <-- pass employees for ID->name
  clients={clients}               // <-- pass clients for code/manager fallback
  onEdit={(member) => console.log("edit", member)}
  onRemove={(id) => console.log("remove", id)}
/>
*/
