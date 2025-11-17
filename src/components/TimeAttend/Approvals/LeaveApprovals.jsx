// File: src/components/TimeAttend/Approvals/LeaveApprovals.jsx
// ---------------------------------------------------------------------------
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FiSearch,
  FiRefreshCw,
  FiDownload,
  FiCheck,
  FiX,
  FiChevronDown,
  FiMoreVertical,
  FiMessageSquare,
  FiType,
  FiCalendar,
} from "react-icons/fi";
import { timeAttendApi } from "../../../services/timeAttendApi";

const cls = (...xs) => xs.filter(Boolean).join(" ");
const initials = (name) => {
  const p = String(name || "").trim().split(/\s+/);
  if (!p.length) return "?";
  if (p.length === 1) return p[0][0]?.toUpperCase() ?? "?";
  return `${p[0][0]}${p[p.length - 1][0]}`.toUpperCase();
};
const download = (filename, text) => {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
};

// helpers to prefill dates from "DD/MM/YYYY - DD/MM/YYYY"
function parseGbToIso(s) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((s || "").trim());
  if (!m) return "";
  const [_, dd, mm, yyyy] = m;
  return `${yyyy}-${mm}-${dd}`;
}
function parseLeaveDatesLabel(label) {
  if (!label) return { from: "", to: "" };
  const parts = String(label).split("-").map((x) => x.trim());
  if (parts.length === 1) {
    const iso = parseGbToIso(parts[0]);
    return { from: iso, to: iso };
  }
  return { from: parseGbToIso(parts[0]), to: parseGbToIso(parts[1]) };
}

