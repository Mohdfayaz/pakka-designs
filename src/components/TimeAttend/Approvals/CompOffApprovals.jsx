// File: src/components/TimeAttend/Approvals/CompOffApprovals.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { FiSearch, FiRefreshCw, FiDownload, FiCheck, FiX } from "react-icons/fi";
import { timeAttendApi } from "../../../services/timeAttendApi";

const cls = (...xs) => xs.filter(Boolean).join(" ");

const initials = (s) => {
  const t = String(s || "").trim();
  if (!t) return "?";
  const p = t.split(/\s+/);
  return (p[0][0] + (p[p.length - 1][0] || "")).toUpperCase();
};

function readEmpId() {
  try {
    const val =
      localStorage.getItem("empId") ||
      JSON.parse(localStorage.getItem("user") || "{}")?.Emp_id ||
      JSON.parse(localStorage.getItem("auth") || "{}")?.user?.Emp_id ||
      "";
    return String(val || "");
  } catch {
    return "";
  }
}

function parseDatesLabel(json) {
  try {
    return JSON.parse(json || "[]")
      .map((iso) => {
        const [y, m, d] = String(iso).split("-");
        return `${d}/${m}/${y}`;
      })
      .join(", ");
  } catch {
    return json || "-";
  }
}

function toCsv(rows) {
  const head = [
    "Employee",
    "Employee ID",
    "Notify Manager",
    "Manager ID",
    "Dates Worked",
    "Units",
    "Half Day",
    "Status",
    "Note",
    "Created",
  ];
  const lines = rows.map((r) => [
    r.employeeName || r.requestedById,
    r.requestedById || "",
    r.managerName || r.notifyManagerId || "",
    r.notifyManagerId || "",
    parseDatesLabel(r.dates_json),
    r.requested_days ?? "-",
    r.half_day ? "Yes" : "No",
    r.status,
    (r.note || "").replace(/\n/g, " "),
    r.createdAt ? new Date(r.createdAt).toLocaleString("en-GB") : "-",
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
}

export default function CompOffApprovals() {
  const [rowsAll, setRowsAll] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(new Set());

  const [page, setPage] = useState(1);
  const pageSize = 20;

  const searchRef = useRef(null);
  useEffect(() => {
    if (searchRef.current) clearTimeout(searchRef.current);
    searchRef.current = setTimeout(() => {
      setPage(1);
      void load();
    }, 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const me = readEmpId();

      // gather both queues → show only pending
      const all = [];
      try {
        if (me) {
          const mgr = await timeAttendApi.getCompOffForManager(me); // /api/leave/comp-off/requests/manager/:id
          all.push(...mgr.filter((r) => r.status === "PENDING_MANAGER"));
        }
      } catch { /* optional */ }

      try {
        const hr = await timeAttendApi.getCompOffForHR(); // /api/leave/comp-off/requests/hr
        all.push(...hr.filter((r) => r.status === "PENDING_HR"));
      } catch { /* optional */ }

      // de-dupe by id
      const map = new Map();
      all.forEach((r) => map.set(r.id, r));
      let arr = Array.from(map.values());

      // ---- NORMALIZE NAMES (this is the key bit) ----
      arr = arr.map((r) => ({
        ...r,
        employeeName:
          r.employeeName || r.requestedByName || r.requestedById || "",
        managerName:
          r.managerName || r.notifyManagerName || r.notifyManagerId || "",
      }));

      // search by name/id/note/dates/status
      const ql = q.trim().toLowerCase();
      if (ql) {
        arr = arr.filter((r) =>
          [
            r.employeeName,
            r.requestedById,
            r.managerName,
            r.notifyManagerId,
            r.status,
            r.note,
            r.dates_json,
          ]
            .join(" ")
            .toLowerCase()
            .includes(ql)
        );
      }

      // newest first if createdAt exists
      arr.sort((a, b) => {
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tb - ta;
      });

      setRowsAll(arr);
      setSelected(new Set());
    } catch (e) {
      setRowsAll([]);
      setError(e?.response?.data?.message || e?.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []); // initial

  const total = rowsAll.length;
  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return rowsAll.slice(start, start + pageSize);
  }, [rowsAll, page]);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const toggleAll = (checked) => {
    if (checked) setSelected(new Set(pageRows.map((r) => r.id)));
    else setSelected(new Set());
  };
  const toggleOne = (id) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  async function approveOne(id, status) {
    if (status === "PENDING_MANAGER") {
      await timeAttendApi.approveCompOffAsManager(id); // POST /api/leave/comp-off/approve/:id
    } else if (status === "PENDING_HR") {
      await timeAttendApi.approveCompOffAsHR(id, readEmpId()); // sends x-emp-id
    }
    const next = new Set(selected); next.delete(id); setSelected(next);
    await load();
  }

  async function rejectOne(id, status) {
    const remarks = window.prompt("Reject reason (optional)") || null;
    if (status === "PENDING_MANAGER") {
      await timeAttendApi.rejectCompOffAsManager(id, remarks ?? undefined);
    } else if (status === "PENDING_HR") {
      await timeAttendApi.rejectCompOffAsHR(id, readEmpId(), remarks ?? undefined);
    }
    const next = new Set(selected); next.delete(id); setSelected(next);
    await load();
  }

  async function bulk(action) {
    if (!selected.size) return;
    for (const id of Array.from(selected)) {
      const row = rowsAll.find((r) => r.id === id);
      if (!row) continue;
      // eslint-disable-next-line no-await-in-loop
      if (action === "approve") await approveOne(id, row.status);
      // eslint-disable-next-line no-await-in-loop
      if (action === "reject") await rejectOne(id, row.status);
    }
  }

  const csv = useMemo(() => toCsv(rowsAll), [rowsAll]);

  return (
    <div className="space-y-3">
      {/* Controls */}
      <div className="sticky top-0 z-10 bg-gray-50 border border-gray-200 rounded-lg p-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by employee / manager / note / date"
              className="w-full pl-9 pr-3 py-1.5 border rounded-md text-sm bg-white"
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
                a.download = "pending_comp_off.csv";
                a.click();
                URL.revokeObjectURL(a.href);
              }}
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
        <span className="text-xs text-gray-500">Selected: {selected.size}</span>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
        <div className="flex items-center justify-between px-3 py-2 text-xs text-gray-600 bg-gray-50 border-b">
          <span>
            Showing {pageRows.length ? (page - 1) * pageSize + 1 : 0}-{(page - 1) * pageSize + pageRows.length} of {total}
          </span>
          <span>Total: {total}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[1000px] w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-2 border-b w-10">
                  <input
                    type="checkbox"
                    checked={pageRows.length > 0 && selected.size === pageRows.length}
                    onChange={(e) => toggleAll(e.target.checked)}
                  />
                </th>
                <th className="p-2 border-b text-left">Employee</th>
                <th className="p-2 border-b text-left">Notify Manager</th>
                <th className="p-2 border-b text-left">Dates Worked</th>
                <th className="p-2 border-b text-left">Units</th>
                <th className="p-2 border-b text-left">Half Day</th>
                <th className="p-2 border-b text-left">Status</th>
                <th className="p-2 border-b text-left">Note</th>
                <th className="p-2 border-b text-left">Created</th>
                <th className="p-2 border-b text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={10} className="p-6">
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
                  <td colSpan={10} className="p-6 text-red-600">{error}</td>
                </tr>
              )}
              {!loading && !error && pageRows.length === 0 && (
                <tr>
                  <td colSpan={10} className="p-6 text-gray-500">No pending comp off requests</td>
                </tr>
              )}
              {!loading && !error && pageRows.map((r) => (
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
                        {initials(r.employeeName || r.requestedById)}
                      </div>
                      <div className="leading-tight">
                        <div className="font-medium text-gray-900">
                          {r.employeeName || r.requestedById}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          {r.requestedById}
                        </div>
                        <div className="text-[11px] text-gray-500">Comp Off</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-2 border-t">
                    <div className="leading-tight">
                      <div className="text-gray-900">{r.managerName || r.notifyManagerId || "-"}</div>
                      {r.notifyManagerId ? (
                        <div className="text-[11px] text-gray-500">{r.notifyManagerId}</div>
                      ) : null}
                    </div>
                  </td>
                  <td className="p-2 border-t">{parseDatesLabel(r.dates_json)}</td>
                  <td className="p-2 border-t">{r.requested_days ?? "-"}</td>
                  <td className="p-2 border-t">{r.half_day ? "Yes" : "-"}</td>
                  <td className="p-2 border-t">
                    <span
                      className={cls(
                        "inline-flex items-center px-2 py-0.5 rounded-full text-xs",
                        r.status === "PENDING_MANAGER" || r.status === "PENDING_HR"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : r.status === "APPROVED"
                          ? "bg-green-50 text-green-700 border border-green-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      )}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="p-2 border-t max-w-[320px] truncate" title={r.note || ""}>
                    {r.note || "-"}
                  </td>
                  <td className="p-2 border-t">
                    {r.createdAt ? new Date(r.createdAt).toLocaleString("en-GB") : "-"}
                  </td>
                  <td className="p-2 border-t">
                    <div className="flex items-center gap-1">
                      <button
                        className="h-7 w-7 inline-flex items-center justify-center rounded-full border text-green-700 border-green-200 hover:bg-green-50"
                        title="Approve"
                        onClick={() => approveOne(r.id, r.status)}
                      >
                        <FiCheck />
                      </button>
                      <button
                        className="h-7 w-7 inline-flex items-center justify-center rounded-full border text-red-700 border-red-200 hover:bg-red-50"
                        title="Reject"
                        onClick={() => rejectOne(r.id, r.status)}
                      >
                        <FiX />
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
          <div className="text-xs text-gray-600">Page {page} of {totalPages}</div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-2 py-1 text-sm rounded border border-gray-200 bg-white disabled:opacity-50"
            >
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-2 py-1 text-sm rounded border border-gray-200 bg-white disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
