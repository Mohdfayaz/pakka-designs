// ================================================
// File: src/components/TimeAttend/Approvals/leave/comp-off/CompOffApprovals.jsx
// ================================================
import React, { useEffect, useState } from "react";
import {
  // ✅ Correct depth: 5 levels up to reach src/api/leaveApi
  approveCompOff,
  bulkCompOffApprovals,
  listCompOffApprovals,
  rejectCompOff,
} from "../../../../../api/leaveApi";

const StatusChip = ({ state }) => {
  const map = {
    PENDING_MANAGER: "bg-amber-100 text-amber-800",
    PENDING_HR: "bg-blue-100 text-blue-800",
    APPROVED: "bg-green-100 text-green-800",
    REJECTED_MANAGER: "bg-red-100 text-red-800",
    REJECTED_HR: "bg-red-100 text-red-800",
  };
  return (
    <span className={`px-2 py-1 text-xs rounded ${map[state] || "bg-gray-100 text-gray-800"}`}>
      {state}
    </span>
  );
};

export default function CompOffApprovals({ onChanged }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [sel, setSel] = useState(new Set());
  const [reason, setReason] = useState("");

  const pages = Math.max(1, Math.ceil(total / pageSize));

  const fetchData = async () => {
    setLoading(true);
    const { data, error } = await listCompOffApprovals({ page, pageSize, search });
    setLoading(false);
    if (error) { setItems([]); setTotal(0); return; }
    setItems(data.items || []);
    setTotal(data.total || 0);
  };

  useEffect(() => { fetchData(); }, [page, pageSize, search]);

  const toggle = (id) => {
    const next = new Set(sel);
    next.has(id) ? next.delete(id) : next.add(id);
    setSel(next);
  };

  const doApprove = async (id) => {
    const { error } = await approveCompOff(id, reason ? { reason } : {});
    if (!error) { onChanged?.(); fetchData(); }
  };
  const doReject = async (id) => {
    const { error } = await rejectCompOff(id, reason ? { reason } : {});
    if (!error) { onChanged?.(); fetchData(); }
  };

  const doBulk = async (mode) => {
    if (!sel.size) return;
    const body = { action: mode, ids: Array.from(sel), reason: reason || undefined };
    const { data, error } = await bulkCompOffApprovals(body);
    if (!error) {
      onChanged?.();
      fetchData();
      setSel(new Set());
      if (data?.results?.length) {
        const ok = data.results.filter((r) => r.ok).length;
        const fail = data.results.length - ok;
        alert(`Bulk ${mode}: ${ok} ok, ${fail} failed.`);
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="flex items-end justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl font-semibold">Comp Off Approvals</h2>
          <p className="text-xs text-gray-500">Manager ➜ HR workflow (unified endpoints)</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            placeholder="Search…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border rounded px-3 py-2 text-sm"
          />
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value) || 10); setPage(1); }}
            className="border rounded px-2 py-2 text-sm"
          >
            {[10, 20, 50].map((n) => <option key={n} value={n}>{n}/page</option>)}
          </select>
        </div>
      </div>

      <div className="mb-3 flex items-center gap-2">
        <span className="text-sm text-gray-600">Selected: {sel.size}</span>
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason (optional)"
          className="ml-auto border rounded px-2 py-1.5 text-sm"
          style={{ minWidth: 220 }}
        />
        <button onClick={() => doBulk("approve")} className="px-3 py-1.5 text-sm rounded bg-green-600 text-white" disabled={!sel.size}>Bulk Approve</button>
        <button onClick={() => doBulk("reject")} className="px-3 py-1.5 text-sm rounded bg-red-600 text-white" disabled={!sel.size}>Bulk Reject</button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {["", "Employee", "Manager", "Dates", "Days", "Status", "Note", "Actions"].map((h) => (
                <th key={h} className="p-3 text-left font-semibold text-gray-600">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="p-6 text-center text-gray-500">Loading…</td></tr>
            ) : items.length ? (
              items.map((r) => (
                <tr key={r.id} className="border-b">
                  <td className="p-3">
                    <input type="checkbox" checked={sel.has(r.id)} onChange={() => toggle(r.id)} />
                  </td>
                  <td className="p-3">{r.employeeName}</td>
                  <td className="p-3">{r.managerName}</td>
                  <td className="p-3">
                    <div className="max-w-[280px] truncate" title={(r.dates || []).join(", ")}>
                      {(r.dates || []).join(", ")}
                    </div>
                  </td>
                  <td className="p-3">{r.requested_days}{r.half_day ? " (½)" : ""}</td>
                  <td className="p-3"><StatusChip state={r.state} /></td>
                  <td className="p-3">{r.note || "-"}</td>
                  <td className="p-3 space-x-2">
                    <button onClick={() => doApprove(r.id)} className="px-3 py-1 rounded bg-green-600 text-white">Approve</button>
                    <button onClick={() => doReject(r.id)} className="px-3 py-1 rounded bg-red-600 text-white">Reject</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={8} className="p-6 text-center text-gray-500">No items</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        <button className="px-3 py-1.5 border rounded" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
        <span className="text-sm">Page {page} / {pages}</span>
        <button className="px-3 py-1.5 border rounded" disabled={page >= pages} onClick={() => setPage((p) => Math.min(pages, p + 1))}>Next</button>
      </div>
    </div>
  );
}
