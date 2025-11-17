import React, { useEffect, useMemo, useRef, useState } from "react";
import ApprovalsAPI from "../../services/approvals";

/* -------------------- UI Helpers -------------------- */
const Tab = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3 py-2 rounded-md text-sm font-medium transition
      ${active ? "bg-gray-900 text-white shadow-sm" : "bg-gray-100 hover:bg-gray-200"}`}
  >
    {children}
  </button>
);

const Segment = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3 py-1.5 text-sm rounded-md border transition
      ${active ? "bg-white border-gray-300 shadow-sm" : "bg-gray-100 border-transparent hover:bg-gray-200"}`}
  >
    {children}
  </button>
);

// clickable pill that opens the details modal
const BrandPill = ({ children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center justify-center min-w-[32px] h-7 px-2 rounded-full text-[13px] font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
  >
    {children}
  </button>
);

const CircleIconBtn = ({ title, color, onClick, disabled, icon }) => (
  <button
    type="button"
    title={title}
    disabled={disabled}
    onClick={onClick}
    className={`w-8 h-8 inline-flex items-center justify-center rounded-full border transition
      ${disabled ? "opacity-40 cursor-not-allowed" : "hover:scale-105"}
      ${color === "green" ? "border-emerald-600/40 hover:bg-emerald-50" : "border-rose-600/40 hover:bg-rose-50"}`}
  >
    {icon}
  </button>
);

// bulletproof initials (prevents white-screen on null/undefined)
const initials = (name) => {
  const s = (name ?? "").toString().trim();
  if (!s) return "—";
  const parts = s.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const Avatar = ({ name }) => (
  <div className="w-9 h-9 rounded-full bg-gray-900/90 text-white text-xs font-semibold flex items-center justify-center">
    {initials(name)}
  </div>
);

const fmtNum = (v) =>
  v === null || v === undefined || isNaN(Number(v)) ? "0.00" : Number(v).toFixed(2);

/* -------------------- Date Helpers -------------------- */
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const mondayOf = (d) => {
  const x = new Date(d);
  const day = x.getDay();
  const diff = x.getDate() - day + (day === 0 ? -6 : 1);
  x.setDate(diff);
  x.setHours(0, 0, 0, 0);
  return x;
};
const sundayOf = (monday) => {
  const s = new Date(monday);
  s.setDate(monday.getDate() + 6);
  s.setHours(23, 59, 59, 999);
  return s;
};
const thisWeek = () => {
  const mon = mondayOf(new Date());
  const sun = sundayOf(mon);
  return { start: iso(mon), end: iso(sun) };
};
const lastWeek = () => {
  const mon = mondayOf(new Date());
  mon.setDate(mon.getDate() - 7);
  const sun = sundayOf(mon);
  return { start: iso(mon), end: iso(sun) };
};

/* -------------------- Full-screen Modal -------------------- */
function FullScreenModal({ open, title, onClose, children, headerRight }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] bg-black/50 flex">
      <div className="bg-white w-full h-full overflow-hidden rounded-none shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">{title}</h2>
          <div className="flex items-center gap-3">
            {headerRight}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 inline-flex items-center justify-center rounded-full hover:bg-gray-100"
              title="Close"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
        <div className="h-[calc(100%-56px)] overflow-auto">{children}</div>
      </div>
    </div>
  );
}

