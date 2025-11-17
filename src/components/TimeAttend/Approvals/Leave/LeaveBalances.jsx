// FILE: src/components/TimeAttend/Approvals/Leave/LeaveBalances.jsx
// Fix: header placed inside the scroll container; sticky within it, so it stays aligned with data.

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "/api",
  withCredentials: true,
});

const safeArray = (x) => (Array.isArray(x) ? x : []);
const toNum = (v, d = 0) => (Number.isFinite(+v) ? +v : d);

const EDIT_FIELDS = [
  ["Comp Offs", "compOffs"],
  ["Paternity Leave", "paternity"],
  ["Casual Leave", "casual"],
  ["Sick Leave", "sick"],
  ["Earned Leave", "earned"],
  ["Floater Leave", "floater"],
  ["Paid Time Off", "pto"],
  ["Unpaid Leave", "unpaid"],
  ["Special Leave", "special"],
  ["Maternity Leave", "maternity"],
];

const Cell = ({ used, entitlement }) => {
  const u = toNum(used);
  const e = toNum(entitlement, 12);
  return <div className="px-4 py-3 text-sm">{u > 0 || e > 0 ? `${u}/${e} days` : "-"}</div>;
};

function Drawer({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-white shadow-xl flex flex-col">
        <div className="px-5 py-4 border-b flex items-center justify-between">
          <div className="font-semibold">{title}</div>
          <button className="text-sm underline" onClick={onClose}>Close</button>
        </div>
        <div className="flex-1 overflow-auto p-5">{children}</div>
        <div className="border-t bg-gray-50 px-5 py-3">{footer}</div>
      </div>
    </div>
  );
}