export default function LeaveApprovals() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [dept, setDept] = useState("");
  const [loc, setLoc] = useState("");
  const [leaveType, setLeaveType] = useState("");
  const [status, setStatus] = useState("pending");
  const [q, setQ] = useState("");

  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [selected, setSelected] = useState(new Set());

  // NEW: actions modal state
  const [actionsFor, setActionsFor] = useState(null); // row object or null
  const [actionMode, setActionMode] = useState(null); // "comment" | "type" | "dates" | null
  const [commentVal, setCommentVal] = useState("");
  const [typeVal, setTypeVal] = useState("");
  const [fromVal, setFromVal] = useState("");
  const [toVal, setToVal] = useState("");
  const [saving, setSaving] = useState(false);

  const searchRef = useRef(null);
  useEffect(() => {
    if (searchRef.current) clearTimeout(searchRef.current);
    searchRef.current = setTimeout(() => {
      setPage(1);
      void load();
    }, 350);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await timeAttendApi.getPendingLeaveApprovals({
        department: dept || undefined,
        location: loc || undefined,
        leaveType: leaveType || undefined,
        status,
        search: q || undefined,
        page,
        pageSize,
      });
      setRows(Array.isArray(data?.items) ? data.items : []);
      setTotal(Number(data?.total || 0));
    } catch (e) {
      setRows([]);
      setTotal(0);
      setError(e?.response?.data?.message || e?.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, dept, loc, leaveType]);

  const toggleAll = (checked) => {
    if (checked) setSelected(new Set(rows.map((r) => r.id)));
    else setSelected(new Set());
  };
  const toggleOne = (id) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  async function bulk(action) {
    if (!selected.size) return;
    await timeAttendApi.bulkAction({ action, ids: Array.from(selected) });
    setSelected(new Set());
    await load();
  }
  async function approveOne(id) {
    await timeAttendApi.approveOne(id);
    const next = new Set(selected);
    next.delete(id);
    setSelected(next);
    await load();
  }
  async function rejectOne(id) {
    const reason = window.prompt("Reject reason (optional)") || null;
    await timeAttendApi.rejectOne(id, reason);
    const next = new Set(selected);
    next.delete(id);
    setSelected(next);
    await load();
  }

  // NEW: open the ⋯ actions modal
  function openActions(row) {
    setActionsFor(row);
    setActionMode(null);
    setCommentVal("");
    setTypeVal(row?.leaveType || "");
    const parsed = parseLeaveDatesLabel(row?.leaveDates);
    setFromVal(parsed.from);
    setToVal(parsed.to);
  }
  function closeActions() {
    if (saving) return;
    setActionsFor(null);
    setActionMode(null);
    setCommentVal("");
    setTypeVal("");
    setFromVal("");
    setToVal("");
  }
  async function submitAction() {
    if (!actionsFor || !actionMode) return;
    try {
      setSaving(true);
      if (actionMode === "comment") {
        const c = (commentVal || "").trim();
        if (!c) return;
        await timeAttendApi.addComment(actionsFor.id, c);
      } else if (actionMode === "type") {
        const t = (typeVal || "").trim();
        if (!t) return;
        await timeAttendApi.changeLeaveType(actionsFor.id, t);
      } else if (actionMode === "dates") {
        if (!fromVal || !toVal) return;
        if (new Date(fromVal) > new Date(toVal)) {
          alert("From Date cannot be after To Date.");
          return;
        }
        await timeAttendApi.changeLeaveDates(actionsFor.id, fromVal, toVal);
      }
      await load();
      closeActions();
    } catch (e) {
      console.error(e);
      alert(e?.response?.data?.message || "Action failed");
    } finally {
      setSaving(false);
    }
  }

  const csv = useMemo(() => {
    const head = [
      "Employee",
      "Department",
      "Location",
      "Leave Dates",
      "Leave Type",
      "Status",
      "Last Action By",
      "Next Approvers",
      "Leave Note",
    ];
    const lines = rows.map((r) => [
      r.employeeName,
      r.department || "-",
      r.location || "-",
      r.leaveDates || "-",
      r.leaveType || "-",
      r.status || "-",
      r.lastActionBy || "-",
      r.nextApprovers || "-",
      (r.note || "").replace(/\n/g, " "),
    ]);
    return [head, ...lines]
      .map((arr) =>
        arr
          .map((c) => {
            const s = String(c ?? "");
            return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
          })
          .join(",")
      )
      .join("\n");
  }, [rows]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const showingFrom = rows.length ? (page - 1) * pageSize + 1 : 0;
  const showingTo = (page - 1) * pageSize + rows.length;

  return (
    <div className="space-y-3">
      {/* Filters */}
      <div className="sticky top-0 z-10 bg-gray-50 border border-gray-200 rounded-lg p-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <select
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              className="appearance-none pl-3 pr-8 py-1.5 border rounded-md text-sm bg-white"
            >
              <option value="">Department</option>
              <option>SAP</option>
              <option>Non-SAP</option>
              <option>Management</option>
              <option>Recruitment</option>
            </select>
            <FiChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-500" />
          </div>

          <div className="relative">
            <select
              value={loc}
              onChange={(e) => setLoc(e.target.value)}
              className="appearance-none pl-3 pr-8 py-1.5 border rounded-md text-sm bg-white"
            >
              <option value="">Location</option>
              <option>Head Office</option>
              <option>Chennai</option>
              <option>Vellore</option>
              <option>State office - Telangana</option>
            </select>
            <FiChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-500" />
          </div>

          <div className="relative">
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
              className="appearance-none pl-3 pr-8 py-1.5 border rounded-md text-sm bg-white"
            >
              <option value="">Leave Type</option>
              <option>Sick Leave</option>
              <option>Casual Leave</option>
              <option>Earned Leave</option>
              <option>Unpaid Leave</option>
            </select>
            <FiChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-500" />
          </div>

          <div className="relative">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="appearance-none pl-3 pr-8 py-1.5 border rounded-md text-sm bg-white"
            >
              <option value="pending">Leave Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <FiChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-500" />
          </div>

          <div className="relative flex-1 min-w-[220px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              className="w-full pl-9 pr-3 py-1.5 border rounded-md text-sm bg-white"
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() =>
                download("pending_leave_approvals.csv", csv)
              }
              className="px-3 py-1.5 text-sm border rounded-md bg-white hover:bg-gray-50 inline-flex items-center gap-2"
              title="Download CSV"
            >
              <FiDownload /> Download
            </button>
            <button
              onClick={() => {
                setPage(1);
                void load();
              }}
              className="px-3 py-1.5 text-sm border rounded-md bg-white hover:bg-gray-50 inline-flex items-center gap-2"
              title="Refresh"
            >
              <FiRefreshCw /> Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Bulk toolbar */}
      <div className="flex items-center gap-2">
        <button
          disabled={!selected.size}
          onClick={() => bulk("approve")}
          className={cls(
            "px-3 py-1.5 text-sm rounded-md border inline-flex items-center gap-2",
            selected.size
              ? "bg-green-600 border-green-600 text-white hover:brightness-95"
              : "bg-white border-gray-200 text-gray-400 cursor-not-allowed"
          )}
        >
          <FiCheck /> Approve
        </button>
        <button
          disabled={!selected.size}
          onClick={() => bulk("reject")}
          className={cls(
            "px-3 py-1.5 text-sm rounded-md border inline-flex items-center gap-2",
            selected.size
              ? "bg-red-600 border-red-600 text-white hover:brightness-95"
              : "bg-white border-gray-200 text-gray-400 cursor-not-allowed"
          )}
        >
          <FiX /> Reject
        </button>
        <span className="text-xs text-gray-500">
          Selected: {selected.size}
        </span>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
        <div className="flex items-center justify-between px-3 py-2 text-xs text-gray-600 bg-gray-50 border-b">
          <span>
            Showing {rows.length ? (page - 1) * pageSize + 1 : 0}-{(page - 1) * pageSize + rows.length} of {total}
          </span>
          <span>Total: {total}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[1000px] w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-2 border-b border-gray-200 w-10">
                  <input
                    type="checkbox"
                    checked={rows.length > 0 && selected.size === rows.length}
                    onChange={(e) => toggleAll(e.target.checked)}
                  />
                </th>
                <th className="p-2 border-b text-left">Employee</th>
                <th className="p-2 border-b text-left">Department</th>
                <th className="p-2 border-b text-left">Location</th>
                <th className="p-2 border-b text-left">Leave Dates</th>
                <th className="p-2 border-b text-left">Leave Type</th>
                <th className="p-2 border-b text-left">Status</th>
                <th className="p-2 border-b text-left">Last Action By</th>
                <th className="p-2 border-b text-left">Next Approvers</th>
                <th className="p-2 border-b text-left">Leave Note</th>
                <th className="p-2 border-b text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={11} className="p-6">
                    <div className="animate-pulse space-y-3">
                      <div className="h-3 bg-gray-200 rounded" />
                      <div className="h-3 bg-gray-200 rounded" />
                      <div className="h-3 bg-gray-200 rounded" />
                    </div>
                  </td>
                </tr>
              )}
              {!loading && error && (
                <tr>
                  <td colSpan={11} className="p-6 text-red-600">
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && rows.length === 0 && (
                <tr>
                  <td colSpan={11} className="p-6 text-gray-500">
                    No pending requests
                  </td>
                </tr>
              )}
              {!loading &&
                !error &&
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="p-2 border-t">
                      <input
                        type="checkbox"
                        checked={selected.has(r.id)}
                        onChange={() => toggleOne(r.id)}
                      />
                    </td>
                    <td className="p-2 border-t">
                      <div className="flex items-start gap-2">
                        <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold">
                          {initials(r.employeeName)}
                        </div>
                        <div className="leading-tight">
                          <div className="font-medium text-gray-900">
                            {r.employeeName}
                          </div>
                          <div className="text-[11px] text-gray-500">
                            {r.designation || "-"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-2 border-t">{r.department || "-"}</td>
                    <td className="p-2 border-t">{r.location || "-"}</td>
                    <td className="p-2 border-t">{r.leaveDates || "-"}</td>
                    <td className="p-2 border-t">{r.leaveType || "-"}</td>
                    <td className="p-2 border-t">
                      <span
                        className={cls(
                          "inline-flex items-center px-2 py-0.5 rounded-full text-xs",
                          r.status?.toLowerCase() === "pending"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : r.status?.toLowerCase() === "approved"
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : r.status?.toLowerCase() === "rejected"
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-gray-50 text-gray-700 border border-gray-200"
                        )}
                      >
                        {r.status || "Pending"}
                      </span>
                    </td>
                    <td className="p-2 border-t">
                      {r.lastActionBy || "Not Available"}
                    </td>
                    <td className="p-2 border-t">
                      {r.nextApprovers || "-"}
                    </td>
                    <td className="p-2 border-t max-w-[320px] truncate" title={r.note || ""}>
                      {r.note || "-"}
                    </td>
                    <td className="p-2 border-t">
                      <div className="flex items-center gap-1">
                        <button
                          className="h-7 w-7 inline-flex items-center justify-center rounded-full border text-green-700 border-green-200 hover:bg-green-50"
                          title="Approve"
                          onClick={() => approveOne(r.id)}
                        >
                          <FiCheck />
                        </button>
                        <button
                          className="h-7 w-7 inline-flex items-center justify-center rounded-full border text-red-700 border-red-200 hover:bg-red-50"
                          title="Reject"
                          onClick={() => rejectOne(r.id)}
                        >
                          <FiX />
                        </button>
                        <button
                          className="h-7 w-7 inline-flex items-center justify-center rounded-full border text-gray-600 border-gray-200 hover:bg-gray-50"
                          title="More"
                          onClick={() => openActions(r)}
                        >
                          <FiMoreVertical />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pager */}
        <div className="flex items-center justify-between px-3 py-2 border-t bg-white">
          <div className="text-xs text-gray-600">
            Page {page} of {Math.max(1, Math.ceil(total / pageSize))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-2 py-1 text-sm rounded border border-gray-200 bg-white disabled:opacity-50"
            >
              Prev
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page * pageSize >= total}
              className="px-2 py-1 text-sm rounded border border-gray-200 bg-white disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* NEW: Actions Modal */}
      {actionsFor && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-4 border-b">
              <div className="text-base font-semibold">
                Actions for: <span className="font-normal">{actionsFor.employeeName}</span>
              </div>
              <div className="text-xs text-gray-500">
                #{actionsFor.id} · {actionsFor.leaveType} · {actionsFor.leaveDates}
              </div>
            </div>

            {!actionMode && (
              <div className="p-4 space-y-2">
                <button
                  className="w-full border rounded-lg px-3 py-2 hover:bg-gray-50 inline-flex items-center gap-2"
                  onClick={() => setActionMode("comment")}
                >
                  <FiMessageSquare /> Add Comment
                </button>
                <button
                  className="w-full border rounded-lg px-3 py-2 hover:bg-gray-50 inline-flex items-center gap-2"
                  onClick={() => setActionMode("type")}
                >
                  <FiType /> Change Leave Type
                </button>
                <button
                  className="w-full border rounded-lg px-3 py-2 hover:bg-gray-50 inline-flex items-center gap-2"
                  onClick={() => setActionMode("dates")}
                >
                  <FiCalendar /> Change Leave Days
                </button>
              </div>
            )}

            {actionMode === "comment" && (
              <div className="p-4 space-y-3">
                <label className="text-sm font-medium">Comment</label>
                <textarea
                  className="w-full border rounded-md p-2"
                  rows={4}
                  placeholder="Type a note that will be attached to this leave"
                  value={commentVal}
                  onChange={(e) => setCommentVal(e.target.value)}
                />
              </div>
            )}

            {actionMode === "type" && (
              <div className="p-4 space-y-3">
                <label className="text-sm font-medium">Leave Type</label>
                <input
                  className="w-full border rounded-md p-2"
                  placeholder="e.g. Sick Leave"
                  value={typeVal}
                  onChange={(e) => setTypeVal(e.target.value)}
                />
                {/* If you prefer a dropdown, replace input with a select of your types */}
              </div>
            )}

            {actionMode === "dates" && (
              <div className="p-4 space-y-3">
                <label className="text-sm font-medium">Leave Dates</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">From</div>
                    <input
                      type="date"
                      className="w-full border rounded-md p-2"
                      value={fromVal}
                      onChange={(e) => setFromVal(e.target.value)}
                    />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">To</div>
                    <input
                      type="date"
                      className="w-full border rounded-md p-2"
                      value={toVal}
                      onChange={(e) => setToVal(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="p-4 border-t flex items-center justify-end gap-2">
              {actionMode && (
                <button
                  className="px-3 py-1.5 text-sm rounded-md border border-gray-200 bg-white"
                  onClick={() => setActionMode(null)}
                  disabled={saving}
                >
                  Back
                </button>
              )}
              <button
                className="px-3 py-1.5 text-sm rounded-md border border-gray-200 bg-white"
                onClick={closeActions}
                disabled={saving}
              >
                Close
              </button>
              {actionMode && (
                <button
                  className={cls(
                    "px-3 py-1.5 text-sm rounded-md text-white",
                    "bg-black hover:brightness-95 disabled:opacity-50"
                  )}
                  onClick={submitAction}
                  disabled={
                    saving ||
                    (actionMode === "comment" && !commentVal.trim()) ||
                    (actionMode === "type" && !typeVal.trim()) ||
                    (actionMode === "dates" && (!fromVal || !toVal))
                  }
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