/* -------------------- Toolbar (Filters) -------------------- */
function Toolbar({ view, filters, setFilters, onRefresh, busy, onDownload }) {
  const [rangeMode, setRangeMode] = useState("this"); // this | last | custom | all

  useEffect(() => {
    if (rangeMode === "this") {
      const r = thisWeek();
      setFilters((f) => ({ ...f, startDate: r.start, endDate: r.end }));
    } else if (rangeMode === "last") {
      const r = lastWeek();
      setFilters((f) => ({ ...f, startDate: r.start, endDate: r.end }));
    } else if (rangeMode === "all") {
      setFilters((f) => ({ ...f, startDate: "", endDate: "" }));
    }
  }, [rangeMode, setFilters]);

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1 w-fit">
          <Segment active={view === "approver"} onClick={() => setFilters((f) => ({ ...f, __switch: "approver" }))}>
            By Approver
          </Segment>
          <Segment active={view === "project"} onClick={() => setFilters((f) => ({ ...f, __switch: "project" }))}>
            By Project
          </Segment>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-wide text-gray-500">Date Range</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setRangeMode("this")}
              className={`px-2 py-1 rounded text-xs border ${
                rangeMode === "this" ? "bg-indigo-600 text-white border-indigo-600" : "bg-gray-100 hover:bg-gray-200 border-transparent"
              }`}
            >
              This Week
            </button>
            <button
              type="button"
              onClick={() => setRangeMode("last")}
              className={`px-2 py-1 rounded text-xs border ${
                rangeMode === "last" ? "bg-indigo-600 text-white border-indigo-600" : "bg-gray-100 hover:bg-gray-200 border-transparent"
              }`}
            >
              Last Week
            </button>
            <button
              type="button"
              onClick={() => setRangeMode("all")}
              className={`px-2 py-1 rounded text-xs border ${
                rangeMode === "all" ? "bg-indigo-600 text-white border-indigo-600" : "bg-gray-100 hover:bg-gray-200 border-transparent"
              }`}
            >
              All Time
            </button>
          </div>

          <div className="flex items-center gap-1 ml-2">
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => {
                setRangeMode("custom");
                setFilters((f) => ({ ...f, startDate: e.target.value }));
              }}
              className="border border-gray-300 rounded-md px-2 py-1 text-sm"
            />
            <span className="text-gray-400 text-xs">–</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => {
                setRangeMode("custom");
                setFilters((f) => ({ ...f, endDate: e.target.value }));
              }}
              className="border border-gray-300 rounded-md px-2 py-1 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
          <span className="text-[11px] uppercase tracking-wide text-gray-500">Department</span>
          <input
            placeholder="Department ID"
            value={filters.departmentId}
            onChange={(e) => setFilters((f) => ({ ...f, departmentId: e.target.value }))}
            className="border border-gray-300 rounded-md px-2 py-1 text-sm"
          />
        </div>

        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
          <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="11" cy="11" r="7" strokeWidth="2" />
            <path d="M20 20l-3.5-3.5" strokeWidth="2" />
          </svg>
          <input
            placeholder="Search name / project / EmpID"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && onRefresh()}
            className="border-none outline-none text-sm w-64"
          />
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={busy}
          className={`h-9 px-3 rounded-md text-sm font-medium text-white
            ${busy ? "bg-gray-400 cursor-not-allowed" : "bg-gray-900 hover:opacity-90"}`}
        >
          {busy ? "Loading…" : "Refresh"}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3v12m0 0l-4-4m4 4l4-4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 21h14" />
          </svg>
          Download CSV
        </button>
      </div>
    </div>
  );
}

/* -------------------- Main Page -------------------- */
export default function Approvals() {
  const [mainTab, setMainTab] = useState("timesheets");
  const [tsSubTab, setTsSubTab] = useState("pending");
  const [view, setView] = useState("approver"); // approver | project

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);

  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    projectId: "",
    departmentId: "",
    search: "",
    __switch: "",
  });

  // Details modal state
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [details, setDetails] = useState({ group: null, aggregates: {}, rows: [] });

