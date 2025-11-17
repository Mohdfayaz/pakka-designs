// // // Leave/RequestLeaveModal.jsx
// // import React, { useState, useEffect, useMemo, useCallback } from "react";
// // import axios from "axios";
// // import { useAuth } from "../../context/AuthContext";

// // const API_URL = "http://localhost:5550/api";

// // export default function RequestLeaveModal({ 
// //   onClose, 
// //   onSubmit, 
// //   onRefreshBalances, 
// //   overrideUser, // ✅ NEW: Accept overrideUser prop
// // }) {
// //   const { user: authUser } = useAuth(); // Add this line
// //   const user = overrideUser || authUser; // ✅ Use overrideUser if provided

// //   // safest self id resolution + localStorage fallback
// //   const selfId =
// //     String(user?.emp_id || user?.Emp_id || user?.id || "") ||
// //     (() => {
// //       try {
// //         const stored = JSON.parse(localStorage.getItem("user") || "null");
// //         return String(stored?.Emp_id || stored?.emp_id || stored?.id || "");
// //       } catch {
// //         return "";
// //       }
// //     })();

// //   const [formData, setFormData] = useState({
// //     fromDate: "",
// //     toDate: "",
// //     leaveType: "",
// //     note: "",
// //     notifyManagerId: "",
// //   });

// //   const [managers, setManagers] = useState([]);
// //   const [history, setHistory] = useState([]);
// //   const [types, setTypes] = useState([
// //     "Earned Leave",
// //     "Casual Leave",
// //     "Sick Leave",
// //     "Unpaid Leave",
// //     "Comp Off",
// //   ]);

// //   const [compBalance, setCompBalance] = useState({ credited: 0, used: 0, balance: 0 });
// //   const [loading, setLoading] = useState({ types: false, mgrs: false, history: false, comp: false });
// //   const [submitting, setSubmitting] = useState(false);

// //   // leave types (ensure “Comp Off” present once)
// //   useEffect(() => {
// //     (async () => {
// //       setLoading((s) => ({ ...s, types: true }));
// //       try {
// //         const r = await axios.get(`${API_URL}/leave/types`, { withCredentials: true });
// //         const list = (r.data || []).map(String);
// //         const hasComp = list.some((t) => t.toLowerCase().replace(/\s|[_-]/g, "") === "compoff");
// //         const merged = hasComp ? list : [...list, "Comp Off"];
// //         // de-dupe while preserving order
// //         const seen = new Set();
// //         const unique = merged.filter((t) => (seen.has(t) ? false : (seen.add(t), true)));
// //         setTypes(unique);
// //       } catch {
// //         /* keep defaults */
// //       } finally {
// //         setLoading((s) => ({ ...s, types: false }));
// //       }
// //     })();
// //   }, []);

// //   // managers (exclude self)
// //   useEffect(() => {
// //     (async () => {
// //       setLoading((s) => ({ ...s, mgrs: true }));
// //       try {
// //         const res = await axios.get(`${API_URL}/leave/employees`, { withCredentials: true });
// //         const normalized = (res.data || []).map((m) => {
// //           const id = String(m.id || m.ID || m.Emp_id || m.emp_id || "");
// //           const name =
// //             m.name ||
// //             m.Display_name ||
// //             m.display_name ||
// //             [m.First_name, m.Last_name].filter(Boolean).join(" ") ||
// //             "(No Name)";
// //         return { id, name };
// //         });
// //         setManagers(normalized.filter((p) => p.id && p.id !== selfId));
// //       } catch (e) {
// //         console.error("Failed to fetch managers:", e);
// //         setManagers([]);
// //       } finally {
// //         setLoading((s) => ({ ...s, mgrs: false }));
// //       }
// //     })();
// //   }, [selfId]);

// //   // history
// //   const fetchHistory = useCallback(async () => {
// //     if (!selfId) return;
// //     setLoading((s) => ({ ...s, history: true }));
// //     try {
// //       const res = await axios.get(`${API_URL}/leave/history/${selfId}`, { withCredentials: true });
// //       setHistory(res.data || []);
// //     } catch (e) {
// //       console.error("Failed to fetch history:", e);
// //       setHistory([]);
// //     } finally {
// //       setLoading((s) => ({ ...s, history: false }));
// //     }
// //   }, [selfId]);

// //   useEffect(() => {
// //     fetchHistory();
// //   }, [fetchHistory]);

// //   // comp-off balance
// //   const loadCompBalance = useCallback(async () => {
// //     if (!selfId) return { credited: 0, used: 0, balance: 0 };
// //     setLoading((s) => ({ ...s, comp: true }));
// //     try {
// //       const r = await axios.get(`${API_URL}/leave/comp-off/balance/${selfId}`, { withCredentials: true });
// //       const data = r.data || { credited: 0, used: 0, balance: 0 };
// //       setCompBalance(data);
// //       return data;
// //     } catch (e) {
// //       setCompBalance({ credited: 0, used: 0, balance: 0 });
// //       return { credited: 0, used: 0, balance: 0 };
// //     } finally {
// //       setLoading((s) => ({ ...s, comp: false }));
// //     }
// //   }, [selfId]);