export default function LeaveBalances() {
  const [rows, setRows] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [dept, setDept] = useState("All");
  const [loc, setLoc] = useState("All");
  const [emp, setEmp] = useState("All");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const [empsRes, balRes] = await Promise.all([
          API.get("/lb/employees/options"), // safe alias
          API.get("/lb/balances/ui"),       // safe alias
        ]);
        if (!mounted) return;
        setEmployees([{ id: "All", name: "Employee" }, ...safeArray(empsRes.data)]);
        setRows(safeArray(balRes.data));
        setErr(null);
      } catch (e) {
        if (!mounted) return;
        setEmployees([{ id: "All", name: "Employee" }]);
        setRows([]);
        setErr(e?.response?.data?.message || e.message || "Failed to load");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const baseRows = useMemo(() => safeArray(rows), [rows]);
  const depts = useMemo(() => ["All", ...Array.from(new Set(baseRows.map((r) => r.dept || "-")))], [baseRows]);
  const locs  = useMemo(() => ["All", ...Array.from(new Set(baseRows.map((r) => r.location || "-")))], [baseRows]);

  const filtered = useMemo(() => {
    let list = baseRows;
    if (dept !== "All") list = list.filter((r) => (r.dept || "-") === dept);
    if (loc !== "All")  list = list.filter((r) => (r.location || "-") === loc);
    if (emp !== "All")  list = list.filter((r) => r.id === emp);
    const s = q.trim().toLowerCase();
    if (s) list = list.filter(
      (r) =>
        (r.name || "").toLowerCase().includes(s) ||
        (r.empNo || "").toLowerCase().includes(s) ||
        (r.location || "").toLowerCase().includes(s) ||
        (r.dept || "").toLowerCase().includes(s)
    );
    return list;
  }, [baseRows, dept, loc, emp, q]);

  const startEdit = (row) => setEdit(JSON.parse(JSON.stringify(row)));
  const cancelEdit = () => setEdit(null);

  const saveEdit = async () => {
    try {
      const updates = EDIT_FIELDS.map(([, key]) => ({
        typeKey: key,
        used: toNum(edit?.balance?.[key]?.used, 0),
        entitlement: toNum(edit?.balance?.[key]?.entitlement, 12),
      }));
      const res = await API.put(`/lb/balances/${edit.id}/save`, {
        year: new Date().getFullYear(),
        updates,
        by: "HR-UI",
      });
      const fresh = res?.data?.data;
      if (fresh && typeof fresh === "object") {
        setRows((prev) => safeArray(prev).map((r) => (r.id === fresh.id ? fresh : r)));
      }
      setErr(null);
    } catch (e) {
      setErr(e?.response?.data?.message || e.message || "Failed to save");
    } finally {
      setEdit(null);
    }
  };

  const resetFilters = () => { setDept("All"); setLoc("All"); setEmp("All"); setQ(""); };

  // Important: header and rows must share EXACT template
  const gridCols = "min-w-[1280px] grid grid-cols-[220px_140px_160px_160px_repeat(6,160px)_120px]";
  const Th = ({ children, className = "" }) => (
    <div className={`px-4 py-3 text-xs font-semibold uppercase text-gray-500 ${className}`}>{children}</div>
  );

  return (
    <div className="space-y-4">
      <div className="border rounded bg-white overflow-hidden">
        {/* Filters (outside the scroller) */}
        <div className="px-4 py-3 border-b bg-white">
          <div className="flex flex-wrap items-center gap-2">
            <div className="text-lg font-semibold mr-auto">Leave balances</div>

            <select className="border rounded px-3 py-2 text-sm" value={emp} onChange={(e) => setEmp(e.target.value)}>
              {safeArray(employees).map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
            </select>

            <select className="border rounded px-3 py-2 text-sm" value={dept} onChange={(e) => setDept(e.target.value)}>
              {depts.map((d) => <option key={d} value={d}>{d === "All" ? "Department" : d}</option>)}
            </select>

            <select className="border rounded px-3 py-2 text-sm" value={loc} onChange={(e) => setLoc(e.target.value)}>
              {locs.map((d) => <option key={d} value={d}>{d === "All" ? "Location" : d}</option>)}
            </select>

            <input className="border rounded px-3 py-2 text-sm w-56" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="text-sm underline ml-1" onClick={resetFilters}>Reset</button>
          </div>
        </div>

        {err && <div className="px-4 py-2 text-sm text-red-600 bg-red-50 border-b">{String(err)}</div>}
        {loading && <div className="px-4 py-2 text-sm text-gray-500 border-b">Loading…</div>}

        {/* Single scroll container: header + rows */}
        <div className="h-[calc(100vh-260px)] overflow-auto">
          {/* Sticky header INSIDE the scroller -> stays aligned on horizontal scroll */}
          <div className={`${gridCols} sticky top-0 z-10 bg-gray-50 border-b`}>
            <Th>Employee Name</Th>
            <Th>Employee Number</Th>
            <Th>Department</Th>
            <Th>Location</Th>
            <Th>Sick Leave</Th>
            <Th>Paid Time Off</Th>
            <Th>Unpaid Leave</Th>
            <Th>Floater Leave</Th>
            <Th>Special Leave</Th>
            <Th>Maternity Leave</Th>
            <Th className="text-right">Actions</Th>
          </div>

          {/* Data rows share EXACT same grid template */}
          {filtered.map((r) => (
            <div key={r.id} className={`${gridCols} border-b last:border-b-0`}>
              <div className="px-4 py-3">
                <div className="text-sm font-medium">{r.name}</div>
                <div className="text-xs text-gray-500">{r.title}</div>
              </div>
              <div className="px-4 py-3 text-sm">{r.empNo}</div>
              <div className="px-4 py-3 text-sm">{r.dept}</div>
              <div className="px-4 py-3 text-sm">{r.location}</div>

              <Cell used={r.balance?.sick?.used} entitlement={r.balance?.sick?.entitlement} />
              <Cell used={r.balance?.pto?.used} entitlement={r.balance?.pto?.entitlement} />
              <Cell used={r.balance?.unpaid?.used} entitlement={r.balance?.unpaid?.entitlement} />
              <Cell used={r.balance?.floater?.used} entitlement={r.balance?.floater?.entitlement} />
              <Cell used={r.balance?.special?.used} entitlement={r.balance?.special?.entitlement} />
              <Cell used={r.balance?.maternity?.used} entitlement={r.balance?.maternity?.entitlement} />

              <div className="px-4 py-3 text-right">
                <button className="text-sm underline" onClick={() => startEdit(r)}>Edit</button>
              </div>
            </div>
          ))}

          {!filtered.length && !loading && (
            <div className="p-8 text-center text-sm text-gray-500">No employees match the current filters.</div>
          )}
        </div>
      </div>

      {/* Edit Drawer (unchanged logic; writes deltas + entitlements; updates the row) */}
      <Drawer
        open={!!edit}
        onClose={cancelEdit}
        title="Edit Leave Balance"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button className="px-3 py-2 text-sm" onClick={cancelEdit}>Cancel</button>
            <button className="px-3 py-2 text-sm border rounded bg-white hover:bg-gray-50" onClick={saveEdit}>Save</button>
          </div>
        }
      >
        {edit && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div><div className="text-gray-500">Employee name</div><div className="font-medium">{edit.name}</div></div>
              <div><div className="text-gray-500">Employee number</div><div className="font-medium">{edit.empNo}</div></div>
              <div><div className="text-gray-500">Department</div><div className="font-medium">{edit.dept}</div></div>
              <div><div className="text-gray-500">Location</div><div className="font-medium">{edit.location}</div></div>
            </div>

            <div className="space-y-4">
              {EDIT_FIELDS.map(([label, key]) => {
                const v = edit.balance?.[key] || { used: 0, entitlement: 12 };
                const pending = Math.max(toNum(v.entitlement) - toNum(v.used), 0).toFixed(2);
                return (
                  <div key={key} className="border rounded p-3">
                    <div className="text-xs text-gray-600 mb-2">{label}</div>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2">
                        <span className="w-20 text-gray-500">Used</span>
                        <input
                          type="number" min={0} step="0.25"
                          className="border rounded px-2 py-2 text-sm w-28"
                          value={toNum(v.used)}
                          onChange={(e)=>setEdit((p)=>({...p,balance:{...p.balance,[key]:{...p.balance[key],used:toNum(e.target.value)}}}))}
                        />
                      </label>
                      <label className="flex items-center gap-2">
                        <span className="w-20 text-gray-500">Entitled</span>
                        <input
                          type="number" min={0} step="0.25"
                          className="border rounded px-2 py-2 text-sm w-28"
                          value={toNum(v.entitlement,12)}
                          onChange={(e)=>setEdit((p)=>({...p,balance:{...p.balance,[key]:{...p.balance[key],entitlement:toNum(e.target.value,12)}}}))}
                        />
                      </label>
                      {/* Why: show real-time pending so HR sees effect before saving */}
                      <div className="ml-auto text-gray-600">
                        Pending: <span className="font-medium">{pending} days</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
