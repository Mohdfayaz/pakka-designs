// ============================================================================
// FRONTEND (React)
// File: src/components/TimeAttend/Leave/LeaveTypes.jsx
// ============================================================================
import React, { useEffect, useMemo, useState } from "react";
import {
  Search, Plus, X, Info, Tag, Layers, DollarSign,
  CheckCircle2, ChevronDown, Plus as PlusIcon, AlertTriangle
} from "lucide-react";

const STORAGE_KEY = "ta_leave_types_v1";

/* --- ENV-DETECTED API BASE with smart localhost default --- */
const envBase =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE || import.meta.env.VITE_APP_API_BASE)) ||
  (typeof process !== "undefined" &&
    process.env &&
    (process.env.REACT_APP_API_BASE || process.env.API_BASE)) ||
  "";

const inferredLocal =
  typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ? (window.location.port === "5173" || window.location.port === "3000" ? "http://localhost:5550" : window.location.origin)
    : window?.location?.origin || "";

const API_BASE = (envBase || inferredLocal || "").replace(/([^:]\/)\/+$/g, "$1"); // trim trailing slashes

// Canonical + alias (the router exposes both)
const CANON = `${API_BASE}/api/leave-types`.replace(/([^:]\/)\/+/g, "$1");
const ALIAS = `${API_BASE}/api/lt/types`.replace(/([^:]\/)\/+/g, "$1");

/* Robust response handler */
async function handleJson(res) {
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch {}
  if (!res.ok) {
    const msg = data?.message || data?.sqlMessage || res.statusText || (res.status === 404 ? "Not Found" : "Request failed");
    const err = new Error(msg);
    err.status = res.status;
    err.payload = data;
    throw err;
  }
  return data;
}

/* Auto-fallback to alias on 404 (covers mount mistakes) */
async function fetchWithAlias(url, opts) {
  try {
    const r = await fetch(url, opts);
    if (r.status !== 404) return handleJson(r);
  } catch (e) {
    if (e?.status !== 404) throw e;
  }
  const alt = url.startsWith(CANON) ? url.replace(CANON, ALIAS) : url.replace(ALIAS, CANON);
  const r2 = await fetch(alt, opts);
  return handleJson(r2);
}

