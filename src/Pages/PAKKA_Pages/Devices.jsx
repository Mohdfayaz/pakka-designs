// ============================================================================
// FILE: src/Pages/Device.jsx
// UPDATED: assign using emp_code; show emp id next to name everywhere
// ============================================================================

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

/* ------------------------------- Config/API ------------------------------- */
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5550";
const LOCATIONS = ["Vellore", "Chennai"];

const http = axios.create({
  baseURL: `${API_BASE}/api/devices`,
  withCredentials: true,
});

// helpers
const fmt = (d) => {
  if (!d) return "";
  try {
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return "";
    return dt.toISOString().slice(0, 10);
  } catch {
    return "";
  }
};

const vMap = (r) => ({
  id: r.id,
  name: r.name,
  location: r.location,
  phone: r.phone || "",
  manager: r.manager || "",
  address: r.address || "",
  gst: r.gst || "",
  email: r.email || "",
  pincode: r.pincode || "",
  createdAt: r.created_at || r.createdAt || null,
});

/* why: include emp_id + employee_name so we can render and edit reliably */
const dMap = (r) => ({
  id: r.id,
  vendorId: r.vendor_id,
  brand: r.brand,
  model: r.model,
  description: r.description || "",
  purchaseDate: r.purchase_date ? fmt(r.purchase_date) : "",
  vendorReturnDate: r.vendor_return_date ? fmt(r.vendor_return_date) : "",
  takenDate: r.taken_date ? fmt(r.taken_date) : "",
  returnDate: r.return_date ? fmt(r.return_date) : "",
  status: r.status,
  employeeId: r.employee_id || null,     // users.id
  empId: r.emp_id || null,               // Emp_id (code)
  employeeName: r.employee_name || "",   // denormalized
  location: r.location,
  createdAt: r.created_at || null,
});

const api = {
  listEmployees: async () => {
    const { data } = await http.get(`/employees`);
    return Array.isArray(data?.data) ? data.data : [];
  },
  listVendors: async (location) => {
    const { data } = await http.get(`/vendors`, { params: location ? { location } : {} });
    return (data?.data || []).map(vMap);
  },
  addVendor: async (name, location, details = {}) => {
    const { data } = await http.post(`/vendors`, {
      name,
      location,
      phone: details.phone || null,
      manager: details.manager || null,
      address: details.address || null,
      gst: details.gst || null,
      email: details.email || null,
      pincode: details.pincode || null,
    });
    return vMap(data.data);
  },
  updateVendor: async (id, patch) => {
    const { data } = await http.put(`/vendors/${id}`, patch);
    return vMap(data.data);
  },
  deleteVendor: async (id) => {
    await http.delete(`/vendors/${id}`);
  },
  listDevicesByVendor: async (vendorId) => {
    const { data } = await http.get(`/vendors/${vendorId}/devices`);
    return (data?.data || []).map(dMap);
  },
  addDevice: async ({ vendorId, brand, model, description, purchaseDate, vendorReturnDate }) => {
    const { data } = await http.post(`/vendors/${vendorId}/devices`, {
      brand,
      model,
      description: description || null,
      purchase_date: purchaseDate || null,
      vendor_return_date: vendorReturnDate || null,
    });
    return dMap(data.data);
  },

  /* CHANGED: prefer emp_code; backend will resolve users.id and persist both emp_id + employee_id */
  assignDevice: async ({ deviceId, empCode, takenDate, email, firstName, lastName }) => {
    const payload = {
      taken_date: takenDate,
      ...(empCode ? { emp_code: String(empCode) } : {}),
      ...(email ? { email } : {}),
      ...(firstName ? { first_name: firstName } : {}),
      ...(lastName ? { last_name: lastName } : {}),
    };
    const { data } = await http.put(`/devices/${deviceId}/assign`, payload);
    return dMap(data.data);
  },

  setEmployeeReturn: async ({ deviceId, returnDate, close }) => {
    const { data } = await http.put(`/devices/${deviceId}/return`, {
      return_date: returnDate,
      close: Boolean(close),
    });
    return dMap(data.data);
  },
  setVendorReturn: async ({ deviceId, vendorReturnDate }) => {
    const { data } = await http.put(`/devices/${deviceId}/vendor-return`, {
      vendor_return_date: vendorReturnDate,
    });
    return dMap(data.data);
  },
};