// //   // also refresh comp-off balance when user switches to “Comp Off”
// //   useEffect(() => {
// //     if (selfId && formData.leaveType && formData.leaveType.toLowerCase().replace(/\s|[_-]/g, "") === "compoff") {
// //       loadCompBalance();
// //     }
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, [formData.leaveType, selfId]);

// //   // helpers
// //   const handleChange = (e) => {
// //     const { name, value } = e.target;
// //     setFormData((prev) => ({ ...prev, [name]: value }));
// //   };

// //   const calculateDays = () => {
// //     if (formData.fromDate && formData.toDate) {
// //       const start = new Date(formData.fromDate);
// //       const end = new Date(formData.toDate);
// //       if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
// //       const ms = end.setHours(0, 0, 0, 0) - start.setHours(0, 0, 0, 0);
// //       // inclusive
// //       return Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
// //     }
// //     return 0;
// //   };

// //   const isCompOff = useMemo(
// //     () =>
// //       formData.leaveType &&
// //       formData.leaveType.toLowerCase().replace(/\s|[_-]/g, "") === "compoff",
// //     [formData.leaveType]
// //   );

// //   // submit
// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     if (submitting) return;

// //     const { fromDate, toDate, leaveType, notifyManagerId } = formData;
// //     if (!leaveType || !fromDate || !toDate || !notifyManagerId) {
// //       alert("Please fill all required fields.");
// //       return;
// //     }
// //     if (!selfId) {
// //       alert("User not authenticated. Please log in again.");
// //       return;
// //     }
// //     if (String(notifyManagerId) === String(selfId)) {
// //       alert("You cannot select yourself as the notify manager.");
// //       return;
// //     }

// //     // Comp Off: live validation right before submit (avoid stale state)
// //     if (isCompOff) {
// //       const latest = await loadCompBalance();
// //       const days = calculateDays();
// //       if (Number(days) > Number(latest.balance || 0)) {
// //         alert(
// //           `Insufficient Comp Off balance.\nAvailable: ${latest.balance} day(s)\nRequested: ${days} day(s)`
// //         );
// //         return;
// //       }
// //     }

// //     const payload = {
// //       fromDate: formData.fromDate,
// //       toDate: formData.toDate,
// //       leaveType: formData.leaveType,
// //       note: formData.note,
// //       notifyManagerId: formData.notifyManagerId,
// //       requestedById: selfId,
// //     };

// //     try {
// //       setSubmitting(true);

// //       // allow a parent to handle submission
// //       if (typeof onSubmit === "function") {
// //         await onSubmit(payload);
// //       } else {
// //         // default: create leave (manager receives approval email)
// //         await axios.post(`${API_URL}/leave`, payload, { withCredentials: true });
// //       }

// //       alert("Leave requested successfully");

// //       await fetchHistory();
// //       if (typeof onRefreshBalances === "function") {
// //         try {
// //           await onRefreshBalances();
// //         } catch {}
// //       }
// //       if (isCompOff) {
// //         // refresh Comp Off banner after submission
// //         await loadCompBalance();
// //       }

// //       // reset + close
// //       setFormData({
// //         fromDate: "",
// //         toDate: "",
// //         leaveType: "",
// //         note: "",
// //         notifyManagerId: "",
// //       });
// //       if (typeof onClose === "function") onClose();
// //     } catch (err) {
// //       console.error("Submit error:", err?.response?.data || err.message);
// //       alert(err?.response?.data?.message || "Failed to create leave request.");
// //     } finally {
// //       setSubmitting(false);
// //     }
// //   };

// //   return (
// //     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-end z-50">
// //       <div className="bg-white h-full w-full max-w-md p-6 shadow-xl relative animate-slide-in">
// //         <div className="flex justify-between items-center pb-4 border-b">
// //           <h2 className="text-xl font-bold">Request Leave</h2>
// //           <button
// //             onClick={onClose}
// //             className="text-3xl text-gray-500 hover:text-gray-800"
// //             aria-label="Close"
// //           >
// //             &times;
// //           </button>
// //         </div>

