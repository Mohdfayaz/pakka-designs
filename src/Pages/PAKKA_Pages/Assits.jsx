// ============================================================================
// FILE: src/Pages/PAKKA_Pages/Assits.jsx
// ============================================================================
import React, { useEffect, useMemo, useState } from "react";

/* API base detection */
function getApiBase() {
  const env = import.meta.env?.VITE_API_BASE_URL?.trim();
  if (env) return env.replace(/\/+$/, "");
  const { protocol, hostname, port } = window.location;
  if (port === "5173" || port === "3000") return `${protocol}//${hostname}:5550`;
  return "";
}
const API_BASE = getApiBase();

const Card = ({ className = "", children }) => (
  <div className={"rounded-2xl border border-gray-200 bg-white " + className}>{children}</div>
);
const TabBtn = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={
      "px-3 py-2 rounded-md text-sm font-semibold transition " +
      (active ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-100")
    }
  >
    {children}
  </button>
);
const Empty = ({ title, subtitle }) => (
  <div className="flex flex-col items-center justify-center py-12">
    <div className="text-4xl">📦</div>
    <div className="mt-3 text-gray-900 font-semibold">{title}</div>
    <div className="text-gray-500 text-sm">{subtitle}</div>
  </div>
);
const fmt = (d) => {
  if (!d) return "-";
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? String(d) : t.toISOString().slice(0, 10);
};

/* ---- helper to render staff option label ---- */
function staffLabel(r) {
  // why: ensure users can see both the name and emp code clearly
  const name =
    (r?.name && String(r.name).trim()) ||
    (r?.email ? String(r.email).split("@")[0] : "") ||
    "";
  const code = r?.id ? `#${r.id}` : "";
  return name ? `${name} (${code})` : code || "-";
}