/** ------- API client (frontend) ------- **/
async function apiGetTypes() {
  return fetchWithAlias(CANON, { credentials: "include" });
}
async function apiCreateType(payload) {
  return fetchWithAlias(CANON, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
}
async function apiUpdateType(id, payload) {
  const url = `${CANON}/${encodeURIComponent(id)}`;
  return fetchWithAlias(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
}

/* default-more-options shape */
const defaultMore = {
  limitGenderEnabled: false,
  gender: "",                  // "male" | "female" | "other"
  restrictMaritalEnabled: false,
  marital: "",                 // "single" | "married" | "widowed" | "divorced" | "separated" | "other"
  reasonsEnabled: false,
  reasons: [],
};

/* minimal seed to keep UI alive offline/first run */
const fallbackSeed = [
  { id: "sl", name: "Sick Leave", kind: "Regular", paid: true, code: "SL", section: "regular" },
  { id: "co", name: "Comp Offs", kind: "Compensatory Offs", paid: true, code: "CO", section: "regular" },
  { id: "fl", name: "Floater Leave", kind: "Incident based", paid: true, code: "FL", section: "statutory" },
];

/* Simple centered modal (View + Create) */
function Modal({ title, onClose, footer, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b bg-gradient-to-r from-gray-50 to-white flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-auto">{children}</div>
        {footer && <div className="px-6 py-4 border-t bg-gray-50">{footer}</div>}
      </div>
    </div>
  );
}

/* Right-side drawer (Edit) */
function Drawer({ title, open, onClose, footer, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-xl bg-white shadow-2xl flex flex-col">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h3 className="text-base font-semibold">{title}</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="p-6 overflow-auto flex-1">{children}</div>
        {footer && <div className="px-6 py-4 border-t bg-gray-50">{footer}</div>}
      </div>
    </div>
  );
}

export default function LeaveTypes() {
  const [types, setTypes] = useState([]);
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [viewType, setViewType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // edit drawer state
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({
    kind: "Regular",
    name: "",
    code: "",
    description: "",
    canViewDesc: false,
    classifySickMedical: false,
    moreOptions: { ...defaultMore },
  });
  const [moreOpen, setMoreOpen] = useState(true);
  const [newReason, setNewReason] = useState("");

  const [createForm, setCreateForm] = useState({
    name: "",
    code: "",
    kind: "Regular",
    paid: true,
    section: "regular",
  });

  /** Load from backend, fallback to cache, finally seed */
  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiGetTypes();
        const normalized = (Array.isArray(data) ? data : []).map(hydrateType);
        setTypes(normalized);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      } catch (e) {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          setTypes(JSON.parse(cached).map(hydrateType));
          setError(`Using offline cache. ${e?.message || "Server fetch failed."}`);
        } else {
          const seeded = fallbackSeed.map(hydrateType);
          setTypes(seeded);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
          setError(`Server unavailable. Showing seed data. ${e?.message || ""}`);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistCache = (list) => localStorage.setItem(STORAGE_KEY, JSON.stringify(list));

  function hydrateType(t) {
    return {
      description: "",
      canViewDesc: false,
      classifySickMedical: false,
      moreOptions: { ...defaultMore, ...(t.moreOptions || {}) },
      section: t.section || "regular",
      paid: typeof t.paid === "boolean" ? t.paid : !!t.paid,
      id: t.id ?? (t.code ? t.code.toLowerCase() : String(Date.now())),
      ...t,
    };
  }

  /* filter + split */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return types;
    return types.filter(
      (t) =>
        (t.name || "").toLowerCase().includes(q) ||
        (t.kind || "").toLowerCase().includes(q) ||
        (t.code || "").toLowerCase().includes(q)
    );
  }, [types, query]);

  const bySection = useMemo(
    () => ({
      regular: filtered.filter((t) => t.section === "regular"),
      statutory: filtered.filter((t) => t.section === "statutory"),
    }),
    [filtered]
  );

  /* create (server-first) */
  const createType = async () => {
    const name = createForm.name.trim();
    const code = createForm.code.trim().toUpperCase();
    if (!name || !code) return setError("Name and Code are required.");
    if (types.some((t) => String(t.code).toUpperCase() === code)) return setError("A leave type with this code already exists.");

    const payload = {
      code,
      name,
      kind: createForm.kind,
      paid: !!createForm.paid,
      section: createForm.section,
      description: "",
      canViewDesc: false,
      classifySickMedical: false,
      moreOptions: { ...defaultMore },
    };

    setSaving(true);
    setError("");
    try {
      const created = await apiCreateType(payload);
      const record = hydrateType(created);
      const next = [...types, record];
      setTypes(next);
      persistCache(next);
      setShowCreate(false);
      setCreateForm({ name: "", code: "", kind: "Regular", paid: true, section: "regular" });
    } catch (e) {
      setError(e?.message || "Failed to save to server. Check API base/CORS.");
    } finally {
      setSaving(false);
    }
  };

  /* open edit drawer */
  const openEdit = (t) => {
    setEditId(t.id);
    setEditForm({
      kind: t.kind || "Regular",
      name: t.name || "",
      code: t.code || "",
      description: t.description || "",
      canViewDesc: !!t.canViewDesc,
      classifySickMedical: !!t.classifySickMedical,
      moreOptions: { ...defaultMore, ...(t.moreOptions || {}) },
    });
    setNewReason("");
    setMoreOpen(true);
  };

  /* save edit (server-first; rollback on failure) */
  const saveEdit = async () => {
    const id = editId;
    if (!id) return;

    const payload = {
      kind: editForm.kind,
      name: editForm.name.trim(),
      code: editForm.code.trim().toUpperCase(),
      description: editForm.description,
      paid: types.find((t) => t.id === id)?.paid ?? true,
      section: types.find((t) => t.id === id)?.section ?? "regular",
      canViewDesc: editForm.canViewDesc,
      classifySickMedical: editForm.classifySickMedical,
      moreOptions: { ...editForm.moreOptions }, // contains gender/marital/reasons
    };

    setSaving(true);
    setError("");
    const prev = [...types];
    const optimistic = prev.map((t) => (t.id === id ? { ...t, ...payload } : t));
    setTypes(optimistic);

    try {
      const updated = await apiUpdateType(id, payload);
      const next = optimistic.map((t) => (t.id === id ? hydrateType({ ...t, ...updated }) : t));
      setTypes(next);
      persistCache(next);
      setEditId(null);
    } catch (e) {
      setTypes(prev); // rollback
      setError(e?.message || "Failed to update on server.");
    } finally {
      setSaving(false);
    }
  };

  /* helpers for More options */
  const setMO = (patch) => setEditForm((f) => ({ ...f, moreOptions: { ...f.moreOptions, ...patch } }));
  const addReason = () => {
    const val = newReason.trim();
    if (!val) return;
    setMO({ reasons: [...(editForm.moreOptions.reasons || []), val] });
    setNewReason("");
  };
  const removeReason = (idx) => {
    const next = [...(editForm.moreOptions.reasons || [])];
    next.splice(idx, 1);
    setMO({ reasons: next });
  };

  const Row = ({ t }) => (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-3 text-sm font-medium text-gray-900">{t.name}</td>
      <td className="px-6 py-3 text-sm text-gray-600">{t.kind}</td>
      <td className="px-6 py-3 text-sm">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
            t.paid ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" />
          {t.paid ? "Paid" : "Unpaid"}
        </span>
      </td>
      <td className="px-6 py-3 text-sm text-gray-600">{t.code}</td>
      <td className="px-6 py-3 text-right">
        <div className="inline-flex items-center gap-4">
          <button className="text-sm font-medium text-indigo-600 hover:text-indigo-800" onClick={() => setViewType(t)}>
            View
          </button>
          <button className="text-sm font-medium text-gray-700 hover:text-gray-900" onClick={() => openEdit(t)}>
            Edit
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Leave Types</h1>
            <p className="text-sm text-gray-600 mt-1">Manage the leave types used across your organization.</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 hover:shadow-xl font-medium"
            disabled={loading}
          >
            <Plus className="w-4 h-4" />
            Create Leave Type
          </button>
        </div>

        {/* Alerts */}
        {(loading || error) && (
          <div
            className={`rounded-xl px-4 py-3 border ${
              loading ? "bg-indigo-50 border-indigo-200 text-indigo-800" : "bg-amber-50 border-amber-200 text-amber-800"
            } flex items-center gap-2`}
          >
            {loading ? <Info className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            {loading ? "Loading leave types…" : error}
          </div>
        )}

        {/* Tip */}
        <div className="bg-sky-50 border border-sky-200 rounded-xl px-4 py-3 text-sky-800 flex items-center gap-2">
          <Info className="w-4 h-4" />
          Setting up new leave plans or types? Here’s a quick guide to get you started!
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Search */}
          <div className="px-6 py-4 border-b bg-gradient-to-r from-gray-50 to-white">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Search by name, type, or code..."
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Is Paid</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Code</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bySection.regular.map((t) => (
                  <Row key={t.id || t.code} t={t} />
                ))}
                <tr className="bg-gray-50 border-y">
                  <td colSpan={5} className="px-6 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Statutory / Incidental
                  </td>
                </tr>
                {bySection.statutory.map((t) => (
                  <Row key={t.id || t.code} t={t} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create modal */}
      {showCreate && (
        <Modal
          title="Create Leave Type"
          onClose={() => setShowCreate(false)}
          footer={
            <div className="flex items-center justify-end gap-3">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg" onClick={() => setShowCreate(false)}>
                Cancel
              </button>
              <button
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                onClick={createType}
                disabled={saving}
              >
                {saving ? "Saving…" : "Create"}
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-sm font-medium text-gray-900 mb-1 block">Name</label>
              <div className="relative">
                <Layers className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  className="w-full border rounded-lg px-9 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Sick Leave"
                  value={createForm.name}
                  onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900 mb-1 block">Code</label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  className="w-full border rounded-lg px-9 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., SL"
                  value={createForm.code}
                  onChange={(e) => setCreateForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900 mb-1 block">Type</label>
              <select
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={createForm.kind}
                onChange={(e) => setCreateForm((f) => ({ ...f, kind: e.target.value }))}
              >
                <option>Regular</option>
                <option>Compensatory Offs</option>
                <option>Unpaid</option>
                <option>Incident based</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900 mb-1 block">Is Paid</label>
              <select
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={String(createForm.paid)}
                onChange={(e) => setCreateForm((f) => ({ ...f, paid: e.target.value === "true" }))}
              >
                <option value="true">Paid</option>
                <option value="false">Unpaid</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-900 mb-1 block">Section</label>
              <select
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={createForm.section}
                onChange={(e) => setCreateForm((f) => ({ ...f, section: e.target.value }))}
              >
                <option value="regular">Regular</option>
                <option value="statutory">Statutory / Incidental</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* View modal */}
      {viewType && (
        <Modal
          title="Leave Type Details"
          onClose={() => setViewType(null)}
          footer={
            <div className="text-right">
              <button className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700" onClick={() => setViewType(null)}>
                Close
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
              <div className="text-xs font-semibold text-indigo-700 uppercase">Name</div>
              <div className="mt-1 font-semibold text-gray-900">{viewType.name}</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border">
              <div className="text-xs font-semibold text-gray-600 uppercase">Code</div>
              <div className="mt-1 font-semibold text-gray-900">{viewType.code}</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border">
              <div className="text-xs font-semibold text-gray-600 uppercase">Type</div>
              <div className="mt-1 font-semibold text-gray-900">{viewType.kind}</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border">
              <div className="text-xs font-semibold text-gray-600 uppercase">Paid</div>
              <div className="mt-1 font-semibold text-gray-900 inline-flex items-center gap-1.5">
                <CheckCircle2 className={`w-4 h-4 ${viewType.paid ? "text-emerald-600" : "text-rose-600"}`} />
                {viewType.paid ? "Yes" : "No"}
              </div>
            </div>
            <div className="md:col-span-2 p-4 bg-amber-50 rounded-lg border border-amber-200">
              <div className="text-xs font-semibold text-amber-700 uppercase">Section</div>
              <div className="mt-1 font-semibold text-gray-900">
                {viewType.section === "regular" ? "Regular" : "Statutory / Incidental"}
              </div>
            </div>
            <div className="md:col-span-2 text-gray-500">More attributes can be added later.</div>
          </div>
        </Modal>
      )}

      {/* EDIT drawer */}
      <Drawer
        title="View / Edit Leave Type"
        open={!!editId}
        onClose={() => setEditId(null)}
        footer={
          <div className="flex items-center justify-end gap-3">
            <button className="px-4 py-2 text-sm rounded-lg hover:bg-gray-100" onClick={() => setEditId(null)}>
              Cancel
            </button>
            <button
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              onClick={saveEdit}
              disabled={saving}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          {/* Select type */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-1 block">Select leave type to add</label>
            <select
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={editForm.kind}
              onChange={(e) => setEditForm((f) => ({ ...f, kind: e.target.value }))}
            >
              <option>Regular</option>
              <option>Compensatory Offs</option>
              <option>Unpaid</option>
              <option>Incident based</option>
            </select>
          </div>

          {/* Name + Code */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-900 mb-1 block">Leave name</label>
              <input
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={editForm.name}
                onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-900 mb-1 block">Short Code</label>
              <input
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={editForm.code}
                onChange={(e) => setEditForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-1 block">Description</label>
            <textarea
              rows={4}
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={editForm.description}
              onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="This is when an employee falls sick"
            />
          </div>

          {/* Checkboxes */}
          <div className="space-y-3">
            <label className="inline-flex items-center gap-2 text-sm text-gray-800">
              <input
                type="checkbox"
                checked={editForm.canViewDesc}
                onChange={(e) => setEditForm((f) => ({ ...f, canViewDesc: e.target.checked }))}
              />
              Employee can view this description
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-gray-800">
              <input
                type="checkbox"
                checked={editForm.classifySickMedical}
                onChange={(e) => setEditForm((f) => ({ ...f, classifySickMedical: e.target.checked }))}
              />
              Classify as Sick/Medical
            </label>
          </div>

          {/* More options */}
          <div className="border rounded-xl">
            <button
              type="button"
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium"
              onClick={() => setMoreOpen((v) => !v)}
            >
              <span>More options</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${moreOpen ? "rotate-180" : ""}`} />
            </button>
            {moreOpen && (
              <div className="px-4 pb-4 space-y-4">
                {/* Limit to → Gender */}
                <div className="space-y-2">
                  <label className="inline-flex items-center gap-2 text-sm text-gray-800">
                    <input
                      type="checkbox"
                      checked={!!editForm.moreOptions.limitGenderEnabled}
                      onChange={(e) => setMO({ limitGenderEnabled: e.target.checked })}
                    />
                    Limit to
                  </label>
                  <select
                    disabled={!editForm.moreOptions.limitGenderEnabled}
                    className="w-full border rounded-lg px-3 py-2.5 text-sm disabled:bg-gray-100"
                    value={editForm.moreOptions.gender || ""}
                    onChange={(e) => setMO({ gender: e.target.value })}
                  >
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Restrict to employees having → marital status */}
                <div className="space-y-2">
                  <label className="inline-flex items-center gap-2 text-sm text-gray-800">
                    <input
                      type="checkbox"
                      checked={!!editForm.moreOptions.restrictMaritalEnabled}
                      onChange={(e) => setMO({ restrictMaritalEnabled: e.target.checked })}
                    />
                    Restrict to employees having
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      disabled={!editForm.moreOptions.restrictMaritalEnabled}
                      className="w-full border rounded-lg px-3 py-2.5 text-sm disabled:bg-gray-100"
                      value={editForm.moreOptions.marital || ""}
                      onChange={(e) => setMO({ marital: e.target.value })}
                    >
                      <option value="">Select</option>
                      <option value="single">Single</option>
                      <option value="married">Married</option>
                      <option value="widowed">Widowed</option>
                      <option value="divorced">Divorced</option>
                      <option value="separated">Separated</option>
                      <option value="other">Other</option>
                    </select>
                    <span className="text-xs text-gray-500">marital status</span>
                  </div>
                </div>

                {/* List of reasons */}
                <div className="space-y-2">
                  <label className="inline-flex items-center gap-2 text-sm text-gray-800">
                    <input
                      type="checkbox"
                      checked={!!editForm.moreOptions.reasonsEnabled}
                      onChange={(e) => setMO({ reasonsEnabled: e.target.checked })}
                    />
                    List of reasons
                  </label>

                  <div className="flex items-center gap-2">
                    <input
                      disabled={!editForm.moreOptions.reasonsEnabled}
                      className="flex-1 border rounded-lg px-3 py-2.5 text-sm disabled:bg-gray-100"
                      placeholder="Add a reason"
                      value={newReason}
                      onChange={(e) => setNewReason(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addReason(); } }}
                    />
                    <button
                      type="button"
                      disabled={!editForm.moreOptions.reasonsEnabled || !newReason.trim()}
                      className="inline-flex items-center gap-1 px-3 py-2 text-sm border rounded-lg disabled:opacity-50"
                      onClick={addReason}
                    >
                      <PlusIcon className="w-4 h-4" />
                      Add
                    </button>
                  </div>

                  {!!(editForm.moreOptions.reasons || []).length && (
                    <div className="flex flex-wrap gap-2">
                      {(editForm.moreOptions.reasons || []).map((r, i) => (
                        <span key={`${r}-${i}`} className="inline-flex items-center gap-1 px-2 py-1 text-xs border rounded-full">
                          {r}
                          <button
                            type="button"
                            className="ml-1 text-gray-500 hover:text-gray-700"
                            onClick={() => removeReason(i)}
                            aria-label="Remove reason"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </Drawer>
    </div>
  );
}