// //         <form id="leaveForm" onSubmit={handleSubmit} className="mt-6 space-y-6 pb-20">
// //           <div className="flex items-center justify-between gap-2">
// //             <div className="w-full">
// //               <label className="text-sm font-medium text-gray-600">From</label>
// //               <input
// //                 type="date"
// //                 name="fromDate"
// //                 value={formData.fromDate}
// //                 onChange={handleChange}
// //                 required
// //                 className="w-full p-2 border rounded-md mt-1"
// //               />
// //             </div>
// //             <div className="p-2 mt-6 bg-gray-100 rounded-md text-sm whitespace-nowrap">
// //               {calculateDays()} days
// //             </div>
// //             <div className="w-full">
// //               <label className="text-sm font-medium text-gray-600">To</label>
// //               <input
// //                 type="date"
// //                 name="toDate"
// //                 value={formData.toDate}
// //                 onChange={handleChange}
// //                 required
// //                 className="w-full p-2 border rounded-md mt-1"
// //               />
// //             </div>
// //           </div>

// //           <div>
// //             <label className="text-sm font-medium text-gray-600">Leave Type</label>
// //             <select
// //               name="leaveType"
// //               value={formData.leaveType}
// //               onChange={handleChange}
// //               required
// //               className="w-full p-2 border rounded-md mt-1"
// //               disabled={loading.types}
// //             >
// //               <option value="">{loading.types ? "Loading..." : "Select..."}</option>
// //               {types.map((t) => (
// //                 <option key={t} value={t}>
// //                   {t}
// //                 </option>
// //               ))}
// //             </select>
// //           </div>

// //           {isCompOff && (
// //             <div className="text-xs p-2 rounded bg-purple-50 border border-purple-100 -mt-2">
// //               Comp Off balance: <b>{compBalance?.balance ?? 0}</b> day(s) — credited{" "}
// //               {compBalance?.credited ?? 0}, taken {compBalance?.used ?? 0}.
// //               {loading.comp ? <span className="ml-2">Refreshing…</span> : null}
// //             </div>
// //           )}

// //           <div>
// //             <label className="text-sm font-medium text-gray-600">Reason / Note</label>
// //             <textarea
// //               name="note"
// //               value={formData.note}
// //               onChange={handleChange}
// //               placeholder="Type here"
// //               rows="4"
// //               className="w-full p-2 border rounded-md mt-1"
// //             />
// //           </div>

// //           <div>
// //             <label className="text-sm font-medium text-gray-600">Notify Manager</label>
// //             <select
// //               name="notifyManagerId"
// //               value={formData.notifyManagerId}
// //               onChange={handleChange}
// //               required
// //               className="w-full p-2 border rounded-md mt-1"
// //               disabled={loading.mgrs}
// //             >
// //               <option value="">{loading.mgrs ? "Loading…" : "Select a manager…"}</option>
// //               {managers.map((m) => (
// //                 <option key={m.id} value={m.id}>
// //                   {m.name}
// //                 </option>
// //               ))}
// //             </select>
// //           </div>
// //         </form>

// //         {history.length > 0 && (
// //           <div className="mt-6">
// //             <h3 className="text-md font-semibold mb-2">Your Leave History</h3>
// //             <ul className="space-y-2 max-h-40 overflow-y-auto border p-2 rounded-md">
// //               {history.map((item) => (
// //                 <li key={item.id} className="text-sm border-b last:border-none pb-1">
// //                   {item.fromDate} → {item.toDate} ({item.leaveType}) – {item.note} [{item.status}]
// //                 </li>
// //               ))}
// //             </ul>
// //           </div>
// //         )}

// //         <div className="absolute bottom-0 left-0 w-full p-6 bg-white border-t flex justify-end gap-4">
// //           <button
// //             type="button"
// //             onClick={onClose}
// //             className="py-2 px-6 bg-gray-200 rounded-lg font-semibold hover:bg-gray-300"
// //           >
// //             Cancel
// //           </button>
// //           <button
// //             type="submit"
// //             form="leaveForm"
// //             disabled={submitting}
// //             className={`py-2 px-6 text-white font-semibold rounded-lg ${
// //               submitting ? "bg-green-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"
// //             }`}
// //           >
// //             {submitting ? "Submitting…" : "Request"}
// //           </button>
// //         </div>
// //       </div>

// //       <style>{`
// //         .animate-slide-in {
// //           animation: slideIn 0.3s ease-out forwards;
// //         }
// //         @keyframes slideIn {
// //           from { transform: translateX(100%); }
// //           to { transform: translateX(0); }
// //         }
// //       `}</style>
// //     </div>
// //   );
// // }






// // ---------------------------------------------------------------------------
// // File: src/components/leave/RequestLeaveModal.jsx
// // ---------------------------------------------------------------------------
// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import axios from "axios";
// import { useAuth } from "../../context/AuthContext";

// const API_URL = "http://localhost:5550/api";

// export default function RequestLeaveModal({ onClose, onSubmit, onRefreshBalances }) {
//   const { user } = useAuth();

