// File: src/components/TimeAttend/Approvals/CompOffByProject.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FiSearch,
  FiRefreshCw,
  FiDownload,
  FiChevronDown,
} from "react-icons/fi";
import { timeAttendApi } from "../../../services/timeAttendApi";

const cls = (...xs) => xs.filter(Boolean).join(" ");

function parseDatesLabel(dates_json) {
  try {
    const arr = JSON.parse(dates_json || "[]");
    return arr
      .map((iso) => {
        const [y, m, d] = String(iso).split("-");
        return `${d}/${m}/${y}`;
      })
      .join(", ");
  } catch {
    return dates_json || "-";
  }
}

function toCsv(rows) {
  const head = [
    "Project (by Manager)",
    "Employee",
    "Dates Worked",
    "Units",
    "Half Day",
    "Note",
    "Created",
  ];
  const lines = rows.map((r) => [
    r.notifyManagerId,
    r.requestedById,
    parseDatesLabel(r.dates_json),
    r.requested_days ?? "-",
    r.half_day ? "Yes" : "No",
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

export default function CompOffByProject() {
  // We treat each notifyManagerId as a "project" bucket since comp_off_requests has no project column.
  const [rows, setRows] = useState([]);
  const [mgrFilter, setMgrFilter] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [page, setPage] = useState(1);
  const pageSize = 20;

  const searchRef = useRef(null);
  useEffect(() => {
    if (searchRef.current) clearTimeout(searchRef.current);
    searchRef.current = setTimeout(() => {
      setPage(1);
    }, 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, mgrFilter]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      // HR list contains all; filter to pending only
      const data = (await timeAttendApi.getCompOffForHR()).filter(
        (r) => r.status === "PENDING_HR"
      );

      let filtered = data;
      if (mgrFilter) filtered = filtered.filter((r) => r.notifyManagerId === mgrFilter);

      const ql = q.trim().toLowerCase();
      if (ql) {
        filtered = filtered.filter((r) =>
          [r.requestedById, r.notifyManagerId, r.note, r.dates_json]
            .join(" ")
            .toLowerCase()
            .includes(ql)
        );
      }

      setRows(filtered);
    } catch (e) {
      setRows([]);
      setError(e?.response?.data?.message || e?.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mgrOptions = useMemo(() => {
    const s = new Set();
    rows.forEach((r) => r.notifyManagerId && s.add(r.notifyManagerId));
    return Array.from(s).sort();
  }, [rows]);

  const total = rows.length;
  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, page]);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const csv = useMemo(() => toCsv(rows), [rows]);

  return (
    <div className="space-y-3">
      {/* Filters – match LeaveApprovals visual rhythm */}
      <div className="sticky top-0 z-10 bg-gray-50 border border-gray-200 rounded-lg p-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <select
              value={mgrFilter}
              onChange={(e) => {
                setMgrFilter(e.target.value);
                setPage(1);
              }}
              className="appearance-none pl-3 pr-8 py-1.5 border rounded-md text-sm bg-white"
            >
              <option value="">Project (by Manager)</option>
              {mgrOptions.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
            <FiChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-500" />
          </div>

          <div className="relative flex-1 min-w-[220px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by employee / note / date"
              className="w-full pl-9 pr-3 py-1.5 border rounded-md text-sm bg-white"
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => {
                const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `comp_off_project_pending.csv`;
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

      {/* Table */}
      <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
        <div className="flex items-center justify-between px-3 py-2 text-xs text-gray-600 bg-gray-50 border-b">
          <span>
            Showing {pageRows.length ? (page - 1) * pageSize + 1 : 0}-
            {(page - 1) * pageSize + pageRows.length} of {total}
          </span>
          <span>Total: {total}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[1000px] w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-2 border-b text-left">Project (Manager)</th>
                <th className="p-2 border-b text-left">Employee</th>
                <th className="p-2 border-b text-left">Dates Worked</th>
                <th className="p-2 border-b text-left">Units</th>
                <th className="p-2 border-b text-left">Half Day</th>
                <th className="p-2 border-b text-left">Note</th>
                <th className="p-2 border-b text-left">Created</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="p-6">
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
                  <td colSpan={7} className="p-6 text-red-600">{error}</td>
                </tr>
              )}
              {!loading && !error && pageRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-6 text-gray-500">
                    No pending comp off requests
                  </td>
                </tr>
              )}
              {!loading &&
                !error &&
                pageRows.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="p-2 border-t">{r.notifyManagerId || "-"}</td>
                    <td className="p-2 border-t">{r.requestedById}</td>
                    <td className="p-2 border-t">{parseDatesLabel(r.dates_json)}</td>
                    <td className="p-2 border-t">{r.requested_days ?? "-"}</td>
                    <td className="p-2 border-t">{r.half_day ? "Yes" : "-"}</td>
                    <td className="p-2 border-t max-w-[320px] truncate" title={r.note || ""}>
                      {r.note || "-"}
                    </td>
                    <td className="p-2 border-t">
                      {r.createdAt ? new Date(r.createdAt).toLocaleString("en-GB") : "-"}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pager */}
        <div className="flex items-center justify-between px-3 py-2 border-t bg-white">
          <div className="text-xs text-gray-600">
            Page {page} of {totalPages}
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