/* --------------------------------- UI Bits -------------------------------- */
function Card({ children, className = "" }) {
  return (
    <div
      className={
        "rounded-2xl border border-gray-200 bg-white shadow-[0_10px_30px_rgba(0,0,0,.06)] " +
        "transition hover:shadow-[0_16px_40px_rgba(0,0,0,.08)] " +
        className
      }
    >
      {children}
    </div>
  );
}

function Pill({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={
        "w-full text-left px-4 py-2 rounded-lg font-semibold transition " +
        (active
          ? "bg-gray-900 text-white shadow-sm"
          : "text-gray-800 hover:bg-gray-100 border border-transparent hover:border-gray-200")
      }
    >
      {children}
    </button>
  );
}

function Btn({ children, variant = "primary", onClick, type = "button", className = "" }) {
  const base =
    "h-9 px-3 rounded-md text-sm font-semibold transition shadow-sm active:scale-[.98] focus:outline-none focus:ring-2 focus:ring-offset-1";
  const styles = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-300",
    ghost: "bg-white text-gray-900 border border-gray-300 hover:bg-gray-50 focus:ring-gray-200",
    danger: "bg-red-500 text-white hover:bg-red-600 focus:ring-red-300",
    subtle: "bg-gray-100 text-gray-900 hover:bg-gray-200 focus:ring-gray-200",
  }[variant];
  return (
    <button type={type} onClick={onClick} className={`${base} ${styles} ${className}`}>
      {children}
    </button>
  );
}

function Input({ label, ...rest }) {
  return (
    <label className="flex flex-col gap-1 min-w-[220px]">
      <span className="text-xs font-semibold text-gray-700">{label}</span>
      <input
        {...rest}
        className="h-9 px-3 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
      />
    </label>
  );
}

function Textarea({ label, ...rest }) {
  return (
    <label className="flex flex-col gap-1 min-w-[300px]">
      <span className="text-xs font-semibold text-gray-700">{label}</span>
      <textarea
        {...rest}
        rows={2}
        className="px-3 py-2 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
      />
    </label>
  );
}

function Select({ label, children, ...rest }) {
  return (
    <label className="flex flex-col gap-1 min-w-[220px]">
      <span className="text-xs font-semibold text-gray-700">{label}</span>
      <select
        {...rest}
        className="h-9 px-3 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
      >
        {children}
      </select>
    </label>
  );
}