//   const selfId =
//     String(user?.emp_id || user?.Emp_id || user?.id || "") ||
//     (() => {
//       try {
//         const stored = JSON.parse(localStorage.getItem("user") || "null");
//         return String(stored?.Emp_id || stored?.emp_id || stored?.id || "");
//       } catch {
//         return "";
//       }
//     })();

//   const [formData, setFormData] = useState({
//     fromDate: "",
//     toDate: "",
//     leaveType: "",
//     note: "",
//     notifyManagerId: "",
//     dayPortion: "full",
//   });

//   const [banner, setBanner] = useState(null); // {type: 'error'|'info'|'success', text: string}
//   const [managers, setManagers] = useState([]);
//   const [history, setHistory] = useState([]);
//   const [types, setTypes] = useState([]);

//   const [compBalance, setCompBalance] = useState({ credited: 0, used: 0, balance: 0 });
//   const [loading, setLoading] = useState({ types: false, mgrs: false, history: false, comp: false });
//   const [submitting, setSubmitting] = useState(false);

//   // leave types from plan
//   useEffect(() => {
//     (async () => {
//       if (!selfId) return;
//       setLoading((s) => ({ ...s, types: true }));
//       try {
//         const r = await axios.get(`${API_URL}/leave/types?empId=${encodeURIComponent(selfId)}`, { withCredentials: true });
//         const list = (r.data || []).map(String);
//         setTypes(list);
//       } catch (e) {
//         setBanner({ type: "error", text: "Failed to load leave types. Please retry." });
//         setTypes([]);
//       } finally {
//         setLoading((s) => ({ ...s, types: false }));
//       }
//     })();
//   }, [selfId]);

//   // managers (exclude self)
//   useEffect(() => {
//     (async () => {
//       setLoading((s) => ({ ...s, mgrs: true }));
//       try {
//         const res = await axios.get(`${API_URL}/leave/employees`, { withCredentials: true });
//         const normalized = (res.data || []).map((m) => {
//           const id = String(m.id || m.ID || m.Emp_id || m.emp_id || "");
//           const name =
//             m.name ||
//             m.Display_name ||
//             m.display_name ||
//             [m.First_name, m.Last_name].filter(Boolean).join(" ") ||
//             "(No Name)";
//           return { id, name };
//         });
//         setManagers(normalized.filter((p) => p.id && p.id !== selfId));
//       } catch (e) {
//         setBanner({ type: "error", text: "Failed to load managers." });
//         setManagers([]);
//       } finally {
//         setLoading((s) => ({ ...s, mgrs: false }));
//       }
//     })();
//   }, [selfId]);

//   // history (light preview)
//   const fetchHistory = useCallback(async () => {
//     if (!selfId) return;
//     setLoading((s) => ({ ...s, history: true }));
//     try {
//       const res = await axios.get(`${API_URL}/leave/history/${selfId}`, { withCredentials: true });
//       setHistory(res.data || []);
//     } catch {
//       setHistory([]);
//     } finally {
//       setLoading((s) => ({ ...s, history: false }));
//     }
//   }, [selfId]);

//   useEffect(() => { fetchHistory(); }, [fetchHistory]);

//   // comp-off balance
//   const loadCompBalance = useCallback(async () => {
//     if (!selfId) return { credited: 0, used: 0, balance: 0 };
//     setLoading((s) => ({ ...s, comp: true }));
//     try {
//       const r = await axios.get(`${API_URL}/leave/comp-off/balance/${selfId}`, { withCredentials: true });
//       const data = r.data || { credited: 0, used: 0, balance: 0 };
//       setCompBalance(data);
//       return data;
//     } catch (e) {
//       setCompBalance({ credited: 0, used: 0, balance: 0 });
//       return { credited: 0, used: 0, balance: 0 };
//     } finally {
//       setLoading((s) => ({ ...s, comp: false }));
//     }
//   }, [selfId]);