// inside Approvals component
const openDetails = async (row) => {
  const groupType = view === "project" ? "project" : "approver"; // <-- moved OUTSIDE try
  const groupId = row.group_id;

  setDetailsOpen(true);
  setDetails({ group: null, aggregates: {}, rows: [] });
  setDetailsLoading(true);
  try {
    const res = await ApprovalsAPI.getGroupDetails(groupType, groupId, {
      startDate: filters.startDate || undefined,
      endDate: filters.endDate || undefined,
      departmentId: (filters.departmentId || "").trim() || undefined,
    });
    setDetails(res || { group: { type: groupType, id: groupId }, aggregates: {}, rows: [] });
  } catch (err) {
    console.error("Details fetch error:", err?.response?.data || err.message);
    setDetails({
      group: { type: groupType, id: groupId },
      aggregates: { total_billable: 0, total_non_billable: 0, total_hours: 0 },
      rows: [],
    });
  } finally {
    setDetailsLoading(false);
  }
};



  // debounce search
  const debounceRef = useRef(null);

  const cols = useMemo(
    () =>
      view === "project"
        ? [
            { key: "project_name", title: "Project", align: "left" },
            { key: "approvals_pending", title: "Approvals Pending", align: "center", pill: true },
            { key: "task_billable_hours", title: "Task Billable Hours", align: "right", num: true },
            { key: "task_non_billable_hours", title: "Task Non-Billable Hours", align: "right", num: true },
            { key: "total_hours", title: "Total Hours", align: "right", num: true },
          ]
        : [
            { key: "approver_name", title: "Approver Name", align: "left", approverCell: true },
            { key: "department", title: "Department", align: "left" },
            { key: "approvals_pending", title: "Approvals Pending", align: "center", pill: true },
            { key: "task_billable_hours", title: "Task Billable Hours", align: "right", num: true },
            { key: "task_non_billable_hours", title: "Task Non-Billable Hours", align: "right", num: true },
            { key: "total_hours", title: "Total Hours", align: "right", num: true },
          ],
    [view]
  );

  const load = async (overrideView) => {
    const v = overrideView || view;
    setBusy(true);
    try {
      const res = await ApprovalsAPI.listTimesheets({
        view: v,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        projectId: filters.projectId || undefined,
        departmentId: filters.departmentId || undefined,
        search: (filters.search || "").trim() || undefined,
        page,
        limit: 25,
      });
      setData(res.data || []);
      setTotal(res.total || 0);
    } finally {
      setBusy(false);
    }
  };

  // initial load
  useEffect(() => {
    if (mainTab === "timesheets" && tsSubTab === "pending") {
      const r = thisWeek();
      setFilters((f) => ({ ...f, startDate: r.start, endDate: r.end }));
      setView("approver");
      load("approver");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // switch view
  useEffect(() => {
    if (filters.__switch === "approver") {
      setView("approver");
      setFilters((f) => ({ ...f, __switch: "" }));
    } else if (filters.__switch === "project") {
      setView("project");
      setFilters((f) => ({ ...f, __switch: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.__switch]);

  // refetch on view/page
  useEffect(() => {
    if (mainTab === "timesheets" && tsSubTab === "pending") load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, page]);

  // refetch on date/department/project
  useEffect(() => {
    if (mainTab === "timesheets" && tsSubTab === "pending") load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.startDate, filters.endDate, filters.departmentId, filters.projectId]);

  // debounced search
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (mainTab === "timesheets" && tsSubTab === "pending") load();
    }, 400);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search]);

  // CSV download
  const handleDownload = () => {
    const header = cols.map((c) => c.title);
    const rows = data.map((row) =>
      cols.map((c) => {
        let val = row[c.key];
        if (c.num) val = fmtNum(val);
        if (val === null || val === undefined || String(val).trim() === "") val = "";
        const s = String(val).replace(/"/g, '""');
        return `"${s}"`;
      })
    );
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `approvals_${view}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* top tabs */}
      <div className="flex gap-2">
        <Tab active={mainTab === "timesheets"} onClick={() => setMainTab("timesheets")}>Timesheets</Tab>
        <Tab active={mainTab === "resource"} onClick={() => setMainTab("resource")}>Resource Request</Tab>
        <Tab active={mainTab === "charges"} onClick={() => setMainTab("charges")}>Charges</Tab>
      </div>

      {mainTab === "timesheets" && (
        <>
          <div className="flex gap-2">
            <Tab active={tsSubTab === "pending"} onClick={() => setTsSubTab("pending")}>Pending Approvals</Tab>
            <Tab active={tsSubTab === "empty"} onClick={() => setTsSubTab("empty")}>Empty Timesheet Approvals</Tab>
          </div>

          {tsSubTab === "pending" && (
            <>
              <Toolbar
                view={view}
                filters={filters}
                setFilters={setFilters}
                onRefresh={() => load()}
                busy={busy}
                onDownload={handleDownload}
              />

              {/* Main table */}
              <div className="overflow-hidden border border-gray-200 rounded-lg bg-white">
                <div className="overflow-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50 sticky top-0 z-10">
                      <tr>
                        {cols.map((c) => (
                          <th
                            key={c.key}
                            className={`px-4 py-3 text-[12px] font-semibold uppercase tracking-wide text-gray-600
                              ${c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : "text-left"}`}
                          >
                            {c.title}
                          </th>
                        ))}
                        <th className="px-4 py-3 text-right text-[12px] font-semibold uppercase tracking-wide text-gray-600">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {busy && data.length === 0 &&
                        Array.from({ length: 8 }).map((_, i) => (
                          <tr key={`sk-${i}`} className="animate-pulse">
                            {cols.map((c) => (
                              <td key={c.key} className="px-4 py-3">
                                <div className="h-4 bg-gray-200 rounded w-2/3" />
                              </td>
                            ))}
                            <td className="px-4 py-3">
                              <div className="flex justify-end gap-2">
                                <div className="w-8 h-8 rounded-full bg-gray-200" />
                                <div className="w-8 h-8 rounded-full bg-gray-200" />
                              </div>
                            </td>
                          </tr>
                        ))}

                      {!busy && data.length === 0 && (
                        <tr>
                          <td className="px-4 py-10 text-center text-gray-500" colSpan={cols.length + 1}>
                            No records
                          </td>
                        </tr>
                      )}

                      {data.map((r, idx) => (
                        <tr key={r.group_id} className={idx % 2 === 1 ? "bg-gray-50/40" : "bg-white"}>
                          {cols.map((c) => {
                            const align =
                              c.align === "right"
                                ? "text-right"
                                : c.align === "center"
                                ? "text-center"
                                : "text-left";

                            if (c.approverCell) {
                              return (
                                <td key={c.key} className={`px-4 py-3 ${align}`}>
                                  <div className="flex items-center gap-3">
                                    <Avatar name={r.approver_name} />
                                    <div className="leading-tight">
                                      <div className="font-medium">{r.approver_name || "—"}</div>
                                      <div className="text-xs text-gray-500 mt-0.5">
                                        {r.department?.trim() ? r.department : "Not Available"}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              );
                            }

                            if (c.pill) {
                              return (
                                <td key={c.key} className={`px-4 py-3 ${align}`}>
                                  <BrandPill onClick={() => openDetails(r)}>{r[c.key] ?? 0}</BrandPill>
                                </td>
                              );
                            }

                            if (c.num) {
                              return (
                                <td key={c.key} className={`px-4 py-3 font-medium tabular-nums ${align}`}>
                                  {fmtNum(r[c.key])}
                                </td>
                              );
                            }

                            const raw =
                              r[c.key] === null || r[c.key] === undefined || String(r[c.key]).trim() === ""
                                ? "—"
                                : r[c.key];
                            return (
                              <td key={c.key} className={`px-4 py-3 ${align}`}>
                                {raw}
                              </td>
                            );
                          })}

                          <td className="px-4 py-2">
                            <div className="flex justify-end gap-2">
                              <CircleIconBtn
                                title="Approve"
                                color="green"
                                disabled={busy}
                                onClick={async () => {
                                  await ApprovalsAPI.approveGroup(view === "project" ? "project" : "approver", r.group_id);
                                  load();
                                }}
                                icon={
                                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-emerald-700" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                }
                              />
                              <CircleIconBtn
                                title="Reject"
                                color="red"
                                disabled={busy}
                                onClick={async () => {
                                  await ApprovalsAPI.rejectGroup(view === "project" ? "project" : "approver", r.group_id);
                                  load();
                                }}
                                icon={
                                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-rose-700" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                }
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* pager */}
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>
                  Showing {(data?.length || 0) > 0 ? (page - 1) * 25 + 1 : 0}–{Math.min(page * 25, total)} of {total}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="px-3 py-1.5 border rounded-md disabled:opacity-40 bg-white hover:bg-gray-50"
                    disabled={page <= 1 || busy}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Prev
                  </button>
                  <span className="px-2 py-1.5">Page {page}</span>
                  <button
                    type="button"
                    className="px-3 py-1.5 border rounded-md disabled:opacity-40 bg-white hover:bg-gray-50"
                    disabled={busy || page * 25 >= total}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}

          {tsSubTab === "empty" && <div className="text-gray-500 text-sm">Coming soon…</div>}
        </>
      )}

      {mainTab === "resource" && <div className="text-gray-500 text-sm">Coming soon…</div>}
      {mainTab === "charges" && <div className="text-gray-500 text-sm">Coming soon…</div>}

      {/* ===== Details Modal ===== */}
      <FullScreenModal
        open={detailsOpen}
        title="Timesheets pending approval"
        onClose={() => setDetailsOpen(false)}
        headerRight={
          details?.aggregates ? (
            <div className="hidden sm:flex items-center gap-4 text-sm">
              <div><span className="text-gray-500">Total Billable:</span> <span className="font-semibold">{fmtNum(details.aggregates.total_billable)}</span></div>
              <div><span className="text-gray-500">Total Non-Billable:</span> <span className="font-semibold">{fmtNum(details.aggregates.total_non_billable)}</span></div>
              <div><span className="text-gray-500">Total Hours:</span> <span className="font-semibold">{fmtNum(details.aggregates.total_hours)}</span></div>
            </div>
          ) : null
        }
      >
        {/* Context line */}
        {details?.rows?.length > 0 && (
          <div className="px-6 pt-4 pb-2 flex flex-wrap gap-2">
            {details.group?.type === "project" ? (
              <>
                <span className="px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs">
                  Project: <span className="font-medium">{details.rows[0].project_name}</span>
                </span>
                {details.rows[0].client_name ? (
                  <span className="px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs">
                    Client: <span className="font-medium">{details.rows[0].client_name}</span>
                  </span>
                ) : null}
              </>
            ) : (
              <span className="px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs">
                Approver: <span className="font-medium">{(data.find(d => d.group_id === details.group?.id) || {}).approver_name || details.group?.id}</span>
              </span>
            )}
          </div>
        )}

        {/* Details table */}
        <div className="px-6 pb-6">
          <div className="overflow-hidden border border-gray-200 rounded-lg bg-white">
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-[12px] uppercase tracking-wide text-gray-600">Name</th>
                    <th className="px-4 py-3 text-left text-[12px] uppercase tracking-wide text-gray-600">Timesheet Period</th>
                    <th className="px-4 py-3 text-left text-[12px] uppercase tracking-wide text-gray-600">Date Submitted</th>
                    <th className="px-4 py-3 text-left text-[12px] uppercase tracking-wide text-gray-600">Timesheet Status</th>
                    <th className="px-4 py-3 text-right text-[12px] uppercase tracking-wide text-gray-600">Billable Hours</th>
                    <th className="px-4 py-3 text-right text-[12px] uppercase tracking-wide text-gray-600">Non-Billable Hours</th>
                    <th className="px-4 py-3 text-right text-[12px] uppercase tracking-wide text-gray-600">Total Hours</th>
                    <th className="px-4 py-3 text-left text-[12px] uppercase tracking-wide text-gray-600">Attachments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {detailsLoading && (
                    <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-500">Loading…</td></tr>
                  )}
                  {!detailsLoading && details.rows?.length === 0 && (
                    <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-500">No pending timesheets</td></tr>
                  )}
                  {details.rows?.map((row, i) => (
                    <tr key={row.id} className={i % 2 === 1 ? "bg-gray-50/40" : "bg-white"}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={row.employee_name} />
                          <div className="leading-tight">
                            <div className="font-medium">{row.employee_name}</div>
                            <div className="text-xs text-gray-500">{row.designation || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{row.timesheet_period}</td>
                      <td className="px-4 py-3">{row.date_submitted || "—"}</td>
                      <td className="px-4 py-3">{row.status}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{fmtNum(row.billable_hrs)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{fmtNum(row.non_billable_hrs)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{fmtNum(row.total_hrs)}</td>
                      <td className="px-4 py-3">{row.attachments ? `${row.attachments}` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </FullScreenModal>
    </div>
  );
}