function Table({ head, children }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 sticky top-0">
          <tr>
            {head.map((h) => (
              <th key={h} className="text-left font-semibold text-gray-700 px-3 py-2 border-b">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr:nth-child(even)]:bg-gray-50">{children}</tbody>
      </table>
    </div>
  );
}

function Toast({ msg, type = "ok", onDone }) {
  React.useEffect(() => {
    const t = setTimeout(onDone, 1600);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div className={"px-3 py-2 rounded-md text-white shadow-lg " + (type === "ok" ? "bg-emerald-600" : "bg-red-500")}>
        {msg}
      </div>
    </div>
  );
}

function Modal({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 backdrop-blur-sm">
      <div className="min-w-[320px] max-w-[90vw] rounded-xl bg-white shadow-xl p-4">
        {children}
        <div className="mt-3 text-right">
          <Btn variant="ghost" onClick={onClose}>
            Close
          </Btn>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Page ----------------------------------- */
export default function Device() {
  const [tab, setTab] = useState("vendors");
  const [locations, setLocations] = useState([]);
  const [location, setLocation] = useState("Vellore");
  const [vendors, setVendors] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [devicesByVendor, setDevicesByVendor] = useState({});
  const [newVendor, setNewVendor] = useState("");
  const [vPhone, setVPhone] = useState("");
  const [vManager, setVManager] = useState("");
  const [vAddress, setVAddress] = useState("");
  const [vGst, setVGst] = useState("");
  const [vEmail, setVEmail] = useState("");
  const [vPincode, setVPincode] = useState("");
  const [expanded, setExpanded] = useState(new Set());
  const [addingFor, setAddingFor] = useState(null);
  const [editingVendor, setEditingVendor] = useState(null);
  const [toast, setToast] = useState(null);
  const [returnModal, setReturnModal] = useState({ open: false, device: null, date: "" });
  const [vendorInfo, setVendorInfo] = useState(null);

  // simple load-state for nicer UI
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLocations(LOCATIONS);
    api
      .listEmployees()
      .then((rows) => setEmployees(rows))
      .catch((e) => setToast({ msg: e?.response?.data?.message || "Employees load failed", type: "err" }));
  }, []);

  useEffect(() => {
    loadVendors(location);
  }, [location]);

  async function loadVendors(loc) {
    try {
      setLoading(true);
      const vs = await api.listVendors(loc);
      setVendors(vs);
      const m = {};
      for (const v of vs) {
        m[v.id] = await api.listDevicesByVendor(v.id);
      }
      setDevicesByVendor(m);
    } catch (e) {
      setToast({ msg: e?.response?.data?.message || "Laptops load failed", type: "err" });
    } finally {
      setLoading(false);
    }
  }

  async function refreshVendorDevices(vendorId) {
    try {
      const list = await api.listDevicesByVendor(vendorId);
      setDevicesByVendor((prev) => ({ ...prev, [vendorId]: list }));
    } catch (e) {
      setToast({ msg: "Failed loading laptops", type: "err" });
    }
  }

  const allDevices = useMemo(() => Object.values(devicesByVendor).flat(), [devicesByVendor]);
  const venMap = useMemo(() => new Map(vendors.map((v) => [v.id, v])), [vendors]);
  const empMap = useMemo(() => new Map(employees.map((e) => [e.id, e.name])), [employees]);

  async function addVendor(e) {
    e.preventDefault();
    try {
      const name = newVendor.trim();
      if (!name) return;
      await api.addVendor(name, location, {
        phone: vPhone.trim(),
        manager: vManager.trim(),
        address: vAddress.trim(),
        gst: vGst.trim(),
        email: vEmail.trim(),
        pincode: vPincode.trim(),
      });
      setNewVendor("");
      setVPhone("");
      setVManager("");
      setVAddress("");
      setVGst("");
      setVEmail("");
      setVPincode("");
      await loadVendors(location);
      setToast({ msg: "Vendor added", type: "ok" });
    } catch (e) {
      setToast({ msg: e?.response?.data?.message || "Create vendor failed", type: "err" });
    }
  }

  async function saveVendorName() {
    try {
      const val = String(editingVendor?.name || "").trim();
      if (!val) return;
      await api.updateVendor(editingVendor.id, { name: val });
      setEditingVendor(null);
      await loadVendors(location);
      setToast({ msg: "Vendor updated", type: "ok" });
    } catch (e) {
      setToast({ msg: "Update vendor failed", type: "err" });
    }
  }

  async function deleteVendor(id) {
    try {
      if (!window.confirm("Delete vendor and all its laptops?")) return;
      await api.deleteVendor(id);
      await loadVendors(location);
      setToast({ msg: "Vendor deleted", type: "ok" });
    } catch (e) {
      setToast({ msg: "Delete vendor failed", type: "err" });
    }
  }

  function toggleExpand(vId) {
    setExpanded((prev) => {
      const n = new Set(prev);
      n.has(vId) ? n.delete(vId) : n.add(vId);
      return n;
    });
  }

  function AddDeviceForm({ vendor }) {
    const [brand, setBrand] = useState("");
    const [model, setModel] = useState("");
    const [description, setDescription] = useState("");
    const [purchaseDate, setPurchaseDate] = useState("");
    const [vendorReturnDate, setVendorReturnDate] = useState("");

    async function save(e) {
      e.preventDefault();
      if (!brand || !model) return;
      try {
        await api.addDevice({
          vendorId: vendor.id,
          brand,
          model,
          description,
          purchaseDate,
          vendorReturnDate,
        });
        setBrand("");
        setModel("");
        setDescription("");
        setPurchaseDate("");
        setVendorReturnDate("");
        setAddingFor(null);
        await refreshVendorDevices(vendor.id);
        setToast({ msg: "Laptop added", type: "ok" });
      } catch (e) {
        const msg = e?.response?.data?.message || "Create laptop failed";
        setToast({ msg, type: "err" });
      }
    }

    return (
      <Card className="p-4 border-dashed border-gray-300">
        <form onSubmit={save} className="flex flex-wrap gap-3">
          <Input label="Laptop Brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
          <Input label="Model" value={model} onChange={(e) => setModel(e.target.value)} />
          <Input
            label="Description"
            placeholder="e.g., grey laptop, 16GB/512GB"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Input label="Purchase Date" type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
          <Input
            label="Vendor Return Date"
            type="date"
            value={vendorReturnDate}
            onChange={(e) => setVendorReturnDate(e.target.value)}
          />
          <div className="self-end">
            <Btn type="submit">Add Laptop</Btn>
          </div>
        </form>
        <div className="text-xs text-gray-500 mt-2">Tip: Click a laptop row below to assign it to an employee.</div>
      </Card>
    );
  }

  // top table (laptop list under vendor)
  function VendorDevices({ vendor }) {
    const [assignFor, setAssignFor] = useState(null);
    const [assignEmp, setAssignEmp] = useState(""); // holds Emp_id
    const [assignDate, setAssignDate] = useState(new Date().toISOString().slice(0, 10));

    const [vendorReturnFor, setVendorReturnFor] = useState(null);
    const [vendorReturnDate, setVendorReturnDate] = useState(new Date().toISOString().slice(0, 10));

    const list = devicesByVendor[vendor.id] || [];

    async function assignNow(e) {
      e.preventDefault();
      if (!assignFor || !assignEmp || !assignDate) return;
      try {
        await api.assignDevice({
          deviceId: assignFor,
          empCode: assignEmp,          // ← send Emp_id to backend
          takenDate: assignDate,
        });
        setAssignFor(null);
        setAssignEmp("");
        setAssignDate(new Date().toISOString().slice(0, 10));
        await refreshVendorDevices(vendor.id);
        setToast({ msg: "Laptop assigned", type: "ok" });
      } catch {
        setToast({ msg: "Assign failed", type: "err" });
      }
    }

    async function saveVendorReturn(e) {
      e.preventDefault();
      if (!vendorReturnFor || !vendorReturnDate) return;
      try {
        await api.setVendorReturn({ deviceId: vendorReturnFor, vendorReturnDate });
        setVendorReturnFor(null);
        await refreshVendorDevices(vendor.id);
        setToast({ msg: "Vendor return date saved", type: "ok" });
      } catch {
        setToast({ msg: "Save vendor return failed", type: "err" });
      }
    }

    const statusChip = (r) => {
      const handed = Boolean(r.vendorReturnDate);
      return (
        <span
          className={
            "px-2 py-0.5 rounded-full text-xs font-bold border " +
            (handed ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-emerald-50 text-emerald-700 border-emerald-200")
          }
        >
          {handed ? "Handed Over" : "In Use"}
        </span>
      );
    };

    return (
      <>
        <Table head={["Laptop", "Description", "Model", "Purchase Date", "Vendor Return Date", "Action", "Status"]}>
          {list.length === 0 ? (
            <tr>
              <td className="text-center text-gray-500 px-3 py-3" colSpan={7}>
                No laptops for this vendor
              </td>
            </tr>
          ) : (
            list.map((d) => (
              <React.Fragment key={d.id}>
                <tr
                  className="border-b last:border-b-0 hover:bg-gray-100 cursor-pointer transition"
                  onClick={() => setAssignFor(assignFor === d.id ? null : d.id)}
                >
                  <td className="px-3 py-2">{d.brand}</td>
                  <td className="px-3 py-2">{d.description || "—"}</td>
                  <td className="px-3 py-2">{d.model}</td>
                  <td className="px-3 py-2">{d.purchaseDate || "—"}</td>
                  <td className="px-3 py-2">{d.vendorReturnDate || "—"}</td>
                  <td className="px-3 py-2 text-right" onClick={(e) => e.stopPropagation()}>
                    <Btn
                      variant="ghost"
                      onClick={() => {
                        setVendorReturnFor(d.id);
                        setVendorReturnDate(d.vendorReturnDate || new Date().toISOString().slice(0, 10));
                      }}
                    >
                      {d.vendorReturnDate ? "Update Vendor Return" : "Add Vendor Return"}
                    </Btn>
                  </td>
                  <td className="px-3 py-2">{statusChip(d)}</td>
                </tr>

                {vendorReturnFor === d.id && (
                  <tr>
                    <td className="px-3 py-3 bg-gray-50" colSpan={7}>
                      <form onSubmit={saveVendorReturn} className="flex flex-wrap gap-3 items-end">
                        <Input
                          label="Vendor Return Date"
                          type="date"
                          value={vendorReturnDate}
                          onChange={(e) => setVendorReturnDate(e.target.value)}
                        />
                        <Btn type="submit">Save</Btn>
                        <Btn variant="ghost" onClick={() => setVendorReturnFor(null)}>
                          Cancel
                        </Btn>
                      </form>
                    </td>
                  </tr>
                )}

                {assignFor === d.id && (
                  <tr>
                    <td className="px-3 py-3 bg-gray-50" colSpan={7}>
                      <form onSubmit={assignNow} className="flex flex-wrap gap-3 items-end">
                        <Select
                          label="Assign Employee"
                          value={assignEmp}
                          onChange={(e) => setAssignEmp(e.target.value)}
                        >
                          <option value="">Select employee</option>
                          {employees.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                              {emp.name ? `${emp.name} (${emp.id})` : `${emp.id}`}
                            </option>
                          ))}
                        </Select>
                        <Input
                          label="Given Date"
                          type="date"
                          value={assignDate}
                          onChange={(e) => setAssignDate(e.target.value)}
                        />
                        <Btn type="submit">Assign Laptop</Btn>
                        <Btn variant="ghost" onClick={() => setAssignFor(null)}>
                          Cancel
                        </Btn>
                      </form>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))
          )}
        </Table>

        <div className="mt-3">
          <Btn
            variant="ghost"
            onClick={() => {
              const rows = (devicesByVendor[vendor.id] || []).map((d) => ({
                Laptop: d.brand,
                Description: d.description || "",
                Model: d.model,
                PurchaseDate: d.purchaseDate || "",
                VendorReturnDate: d.vendorReturnDate || "",
                Status: d.vendorReturnDate ? "Handed Over" : "In Use",
              }));
              const headers = Object.keys(
                rows[0] || { Laptop: "", Description: "", Model: "", PurchaseDate: "", VendorReturnDate: "", Status: "" }
              );
              const csv = [
                headers.join(","),
                ...rows.map((r) =>
                  headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")
                ),
              ].join("\n");
              const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `${vendor.name}_devices.csv`;
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Export CSV
          </Btn>
        </div>
      </>
    );
  }

  // Assigned Laptops
  const AssignedTable = () => {
    const rows = allDevices
      .filter((d) => d.location === location)
      .map((d) => ({
        ...d,
        vendorName: venMap.get(d.vendorId)?.name || "",
        empName: d.employeeName || empMap.get(d.employeeId) || "Unassigned",
      }));

    const [editFor, setEditFor] = useState(null);
    const [editEmp, setEditEmp] = useState(""); // holds Emp_id
    const [editGiven, setEditGiven] = useState("");

    async function saveEdit(e) {
      e.preventDefault();
      if (!editFor || !editEmp || !editGiven) return;
      try {
        await api.assignDevice({ deviceId: editFor, empCode: editEmp, takenDate: editGiven });
        setEditFor(null);
        await loadVendors(location);
        setToast({ msg: "Assignment updated", type: "ok" });
      } catch {
        setToast({ msg: "Update assignment failed", type: "err" });
      }
    }

    return (
      <Card className="p-4 mt-6">
        <div className="text-sm font-semibold text-gray-800 mb-3">Assigned Laptops</div>
        <Table head={["Laptop", "Description", "Model", "Employee (Emp ID)", "Given Date", "Returned Date", "", ""]}>
          {rows.length === 0 ? (
            <tr>
              <td className="px-3 py-3 text-center text-gray-500" colSpan={8}>
                {loading ? "Loading…" : `No laptops in ${location}`}
              </td>
            </tr>
          ) : (
            rows.map((d) => (
              <React.Fragment key={d.id}>
                <tr className="border-b last:border-b-0 hover:bg-gray-100 transition">
                  <td className="px-3 py-2">{d.brand}</td>
                  <td className="px-3 py-2">{d.description || "—"}</td>
                  <td className="px-3 py-2">{d.model}</td>
                  <td className="px-3 py-2">
                    {d.empName === "Unassigned"
                      ? "Unassigned"
                      : `${d.empName}${d.empId ? ` (${d.empId})` : ""}`}
                  </td>
                  <td className="px-3 py-2">{d.takenDate || "—"}</td>
                  <td className="px-3 py-2">{d.returnDate || "—"}</td>
                  <td className="px-3 py-2">
                    <Btn
                      variant="subtle"
                      onClick={() => {
                        setEditFor(d.id);
                        setEditEmp(d.empId || "");
                        setEditGiven(d.takenDate || new Date().toISOString().slice(0, 10));
                      }}
                    >
                      Edit
                    </Btn>
                  </td>
                  <td className="px-3 py-2">
                    <Btn
                      variant="ghost"
                      onClick={() =>
                        setReturnModal({
                          open: true,
                          device: d,
                          date: d.returnDate || new Date().toISOString().slice(0, 10),
                        })
                      }
                    >
                      {d.returnDate ? "Update Date" : "Add Date"}
                    </Btn>
                  </td>
                </tr>

                {editFor === d.id && (
                  <tr>
                    <td className="px-3 py-3 bg-gray-50" colSpan={8}>
                      <form onSubmit={saveEdit} className="flex flex-wrap gap-3 items-end">
                        <Select label="Employee" value={editEmp} onChange={(e) => setEditEmp(e.target.value)}>
                          <option value="">Select employee</option>
                          {employees.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                              {emp.name ? `${emp.name} (${emp.id})` : `${emp.id}`}
                            </option>
                          ))}
                        </Select>
                        <Input label="Given Date" type="date" value={editGiven} onChange={(e) => setEditGiven(e.target.value)} />
                        <Btn type="submit">Save</Btn>
                        <Btn variant="ghost" onClick={() => setEditFor(null)}>
                          Cancel
                        </Btn>
                      </form>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))
          )}
        </Table>
      </Card>
    );
  };

  async function confirmReturnClose(yes) {
    const d = returnModal.device;
    if (!d) return setReturnModal({ open: false, device: null, date: "" });
    try {
      await api.setEmployeeReturn({ deviceId: d.id, returnDate: returnModal.date, close: yes });
      await refreshVendorDevices(d.vendorId);
      setReturnModal({ open: false, device: null, date: "" });
      setToast({ msg: yes ? "Laptop closed" : "Return date set", type: "ok" });
    } catch {
      setToast({ msg: "Set return date failed", type: "err" });
    }
  }

  return (
    <div
      className="min-h-[calc(100vh-3rem)] p-4"
      style={{
        background:
          "radial-gradient(1200px 600px at 20% -10%, rgba(99,102,241,.08), transparent), radial-gradient(1000px 500px at 80% 0%, rgba(16,185,129,.06), transparent)",
      }}
    >
      {/* header */}
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">Laptop Management</h2>
        <div className="ml-auto bg-white/90 backdrop-blur px-1 py-1 rounded-lg border border-gray-200 shadow-sm">
          <button
            className={
              "px-3 py-1 rounded-md text-sm font-semibold transition " +
              (tab === "vendors" ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-100")
            }
            onClick={() => setTab("vendors")}
          >
            Vendors
          </button>
          <button
            className={
              "px-3 py-1 rounded-md text-sm font-semibold transition " +
              (tab === "status" ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-100")
            }
            onClick={() => setTab("status")}
          >
            Status
          </button>
        </div>
      </div>

      {tab === "vendors" ? (
        <div className="grid grid-cols-12 gap-4">
          {/* left */}
          <div className="col-span-12 md:col-span-3">
            <Card className="p-3">
              <div className="text-sm font-semibold text-gray-900 mb-2">Location</div>
              <div className="flex flex-col gap-2">
                {locations.map((loc) => (
                  <Pill key={loc} active={location === loc} onClick={() => setLocation(loc)}>
                    {loc}
                  </Pill>
                ))}
              </div>
            </Card>
          </div>

          {/* right */}
          <div className="col-span-12 md:col-span-9 space-y-4">
            {/* add vendor */}
            <Card className="p-4">
              <div className="text-sm font-semibold text-gray-800 mb-3">Add New Vendor</div>
              <form onSubmit={addVendor} className="flex flex-wrap gap-3">
                <Input label="Vendor Name" placeholder="e.g., Acme Tech Solutions" value={newVendor} onChange={(e) => setNewVendor(e.target.value)} />
                <Input label="Phone Number" placeholder="e.g., 9876543210" value={vPhone} onChange={(e) => setVPhone(e.target.value)} />
                <Input label="Manager Name" placeholder="e.g., John Doe" value={vManager} onChange={(e) => setVManager(e.target.value)} />
                <Input label="Email" placeholder="e.g., vendor@company.com" value={vEmail} onChange={(e) => setVEmail(e.target.value)} />
                <Input label="GST" placeholder="e.g., 33AAAAA0000A1Z5" value={vGst} onChange={(e) => setVGst(e.target.value)} />
                <Input label="Pincode" placeholder="e.g., 632001" value={vPincode} onChange={(e) => setVPincode(e.target.value)} />
                <Textarea label="Address" placeholder="Vendor address" value={vAddress} onChange={(e) => setVAddress(e.target.value)} />
                <div className="self-end">
                  <Btn type="submit">Add</Btn>
                </div>
              </form>
            </Card>

            {/* vendors table */}
            <Card className="p-4">
              <div className="text-sm font-semibold text-gray-800 mb-3">Registered Vendors</div>
              <Table head={["Vendor Name", "Location", "Actions"]}>
                {loading ? (
                  <tr>
                    <td className="px-3 py-3 text-gray-500" colSpan={3}>
                      Loading…
                    </td>
                  </tr>
                ) : vendors.length === 0 ? (
                  <tr>
                    <td className="px-3 py-3 text-center text-gray-500" colSpan={3}>
                      No vendors in this location
                    </td>
                  </tr>
                ) : (
                  vendors.map((v) => (
                    <React.Fragment key={v.id}>
                      <tr className="border-b last:border-b-0">
                        <td className="px-3 py-2">
                          {editingVendor?.id === v.id ? (
                            <div className="flex gap-2">
                              <input
                                className="h-9 px-3 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                value={editingVendor.name}
                                onChange={(e) => setEditingVendor({ ...editingVendor, name: e.target.value })}
                              />
                              <Btn variant="primary" onClick={saveVendorName}>
                                Save
                              </Btn>
                              <Btn variant="ghost" onClick={() => setEditingVendor(null)}>
                                Cancel
                              </Btn>
                            </div>
                          ) : (
                            <button className="font-medium text-left hover:underline" onClick={() => setVendorInfo(v)}>
                              {v.name}
                            </button>
                          )}
                        </td>
                        <td className="px-3 py-2">{v.location}</td>
                        <td className="px-3 py-2">
                          <div className="flex gap-2 justify-end">
                            <Btn variant="subtle" onClick={() => setEditingVendor({ id: v.id, name: v.name })}>
                              Edit
                            </Btn>
                            <Btn variant="danger" onClick={() => deleteVendor(v.id)}>
                              Delete
                            </Btn>
                            <Btn variant="primary" onClick={() => setAddingFor(addingFor === v.id ? null : v.id)}>
                              {addingFor === v.id ? "Cancel" : "Add Laptop"}
                            </Btn>
                            <Btn variant="ghost" onClick={() => toggleExpand(v.id)}>
                              {expanded.has(v.id) ? "Hide" : "Show"} Laptops
                            </Btn>
                          </div>
                        </td>
                      </tr>

                      {addingFor === v.id && (
                        <tr>
                          <td className="px-3 py-3" colSpan={3}>
                            <AddDeviceForm vendor={v} />
                          </td>
                        </tr>
                      )}

                      {expanded.has(v.id) && (
                        <tr>
                          <td className="px-3 py-3" colSpan={3}>
                            <VendorDevices vendor={v} />
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                )}
              </Table>
            </Card>

            {/* assigned table */}
            <AssignedTable />

            <div className="text-xs text-gray-500 text-center">
              System Status: <span className="text-blue-600">Online</span>
            </div>
          </div>
        </div>
      ) : (
        // Status tab
        <Card className="p-4">
          <div className="mb-3 font-semibold text-gray-800 text-base">Laptop Status</div>
          <Table head={["Location", "Vendor", "Laptop Brand", "Model", "Employee (Emp ID)", "Given Date", "Returned Date", "Status"]}>
            {allDevices.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center text-gray-500 px-3 py-3">
                  No laptops yet
                </td>
              </tr>
            ) : (
              allDevices.map((d) => {
                const v = venMap.get(d.vendorId);
                const status = d.returnDate ? "CLOSED" : "OPEN";
                const empLabel = d.employeeName
                  ? `${d.employeeName}${d.empId ? ` (${d.empId})` : ""}`
                  : "";
                return (
                  <tr key={d.id} className="border-b last:border-b-0">
                    <td className="px-3 py-2">{v?.location || ""}</td>
                    <td className="px-3 py-2">{v?.name || ""}</td>
                    <td className="px-3 py-2">{d.brand}</td>
                    <td className="px-3 py-2">{d.model}</td>
                    <td className="px-3 py-2">{empLabel}</td>
                    <td className="px-3 py-2">{d.takenDate || ""}</td>
                    <td className="px-3 py-2">{d.returnDate || ""}</td>
                    <td className="px-3 py-2">
                      <span
                        className={
                          "px-2 py-0.5 rounded-full text-xs font-bold " +
                          (status === "OPEN"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200")
                        }
                      >
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </Table>
        </Card>
      )}

      {/* employee return modal */}
      <Modal open={returnModal.open} onClose={() => setReturnModal({ open: false, device: null, date: "" })}>
        <div className="text-lg font-bold mb-2">Close Laptop Running Status?</div>
        <div className="text-sm text-gray-700 mb-2">Set a return date and choose whether to close this laptop.</div>
        <Input
          label="Return Date"
          type="date"
          value={returnModal.date}
          onChange={(e) => setReturnModal((p) => ({ ...p, date: e.target.value }))}
        />
        <div className="mt-4 flex justify-end gap-2">
          <Btn variant="ghost" onClick={() => confirmReturnClose(false)}>
            No, Keep Open
          </Btn>
          <Btn variant="primary" onClick={() => confirmReturnClose(true)}>
            Yes, Close Status
          </Btn>
        </div>
      </Modal>

      {/* vendor details modal */}
      <Modal open={!!vendorInfo} onClose={() => setVendorInfo(null)}>
        {vendorInfo && (
          <div className="space-y-1">
            <div className="text-lg font-bold">{vendorInfo.name}</div>
            <div className="text-sm text-gray-700">Location: {vendorInfo.location}</div>
            <div className="text-sm text-gray-700">Manager: {vendorInfo.manager || "-"}</div>
            <div className="text-sm text-gray-700">Phone: {vendorInfo.phone || "-"}</div>
            <div className="text-sm text-gray-700">Email: {vendorInfo.email || "-"}</div>
            <div className="text-sm text-gray-700">GST: {vendorInfo.gst || "-"}</div>
            <div className="text-sm text-gray-700">Pincode: {vendorInfo.pincode || "-"}</div>
            <div className="text-sm text-gray-700">Address: {vendorInfo.address || "-"}</div>
          </div>
        )}
      </Modal>

      {toast && <Toast {...toast} onDone={() => setToast(null)} />}
    </div>
  );
}