//   // refresh comp-off when switching to Comp Off
//   useEffect(() => {
//     if (selfId && formData.leaveType && formData.leaveType.toLowerCase().replace(/\s|[_-]/g, "") === "compoff") {
//       loadCompBalance();
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [formData.leaveType, selfId]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setBanner(null);
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const isCompOff = useMemo(
//     () => formData.leaveType && formData.leaveType.toLowerCase().replace(/\s|[_-]/g, "") === "compoff",
//     [formData.leaveType]
//   );

//   const calculateDays = () => {
//     if (formData.fromDate && formData.toDate) {
//       const start = new Date(formData.fromDate);
//       const end = new Date(formData.toDate);
//       if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
//       const ms = end.setHours(0, 0, 0, 0) - start.setHours(0, 0, 0, 0);
//       const inclusive = Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
//       return formData.dayPortion === "half" ? 0.5 : inclusive;
//     }
//     return 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (submitting) return;

//     const { fromDate, toDate, leaveType, notifyManagerId, dayPortion } = formData;
//     if (!leaveType || !fromDate || !toDate || !notifyManagerId) {
//       setBanner({ type: "error", text: "Please fill all required fields." });
//       return;
//     }
//     if (!selfId) {
//       setBanner({ type: "error", text: "User not authenticated. Please log in again." });
//       return;
//     }
//     if (String(notifyManagerId) === String(selfId)) {
//       setBanner({ type: "error", text: "You cannot select yourself as the notify manager." });
//       return;
//     }

//     if (dayPortion === "half" && new Date(fromDate).toDateString() !== new Date(toDate).toDateString()) {
//       setBanner({ type: "error", text: "Half-day leave must be a single date." });
//       return;
//     }

//     if (isCompOff) {
//       const latest = await loadCompBalance();
//       const days = calculateDays();
//       if (Number(days) > Number(latest.balance || 0)) {
//         setBanner({
//           type: "error",
//           text: `Insufficient Comp Off balance. Available: ${latest.balance} day(s), requested: ${days} day(s).`,
//         });
//         return;
//       }
//     }

//     const payload = {
//       fromDate,
//       toDate,
//       leaveType,
//       note: formData.note,
//       notifyManagerId,
//       requestedById: selfId,
//       dayPortion,
//     };

//     try {
//       setSubmitting(true);

//       if (typeof onSubmit === "function") {
//         await onSubmit(payload);
//       } else {
//         await axios.post(`${API_URL}/leave`, payload, { withCredentials: true });
//       }

//       setBanner({ type: "success", text: "Leave requested successfully." });

//       await fetchHistory();
//       onRefreshBalances?.();

//       setFormData({
//         fromDate: "",
//         toDate: "",
//         leaveType: "",
//         note: "",
//         notifyManagerId: "",
//         dayPortion: "full",
//       });
//       onClose?.();
//     } catch (err) {
//       // Bubble up policy messages (restrictions / access)
//       const msg =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         "Failed to create leave request.";
//       setBanner({ type: "error", text: msg });
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-end z-50">
//       <div className="bg-white h-full w-full max-w-md p-6 shadow-xl relative animate-slide-in">
//         <div className="flex justify-between items-center pb-4 border-b">
//           <h2 className="text-xl font-bold">Request Leave</h2>
//           <button onClick={onClose} className="text-3xl text-gray-500 hover:text-gray-800" aria-label="Close">
//             &times;
//           </button>
//         </div>

//         {banner && (
//           <div
//             className={`mt-4 p-3 rounded ${
//               banner.type === "success"
//                 ? "bg-green-100 text-green-800"
//                 : banner.type === "info"
//                 ? "bg-blue-100 text-blue-800"
//                 : "bg-red-100 text-red-800"
//             }`}
//           >
//             {banner.text}
//           </div>
//         )}

//         <form id="leaveForm" onSubmit={handleSubmit} className="mt-6 space-y-6 pb-20">
//           <div className="flex items-center justify-between gap-2">
//             <div className="w-full">
//               <label className="text-sm font-medium text-gray-600">From</label>
//               <input
//                 type="date"
//                 name="fromDate"
//                 value={formData.fromDate}
//                 onChange={handleChange}
//                 required
//                 className="w-full p-2 border rounded-md mt-1"
//               />
//             </div>
//             <div className="p-2 mt-6 bg-gray-100 rounded-md text-sm whitespace-nowrap">
//               {calculateDays()} day{calculateDays() === 1 ? "" : "s"}
//             </div>
//             <div className="w-full">
//               <label className="text-sm font-medium text-gray-600">To</label>
//               <input
//                 type="date"
//                 name="toDate"
//                 value={formData.toDate}
//                 onChange={handleChange}
//                 required
//                 className="w-full p-2 border rounded-md mt-1"
//               />
//             </div>
//           </div>

//           {/* Full/Half day selector */}
//           <div className="flex items-center gap-4">
//             <label className="text-sm font-medium text-gray-600">Duration</label>
//             <label className="inline-flex items-center gap-2">
//               <input
//                 type="radio"
//                 name="dayPortion"
//                 value="full"
//                 checked={formData.dayPortion === "full"}
//                 onChange={handleChange}
//               />
//               <span>Full day</span>
//             </label>
//             <label className="inline-flex items-center gap-2">
//               <input
//                 type="radio"
//                 name="dayPortion"
//                 value="half"
//                 checked={formData.dayPortion === "half"}
//                 onChange={handleChange}
//               />
//               <span>Half day</span>
//             </label>
//           </div>

//           <div>
//             <label className="text-sm font-medium text-gray-600">Leave Type</label>
//             <select
//               name="leaveType"
//               value={formData.leaveType}
//               onChange={handleChange}
//               required
//               className="w-full p-2 border rounded-md mt-1"
//               disabled={loading.types}
//             >
//               <option value="">{loading.types ? "Loading..." : "Select..."}</option>
//               {types.map((t) => (
//                 <option key={t} value={t}>
//                   {t}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {isCompOff && (
//             <div className="text-xs p-2 rounded bg-purple-50 border border-purple-100 -mt-2">
//               Comp Off balance: <b>{compBalance?.balance ?? 0}</b> day(s) — credited{" "}
//               {compBalance?.credited ?? 0}, taken {compBalance?.used ?? 0}.
//               {loading.comp ? <span className="ml-2">Refreshing…</span> : null}
//             </div>
//           )}

//           <div>
//             <label className="text-sm font-medium text-gray-600">Reason / Note</label>
//             <textarea
//               name="note"
//               value={formData.note}
//               onChange={handleChange}
//               placeholder="Type here"
//               rows="4"
//               className="w-full p-2 border rounded-md mt-1"
//             />
//           </div>

//           <div>
//             <label className="text-sm font-medium text-gray-600">Notify Manager</label>
//             <select
//               name="notifyManagerId"
//               value={formData.notifyManagerId}
//               onChange={handleChange}
//               required
//               className="w-full p-2 border rounded-md mt-1"
//               disabled={loading.mgrs}
//             >
//               <option value="">{loading.mgrs ? "Loading…" : "Select a manager…"}</option>
//               {managers.map((m) => (
//                 <option key={m.id} value={m.id}>
//                   {m.name}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </form>

//         {history.length > 0 && (
//           <div className="mt-6">
//             <h3 className="text-md font-semibold mb-2">Your Recent Requests</h3>
//             <ul className="space-y-2 max-h-40 overflow-y-auto border p-2 rounded-md">
//               {history.slice(0, 6).map((item) => (
//                 <li key={item.id} className="text-sm border-b last:border-none pb-1">
//                   {item.fromDate} → {item.toDate} ({item.leaveType}) – {item.note} [{item.status}]
//                 </li>
//               ))}
//             </ul>
//           </div>
//         )}

//         <div className="absolute bottom-0 left-0 w-full p-6 bg-white border-t flex justify-end gap-4">
//           <button
//             type="button"
//             onClick={onClose}
//             className="py-2 px-6 bg-gray-200 rounded-lg font-semibold hover:bg-gray-300"
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             form="leaveForm"
//             disabled={submitting}
//             className={`py-2 px-6 text-white font-semibold rounded-lg ${
//               submitting ? "bg-green-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"
//             }`}
//           >
//             {submitting ? "Submitting…" : "Request"}
//           </button>
//         </div>
//       </div>

//       <style>{`
//         .animate-slide-in { animation: slideIn 0.3s ease-out forwards; }
//         @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
//       `}</style>
//     </div>
//   );
// }





// ---------------------------------------------------------------------------
// File: src/components/leave/RequestLeaveModal.jsx
// ---------------------------------------------------------------------------
import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

const API_URL = "http://localhost:5550/api";

export default function RequestLeaveModal({
  onClose,
  onSubmit,
  onRefreshBalances,
  overrideUser, // allow overriding the authenticated user
}) {
  const { user: authUser } = useAuth();
  const user = overrideUser || authUser;

  // robust self id resolution + localStorage fallback
  const selfId =
    String(user?.emp_id || user?.Emp_id || user?.id || "") ||
    (() => {
      try {
        const stored = JSON.parse(localStorage.getItem("user") || "null");
        return String(stored?.Emp_id || stored?.emp_id || stored?.id || "");
      } catch {
        return "";
      }
    })();

  const [formData, setFormData] = useState({
    fromDate: "",
    toDate: "",
    leaveType: "",
    note: "",
    notifyManagerId: "",
    dayPortion: "full", // keep half/full support
  });

  const [banner, setBanner] = useState(null); // {type:'error'|'info'|'success', text:string}
  const [managers, setManagers] = useState([]);
  const [history, setHistory] = useState([]);
  const [types, setTypes] = useState([]);

  const [compBalance, setCompBalance] = useState({ credited: 0, used: 0, balance: 0 });
  const [loading, setLoading] = useState({ types: false, mgrs: false, history: false, comp: false });
  const [submitting, setSubmitting] = useState(false);

  // leave types (prefer per-emp plan; ensure "Comp Off" present & deduped)
  useEffect(() => {
    (async () => {
      if (!selfId) return;
      setLoading((s) => ({ ...s, types: true }));
      try {
        const r = await axios.get(`${API_URL}/leave/types?empId=${encodeURIComponent(selfId)}`, {
          withCredentials: true,
        });
        const list = (r.data || []).map(String);
        const hasComp = list.some((t) => t.toLowerCase().replace(/\s|[_-]/g, "") === "compoff");
        const merged = hasComp ? list : [...list, "Comp Off"];
        const seen = new Set();
        const unique = merged.filter((t) => (seen.has(t) ? false : (seen.add(t), true)));
        setTypes(unique);
      } catch {
        setBanner({ type: "error", text: "Failed to load leave types. Please retry." });
        setTypes(["Earned Leave", "Casual Leave", "Sick Leave", "Unpaid Leave", "Comp Off"]);
      } finally {
        setLoading((s) => ({ ...s, types: false }));
      }
    })();
  }, [selfId]);

  // managers (exclude self)
  useEffect(() => {
    (async () => {
      setLoading((s) => ({ ...s, mgrs: true }));
      try {
        const res = await axios.get(`${API_URL}/leave/employees`, { withCredentials: true });
        const normalized = (res.data || []).map((m) => {
          const id = String(m.id || m.ID || m.Emp_id || m.emp_id || "");
          const name =
            m.name ||
            m.Display_name ||
            m.display_name ||
            [m.First_name, m.Last_name].filter(Boolean).join(" ") ||
            "(No Name)";
          return { id, name };
        });
        setManagers(normalized.filter((p) => p.id && p.id !== selfId));
      } catch (e) {
        setBanner({ type: "error", text: "Failed to load managers." });
        setManagers([]);
      } finally {
        setLoading((s) => ({ ...s, mgrs: false }));
      }
    })();
  }, [selfId]);

  // history (light preview)
  const fetchHistory = useCallback(async () => {
    if (!selfId) return;
    setLoading((s) => ({ ...s, history: true }));
    try {
      const res = await axios.get(`${API_URL}/leave/history/${selfId}`, { withCredentials: true });
      setHistory(res.data || []);
    } catch {
      setHistory([]);
    } finally {
      setLoading((s) => ({ ...s, history: false }));
    }
  }, [selfId]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // comp-off balance
  const loadCompBalance = useCallback(async () => {
    if (!selfId) return { credited: 0, used: 0, balance: 0 };
    setLoading((s) => ({ ...s, comp: true }));
    try {
      const r = await axios.get(`${API_URL}/leave/comp-off/balance/${selfId}`, { withCredentials: true });
      const data = r.data || { credited: 0, used: 0, balance: 0 };
      setCompBalance(data);
      return data;
    } catch {
      const zero = { credited: 0, used: 0, balance: 0 };
      setCompBalance(zero);
      return zero;
    } finally {
      setLoading((s) => ({ ...s, comp: false }));
    }
  }, [selfId]);

  // refresh comp-off when switching to Comp Off
  useEffect(() => {
    if (selfId && formData.leaveType && formData.leaveType.toLowerCase().replace(/\s|[_-]/g, "") === "compoff") {
      loadCompBalance();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.leaveType, selfId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBanner(null);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isCompOff = useMemo(
    () => formData.leaveType && formData.leaveType.toLowerCase().replace(/\s|[_-]/g, "") === "compoff",
    [formData.leaveType]
  );

  const calculateDays = () => {
    if (formData.fromDate && formData.toDate) {
      const start = new Date(formData.fromDate);
      const end = new Date(formData.toDate);
      if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
      const ms = end.setHours(0, 0, 0, 0) - start.setHours(0, 0, 0, 0);
      const inclusive = Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
      return formData.dayPortion === "half" ? 0.5 : inclusive;
    }
    return 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const { fromDate, toDate, leaveType, notifyManagerId, dayPortion } = formData;
    if (!leaveType || !fromDate || !toDate || !notifyManagerId) {
      setBanner({ type: "error", text: "Please fill all required fields." });
      return;
    }
    if (!selfId) {
      setBanner({ type: "error", text: "User not authenticated. Please log in again." });
      return;
    }
    if (String(notifyManagerId) === String(selfId)) {
      setBanner({ type: "error", text: "You cannot select yourself as the notify manager." });
      return;
    }
    // half-day must be a single date
    if (dayPortion === "half" && new Date(fromDate).toDateString() !== new Date(toDate).toDateString()) {
      setBanner({ type: "error", text: "Half-day leave must be a single date." });
      return;
    }

    // Comp Off: validate with latest numbers
    if (isCompOff) {
      const latest = await loadCompBalance();
      const days = calculateDays();
      if (Number(days) > Number(latest.balance || 0)) {
        setBanner({
          type: "error",
          text: `Insufficient Comp Off balance. Available: ${latest.balance} day(s), requested: ${days} day(s).`,
        });
        return;
      }
    }

    const payload = {
      fromDate,
      toDate,
      leaveType,
      note: formData.note,
      notifyManagerId,
      requestedById: selfId,
      dayPortion,
    };

    try {
      setSubmitting(true);

      if (typeof onSubmit === "function") {
        await onSubmit(payload);
      } else {
        await axios.post(`${API_URL}/leave`, payload, { withCredentials: true });
      }

      setBanner({ type: "success", text: "Leave requested successfully." });

      await fetchHistory();
      if (typeof onRefreshBalances === "function") {
        try {
          await onRefreshBalances();
        } catch {}
      }
      if (isCompOff) await loadCompBalance();

      setFormData({
        fromDate: "",
        toDate: "",
        leaveType: "",
        note: "",
        notifyManagerId: "",
        dayPortion: "full",
      });
      onClose?.();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to create leave request.";
      setBanner({ type: "error", text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-end z-50">
      <div className="bg-white h-full w-full max-w-md p-6 shadow-xl relative animate-slide-in">
        <div className="flex justify-between items-center pb-4 border-b">
          <h2 className="text-xl font-bold">Request Leave</h2>
          <button onClick={onClose} className="text-3xl text-gray-500 hover:text-gray-800" aria-label="Close">
            &times;
          </button>
        </div>

        {banner && (
          <div
            className={`mt-4 p-3 rounded ${
              banner.type === "success"
                ? "bg-green-100 text-green-800"
                : banner.type === "info"
                ? "bg-blue-100 text-blue-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {banner.text}
          </div>
        )}

        <form id="leaveForm" onSubmit={handleSubmit} className="mt-6 space-y-6 pb-20">
          <div className="flex items-center justify-between gap-2">
            <div className="w-full">
              <label className="text-sm font-medium text-gray-600">From</label>
              <input
                type="date"
                name="fromDate"
                value={formData.fromDate}
                onChange={handleChange}
                required
                className="w-full p-2 border rounded-md mt-1"
              />
            </div>
            <div className="p-2 mt-6 bg-gray-100 rounded-md text-sm whitespace-nowrap">
              {calculateDays()} day{calculateDays() === 1 ? "" : "s"}
            </div>
            <div className="w-full">
              <label className="text-sm font-medium text-gray-600">To</label>
              <input
                type="date"
                name="toDate"
                value={formData.toDate}
                onChange={handleChange}
                required
                className="w-full p-2 border rounded-md mt-1"
              />
            </div>
          </div>

          {/* Full/Half day selector */}
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-600">Duration</label>
            <label className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="dayPortion"
                value="full"
                checked={formData.dayPortion === "full"}
                onChange={handleChange}
              />
              <span>Full day</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="dayPortion"
                value="half"
                checked={formData.dayPortion === "half"}
                onChange={handleChange}
              />
              <span>Half day</span>
            </label>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600">Leave Type</label>
            <select
              name="leaveType"
              value={formData.leaveType}
              onChange={handleChange}
              required
              className="w-full p-2 border rounded-md mt-1"
              disabled={loading.types}
            >
              <option value="">{loading.types ? "Loading..." : "Select..."}</option>
              {types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {isCompOff && (
            <div className="text-xs p-2 rounded bg-purple-50 border border-purple-100 -mt-2">
              Comp Off balance: <b>{compBalance?.balance ?? 0}</b> day(s) — credited {compBalance?.credited ?? 0}, taken{" "}
              {compBalance?.used ?? 0}.
              {loading.comp ? <span className="ml-2">Refreshing…</span> : null}
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-gray-600">Reason / Note</label>
            <textarea
              name="note"
              value={formData.note}
              onChange={handleChange}
              placeholder="Type here"
              rows="4"
              className="w-full p-2 border rounded-md mt-1"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600">Notify Manager</label>
            <select
              name="notifyManagerId"
              value={formData.notifyManagerId}
              onChange={handleChange}
              required
              className="w-full p-2 border rounded-md mt-1"
              disabled={loading.mgrs}
            >
              <option value="">{loading.mgrs ? "Loading…" : "Select a manager…"}</option>
              {managers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </form>

        {history.length > 0 && (
          <div className="mt-6">
            <h3 className="text-md font-semibold mb-2">Your Recent Requests</h3>
            <ul className="space-y-2 max-h-40 overflow-y-auto border p-2 rounded-md">
              {history.slice(0, 6).map((item) => (
                <li key={item.id} className="text-sm border-b last:border-none pb-1">
                  {item.fromDate} → {item.toDate} ({item.leaveType}) – {item.note} [{item.status}]
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="absolute bottom-0 left-0 w-full p-6 bg-white border-t flex justify-end gap-4">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-6 bg-gray-200 rounded-lg font-semibold hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="leaveForm"
            disabled={submitting}
            className={`py-2 px-6 text-white font-semibold rounded-lg ${
              submitting ? "bg-green-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {submitting ? "Submitting…" : "Request"}
          </button>
        </div>
      </div>

      <style>{`
        .animate-slide-in { animation: slideIn 0.3s ease-out forwards; }
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
    </div>
  );
}