export default function Assits({
  embedded = false,
  employeeId: employeeIdProp,
  email: emailProp,
  empCode: empCodeProp,
}) {
  const [tab, setTab] = useState("requests");
  const [identity, setIdentity] = useState({ employee_id: null, emp_code: null, email: null });
  const [role, setRole] = useState(null);

  const [recipients, setRecipients] = useState([]);
  const [recipientsErr, setRecipientsErr] = useState("");

  const [assigned, setAssigned] = useState([]);
  const [reqs, setReqs] = useState([]);
  const [dmgs, setDmgs] = useState([]);

  const [reqForm, setReqForm] = useState({
    type: "Laptop",
    message: "",
    recipient_email: "",
    recipient_emp_code: "",
  });
  const [dmgForm, setDmgForm] = useState({
    device_name: "",
    issue: "",
    charge: "",
    recipient_emp_code: "", // staff
    recipient_email: "",    // optional CC
    vendor_name: "",
    vendor_email: "",
    vendor_address: "",
    photo: null,
  });

  // identity: prefer emp_code → email → numeric id
  useEffect(() => {
    const fallback = () => {
      try {
        for (const k of ["authUser", "user", "profile", "currentUser"]) {
          const raw = localStorage.getItem(k);
          if (!raw) continue;
          const u = JSON.parse(raw);
          const id = Number(u?.id ?? u?.ID ?? u?.employee_id);
          const code = u?.Emp_id ?? u?.emp_id ?? u?.employee_code;
          const em = u?.email ?? u?.Email ?? u?.work_email;
          if (code) return { employee_id: null, emp_code: String(code), email: em || null };
          if (em) return { employee_id: null, emp_code: null, email: em };
          if (id > 0) return { employee_id: id, emp_code: null, email: null };
        }
      } catch {}
      return { employee_id: null, emp_code: null, email: null };
    };

    if (empCodeProp) {
      setIdentity({ employee_id: null, emp_code: String(empCodeProp), email: emailProp || null });
    } else if (emailProp) {
      setIdentity({ employee_id: null, emp_code: null, email: emailProp });
    } else if (employeeIdProp) {
      setIdentity({ employee_id: Number(employeeIdProp), emp_code: null, email: emailProp || null });
    } else {
      setIdentity(fallback());
    }
  }, [employeeIdProp, empCodeProp, emailProp]);

  // query string from identity
  const qs = useMemo(() => {
    const p = new URLSearchParams();
    if (identity.emp_code) p.set("emp_code", identity.emp_code);
    else if (identity.email) p.set("email", identity.email);
    else if (identity.employee_id) p.set("employee_id", identity.employee_id);
    const s = p.toString();
    return s ? `?${s}` : "";
  }, [identity]);

  // pull role
  useEffect(() => {
    if (!qs) return;
    fetch(`${API_BASE}/api/assits/whoami${qs}`)
      .then((r) => (r.ok ? r.json() : { ok: false }))
      .then((j) => setRole(j?.ok ? (j.role || null) : null))
      .catch(() => setRole(null));
  }, [qs]);

  const canSubmitDamage = ["hr", "admin", "superadmin", "it", "it-admin"].includes(String(role || "").toLowerCase());

  // employees dropdown
  useEffect(() => {
    (async () => {
      try {
        setRecipientsErr("");
        const res = await fetch(`${API_BASE}/api/assits/employees`, { credentials: "include" });
        if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
        const j = await res.json();
        if (!j?.ok) throw new Error(j?.message || "Unknown error");
        setRecipients(j.data || []);
      } catch (err) {
        setRecipients([]);
        setRecipientsErr(String(err?.message || err));
      }
    })();
  }, []);

  // data per identity
  useEffect(() => {
    if (!qs) return;
    fetch(`${API_BASE}/api/assits/assigned${qs}`)
      .then((r) => (r.ok ? r.json() : { ok: false }))
      .then((j) => setAssigned(j?.ok ? j.data || [] : []));
    fetch(`${API_BASE}/api/assits/requests${qs}`)
      .then((r) => (r.ok ? r.json() : { ok: false }))
      .then((j) => setReqs(j?.ok ? j.data || [] : []));
    fetch(`${API_BASE}/api/assits/damages${qs}`)
      .then((r) => (r.ok ? r.json() : { ok: false }))
      .then((j) => setDmgs(j?.ok ? j.data || [] : []));
  }, [qs, tab, role]);

  async function submitRequest(e) {
    e.preventDefault();
    if (!qs) return alert("Missing employee identity");
    if (!reqForm.recipient_email) return alert("Select the HR/Manager to send");

    const body = {
      type: reqForm.type,
      message: reqForm.message,
      recipient_email: reqForm.recipient_email,
      recipient_emp_code: reqForm.recipient_emp_code || undefined,
      ...(identity.emp_code ? { emp_code: identity.emp_code } : {}),
      ...(identity.email ? { email: identity.email } : {}),
      ...(identity.employee_id ? { employee_id: identity.employee_id } : {}),
    };

    const r = await fetch(`${API_BASE}/api/assits/requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (j?.ok) {
      setReqForm({ type: "Laptop", message: "", recipient_email: "", recipient_emp_code: "" });
      fetch(`${API_BASE}/api/assits/requests${qs}`)
        .then((r2) => (r2.ok ? r2.json() : { ok: false }))
        .then((k) => setReqs(k.data || []));
      alert("Request sent and saved");
    } else {
      alert(j?.message || "Failed to submit request");
    }
  }

  async function submitDamage(e) {
    e.preventDefault();
    if (!qs || !dmgForm.issue) return;
    if (!dmgForm.recipient_emp_code) return alert("Select the Staff (Employee)");

    const fd = new FormData();
    Object.entries(dmgForm).forEach(([k, v]) => v !== undefined && v !== null && fd.append(k, v));
    if (identity.emp_code) fd.append("emp_code", identity.emp_code);
    else if (identity.email) fd.append("email", identity.email);
    else if (identity.employee_id) fd.append("employee_id", identity.employee_id);

    const r = await fetch(`${API_BASE}/api/assits/damages`, { method: "POST", body: fd });
    const j = await r.json().catch(() => ({}));
    if (j?.ok) {
      setDmgForm({
        device_name: "",
        issue: "",
        charge: "",
        recipient_emp_code: "",
        recipient_email: "",
        vendor_name: "",
        vendor_email: "",
        vendor_address: "",
        photo: null,
      });
      fetch(`${API_BASE}/api/assits/damages${qs}`)
        .then((r2) => (r2.ok ? r2.json() : { ok: false }))
        .then((k) => setDmgs(k.data || []));
      alert("Damage report sent and saved");
    } else {
      alert(j?.message || "Failed to submit damage report");
    }
  }

  return (
    <div className={embedded ? "space-y-3" : "space-y-4"}>
      {!embedded && <h2 className="text-xl font-extrabold tracking-tight text-gray-900">Assets</h2>}
      <Card>
        <div className="flex gap-2 p-2 border-b border-gray-200">
          <TabBtn active={tab === "assigned"} onClick={() => setTab("assigned")}>Assigned Assets</TabBtn>
          <TabBtn active={tab === "requests"} onClick={() => setTab("requests")}>Asset Requests</TabBtn>
          <TabBtn active={tab === "damage"} onClick={() => setTab("damage")}>Asset Damage Charges</TabBtn>
        </div>

        <div className={embedded ? "p-3" : "p-4"}>
          {tab === "damage" && (
            <div className="space-y-6">
              {canSubmitDamage ? (
                <>
                  <div className="text-sm font-semibold text-gray-800">Report Damage</div>
                  <form onSubmit={submitDamage} className="grid md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-600">Device (type manually)</label>
                      <input
                        className="mt-1 w-full border rounded-md px-3 py-2"
                        placeholder="e.g. Dell Latitude 7420 / Asset #123"
                        value={dmgForm.device_name}
                        onChange={(e) => setDmgForm({ ...dmgForm, device_name: e.target.value })}
                      />
                    </div>

                    {/* Staff dropdown now shows Name + Emp Code */}
                    <div>
                      <label className="text-xs text-gray-600">Staff (Employee)</label>
                      <select
                        className="mt-1 w-full border rounded-md px-3 py-2"
                        value={dmgForm.recipient_emp_code}
                        onChange={(e) => setDmgForm({ ...dmgForm, recipient_emp_code: e.target.value })}
                        required
                      >
                        <option value="">— Select —</option>
                        {recipients.map((r) => (
                          <option key={`${r.id}`} value={r.id}>
                            {staffLabel(r)}
                          </option>
                        ))}
                      </select>
                      {recipientsErr && <div className="mt-1 text-xs text-red-600">{recipientsErr}</div>}
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-xs text-gray-600">Issue</label>
                      <textarea
                        rows={3}
                        className="mt-1 w-full border rounded-md px-3 py-2"
                        value={dmgForm.issue}
                        onChange={(e) => setDmgForm({ ...dmgForm, issue: e.target.value })}
                        placeholder="Describe the damage"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Proposed Charge</label>
                      <input
                        type="number"
                        step="0.01"
                        className="mt-1 w-full border rounded-md px-3 py-2"
                        value={dmgForm.charge}
                        onChange={(e) => setDmgForm({ ...dmgForm, charge: e.target.value })}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Photo</label>
                      <input
                        type="file"
                        accept="image/*"
                        className="mt-1 w-full border rounded-md px-3 py-2"
                        onChange={(e) => setDmgForm({ ...dmgForm, photo: e.target.files?.[0] || null })}
                      />
                    </div>

                    {/* Optional CC */}
                    <div className="md:col-span-2">
                      <label className="text-xs text-gray-600">CC Email (optional)</label>
                      <input
                        className="mt-1 w-full border rounded-md px-3 py-2"
                        value={dmgForm.recipient_email}
                        onChange={(e) => setDmgForm({ ...dmgForm, recipient_email: e.target.value })}
                        placeholder="Optional CC email"
                      />
                    </div>

                    <div className="md:col-span-2 text-sm font-semibold text-gray-800 mt-2">
                      Vendor (optional)
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Vendor Name</label>
                      <input
                        className="mt-1 w-full border rounded-md px-3 py-2"
                        value={dmgForm.vendor_name}
                        onChange={(e) => setDmgForm({ ...dmgForm, vendor_name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-600">Vendor Email</label>
                      <input
                        className="mt-1 w-full border rounded-md px-3 py-2"
                        value={dmgForm.vendor_email}
                        onChange={(e) => setDmgForm({ ...dmgForm, vendor_email: e.target.value })}
                        placeholder="vendor@example.com"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-xs text-gray-600">Vendor Address</label>
                      <textarea
                        rows={2}
                        className="mt-1 w-full border rounded-md px-3 py-2"
                        value={dmgForm.vendor_address}
                        onChange={(e) => setDmgForm({ ...dmgForm, vendor_address: e.target.value })}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-md bg-gray-900 text-white text-sm font-semibold"
                      >
                        Submit Damage Report
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="rounded-md bg-yellow-50 border border-yellow-200 p-3 text-sm text-yellow-900">
                  Employees can view damage charges below. Only HR/Admin can submit reports.
                </div>
              )}

              <div className="text-sm font-semibold text-gray-800">Asset Damage Charges</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Asset</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Issue</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Reported On</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Charge</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Status</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Photo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dmgs.length === 0 ? (
                      <tr>
                        <td colSpan={6}>
                          <Empty title="No damage charges" subtitle="Reported damages and charges will appear here." />
                        </td>
                      </tr>
                    ) : (
                      dmgs.map((d) => (
                        <tr key={d.id} className="border-b last:border-b-0">
                          <td className="px-3 py-2">
                            {d.brand ? `${d.brand} ${d.model}` : d.device_name || (d.device_id ? `#${d.device_id}` : "-")}
                          </td>
                          <td className="px-3 py-2">{d.issue}</td>
                          <td className="px-3 py-2">{fmt(d.created_at)}</td>
                          <td className="px-3 py-2">{d.charge ? Number(d.charge).toFixed(2) : "-"}</td>
                          <td className="px-3 py-2">{String(d.status || "open").toUpperCase()}</td>
                          <td className="px-3 py-2">
                            {d.photo_path ? (
                              <a className="underline" href={`${API_BASE}${d.photo_path}`} target="_blank" rel="noreferrer">
                                View
                              </a>
                            ) : (
                              "-"
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "requests" && (
            <div className="space-y-6">
              <div className="text-sm font-semibold text-gray-800">Create Request</div>
              <form onSubmit={submitRequest} className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-600">Type</label>
                  <select
                    className="mt-1 w-full border rounded-md px-3 py-2"
                    value={reqForm.type}
                    onChange={(e) => setReqForm({ ...reqForm, type: e.target.value })}
                  >
                    <option>Laptop</option>
                    <option>Monitor</option>
                    <option>Keyboard</option>
                    <option>Mouse</option>
                    <option>Headset</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-600">Send To (HR/Manager)</label>
                  <select
                    className="mt-1 w-full border rounded-md px-3 py-2"
                    value={reqForm.recipient_email}
                    onChange={(e) => {
                      const r = recipients.find((x) => x.email === e.target.value);
                      setReqForm({
                        ...reqForm,
                        recipient_email: e.target.value,
                        recipient_emp_code: r?.id || "",
                      });
                    }}
                  >
                    <option value="">— Select —</option>
                    {recipients
                      .filter((r) => r.email)
                      .map((r) => (
                        <option key={`${r.id}-${r.email}`} value={r.email}>
                          {staffLabel(r)}
                        </option>
                      ))}
                  </select>
                  {recipientsErr && <div className="mt-1 text-xs text-red-600">{recipientsErr}</div>}
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs text-gray-600">Message</label>
                  <textarea
                    rows={3}
                    className="mt-1 w-full border rounded-md px-3 py-2"
                    value={reqForm.message}
                    onChange={(e) => setReqForm({ ...reqForm, message: e.target.value })}
                    placeholder="Details to help approvers"
                  />
                </div>
                <div className="md:col-span-2">
                  <button type="submit" className="px-4 py-2 rounded-md bg-gray-900 text-white text-sm font-semibold">
                    Submit Request
                  </button>
                </div>
              </form>

              <div className="text-sm font-semibold text-gray-800">Asset Requests</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Request #</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Type</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Requested On</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reqs.length === 0 ? (
                      <tr>
                        <td colSpan={4}>
                          <Empty title="No requests yet" subtitle="Any asset requests raised by the employee will show here." />
                        </td>
                      </tr>
                    ) : (
                      reqs.map((r) => (
                        <tr key={r.id} className="border-b last:border-b-0">
                          <td className="px-3 py-2">#{r.id}</td>
                          <td className="px-3 py-2">{r.type}</td>
                          <td className="px-3 py-2">{fmt(r.created_at)}</td>
                          <td className="px-3 py-2">{String(r.status || "pending").toUpperCase()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "assigned" && (
            <>
              <div className="text-sm font-semibold text-gray-800 mb-3">Assigned Assets</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Asset</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Model</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Given Date</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Returned Date</th>
                      <th className="text-left px-3 py-2 border-b font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assigned.length === 0 ? (
                      <tr>
                        <td colSpan={5}>
                          <Empty title="No assets assigned" subtitle="Assets assigned to this employee will appear here." />
                        </td>
                      </tr>
                    ) : (
                      assigned.map((d) => {
                        const status =
                          d.status === "open" && d.taken_date && !d.return_date
                            ? "IN USE"
                            : (d.status || "").toUpperCase();
                        return (
                          <tr key={d.id} className="border-b last:border-b-0">
                            <td className="px-3 py-2">{d.brand || "-"}</td>
                            <td className="px-3 py-2">{d.model || "-"}</td>
                            <td className="px-3 py-2">{fmt(d.taken_date)}</td>
                            <td className="px-3 py-2">{fmt(d.return_date)}</td>
                            <td className="px-3 py-2">{status || "-"}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
