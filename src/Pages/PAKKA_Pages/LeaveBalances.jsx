// // // /* UPDATED */

// // // // LeaveBalances.jsx
// // // import React, {
// // //   useEffect,
// // //   useState,
// // //   useImperativeHandle,
// // //   forwardRef,
// // // } from "react";
// // // import axios from "axios";
// // // import { useAuth } from "../../context/AuthContext";
// // // import { resolveEmpIdFromAuthOrStorage } from "../../utils/getEmpId";
// // // import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

// // // const API_URL = "http://localhost:5550/api/leave";

// // // const COLORS = {
// // //   "Earned Leave": "#4CAF50",
// // //   "Casual Leave": "#2196F3",
// // //   "Sick Leave": "#FF9800",
// // //   "Unpaid Leave": "#9E9E9E",
// // //   "Comp Off": "#7C3AED", // ✅ new
// // // };

// // // const TAKEN_COLOR = "#E0E0E0";
// // // const NEGATIVE_COLOR = "#f44336";

// // // const LeaveBalances = forwardRef(({ overrideEmpId }, props, ref) => {
// // //   const { user } = useAuth();
// // //   const [balances, setBalances] = useState(null);
// // //   const [loading, setLoading] = useState(true);
// // //   const [empId, setEmpId] = useState(null);
// // //   const [error, setError] = useState(null);

// // //   const parseMaybeNumber = (v) => {
// // //     if (v === "∞") return null;
// // //     if (v == null) return 0;
// // //     const n = Number(v);
// // //     return Number.isNaN(n) ? 0 : n;
// // //   };

// // //   const fetchBalances = async (id) => {
// // //     setLoading(true);
// // //     setError(null);
// // //     console.log(`💰 Fetching leave balances for employee: ${id}`); // Debug log
// // //     try {
// // //       const res = await axios.get(`${API_URL}/balances/${id}`);
// // //       console.log(`✅ Leave balances received for ${id}:`, res.data); // Debug log
// // //       setBalances(res.data || {});
// // //     } catch (err) {
// // //       console.error("❌ Error fetching leave balances:", err);
// // //       setBalances({});
// // //       setError(err?.response?.data?.error || "Failed to load balances.");
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };

// // //   useImperativeHandle(ref, () => ({
// // //     refreshBalances: () => empId && fetchBalances(empId),
// // //     applyBalancesSnapshot: (snapshot) => {
// // //       if (snapshot && typeof snapshot === "object") {
// // //         setBalances(snapshot);
// // //       }
// // //     },
// // //   }));

// // //   // ✅ FIX: Update useEffect to watch overrideEmpId changes
// // //   useEffect(() => {
// // //     const id = overrideEmpId || resolveEmpIdFromAuthOrStorage(user);
// // //     console.log(`🔄 LeaveBalances useEffect triggered with empId: ${id}`); // Debug log
// // //     setEmpId(id);
// // //     if (!id) {
// // //       setLoading(false);
// // //       setError("No employee id found (login/session).");
// // //       return;
// // //     }
// // //     fetchBalances(id);
// // //   }, [user, overrideEmpId]); // ✅ Watch both user AND overrideEmpId

// // //   if (loading) return <div>Loading...</div>;
// // //   if (!balances || Object.keys(balances).length === 0) {
// // //     return (
// // //       <div className="text-sm text-gray-500">
// // //         {error || "No leave balances found."}
// // //       </div>
// // //     );
// // //   }

// // //   const buildData = (type) => {
// // //     const info = balances[type] || {};
// // //     const taken = parseMaybeNumber(info.taken);
// // //     const balanceNum =
// // //       info.balance === "∞" ? null : parseMaybeNumber(info.balance);

// // //     if (balanceNum === null) {
// // //       return [
// // //         { name: "Taken", value: taken > 0 ? taken : 1 },
// // //         { name: "Remaining", value: 1 },
// // //       ];
// // //     }
// // //     if (balanceNum < 0) {
// // //       return [
// // //         { name: "Taken", value: taken },
// // //         { name: "Overused", value: Math.abs(balanceNum) },
// // //       ];
// // //     }
// // //     return [
// // //       { name: "Taken", value: taken },
// // //       { name: "Remaining", value: balanceNum },
// // //     ];
// // //   };

// // //   const buildColors = (type) => {
// // //     const info = balances[type] || {};
// // //     const balanceRaw = info.balance;
// // //     const balanceNum = balanceRaw === "∞" ? null : parseMaybeNumber(balanceRaw);
// // //     if (balanceNum !== null && balanceNum < 0)
// // //       return [TAKEN_COLOR, NEGATIVE_COLOR];
// // //     return [TAKEN_COLOR, COLORS[type] || "#8884d8"];
// // //   };

// // //   return (
// // //     <div>
// // //       <h2 className="text-xl font-semibold text-gray-800 mb-4">
// // //         Leave Balances
// // //       </h2>
// // //       <div className="bg-white p-6 rounded-lg shadow-sm">
// // //         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
// // //           {Object.keys(balances).map((type) => {
// // //             const info = balances[type] || {};
// // //             const used = parseMaybeNumber(info.taken);
// // //             const balanceNum =
// // //               info.balance === "∞" ? null : parseMaybeNumber(info.balance);

// // //             let totalForPercent;
// // //             if (balanceNum === null) totalForPercent = 0;
// // //             else if (balanceNum < 0)
// // //               totalForPercent = used + Math.abs(balanceNum);
// // //             else totalForPercent = used + balanceNum;

// // //             const percent =
// // //               totalForPercent > 0 ? (used / totalForPercent) * 100 : 0;
// // //             const displayedTotal = balanceNum === null ? "∞" : totalForPercent;
// // //             const data = buildData(type);
// // //             const colors = buildColors(type);

// // //             return (
// // //               <div
// // //                 key={type}
// // //                 className="flex flex-col items-center bg-gray-50 rounded-xl p-4 shadow-sm w-full"
// // //               >
// // //                 <h3 className="font-semibold text-gray-700 mb-2">{type}</h3>

// // //                 <div style={{ width: 180, height: 180, position: "relative" }}>
// // //                   <ResponsiveContainer width="100%" height="100%">
// // //                     <PieChart>
// // //                       <Pie
// // //                         data={data}
// // //                         dataKey="value"
// // //                         nameKey="name"
// // //                         cx="50%"
// // //                         cy="50%"
// // //                         innerRadius={60}
// // //                         outerRadius={75}
// // //                         startAngle={90}
// // //                         endAngle={-270}
// // //                       >
// // //                         {data.map((entry, index) => (
// // //                           <Cell
// // //                             key={`cell-${type}-${index}`}
// // //                             fill={colors[index]}
// // //                             stroke="none"
// // //                           />
// // //                         ))}
// // //                       </Pie>
// // //                       <Tooltip
// // //                         formatter={(value, name) => [`${value}`, `${name}`]}
// // //                       />
// // //                     </PieChart>
// // //                   </ResponsiveContainer>

// // //                   <div
// // //                     style={{
// // //                       position: "absolute",
// // //                       top: "50%",
// // //                       left: "50%",
// // //                       transform: "translate(-50%, -50%)",
// // //                       textAlign: "center",
// // //                       pointerEvents: "none",
// // //                     }}
// // //                   >
// // //                     <p
// // //                       className="text-3xl font-bold"
// // //                       style={{
// // //                         color:
// // //                           balanceNum !== null && balanceNum < 0
// // //                             ? NEGATIVE_COLOR
// // //                             : COLORS[type],
// // //                       }}
// // //                     >
// // //                       {info.balance}
// // //                     </p>
// // //                     <p className="text-sm text-gray-500">Balance</p>
// // //                   </div>
// // //                 </div>

// // //                 <div className="w-full bg-gray-200 rounded-xl h-6 mt-4 mb-2">
// // //                   <div
// // //                     className="h-6 rounded-xl text-white text-sm flex items-center px-2"
// // //                     style={{
// // //                       width: `${percent}%`,
// // //                       backgroundColor:
// // //                         balanceNum !== null && balanceNum < 0
// // //                           ? NEGATIVE_COLOR
// // //                           : COLORS[type] || "#4CAF50",
// // //                       transition: "width 0.5s ease-in-out",
// // //                     }}
// // //                   >
// // //                     {used}/{displayedTotal}
// // //                   </div>
// // //                 </div>

// // //                 <div className="text-center mt-1 w-full">
// // //                   {/* Annual Quota text kept; Comp Off shows the credited total in Allowed */}
// // //                   <p className="text-sm text-gray-500">Annual Quota: 12 days</p>
// // //                   <p className="text-sm text-gray-500">
// // //                     Allowed: {info.allowed} days
// // //                   </p>
// // //                   <p className="text-sm text-gray-500">Taken: {used} days</p>
// // //                   {balanceNum !== null && balanceNum < 0 ? (
// // //                     <p className="text-red-500 text-sm font-semibold">
// // //                       Exceeded by {Math.abs(balanceNum)} days
// // //                     </p>
// // //                   ) : (
// // //                     <p className="text-sm text-gray-500">
// // //                       Balance: {balanceNum === null ? "∞" : balanceNum} days
// // //                     </p>
// // //                   )}
// // //                 </div>
// // //               </div>
// // //             );
// // //           })}
// // //         </div>

// // //         {error && <div className="mt-4 text-xs text-red-600">{error}</div>}
// // //       </div>
// // //     </div>
// // //   );
// // // });

// // // export default LeaveBalances;






// // // src/components/leave/LeaveBalances.jsx
// // import React, { useEffect, useState, useImperativeHandle, forwardRef } from "react";
// // import axios from "axios";
// // import { useAuth } from "../../context/AuthContext";
// // import { resolveEmpIdFromAuthOrStorage } from "../../utils/getEmpId";
// // import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

// // const API_URL = "http://localhost:5550/api/leave";

// // // Fixed palette for unknown/extra types (stable via hash)
// // const PALETTE = [
// //   "#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#14B8A6",
// //   "#EF4444", "#6366F1", "#EC4899", "#06B6D4", "#84CC16",
// //   "#F97316", "#A855F7", "#F43F5E", "#22C55E", "#0EA5E9",
// // ];

// // // Canonical colors (stable branding)
// // const COLOR_CANON = {
// //   paid_leave:   "#16A34A",
// //   casual_leave: "#0EA5E9",
// //   sick_leave:   "#F59E0B",
// //   unpaid_leave: "#6B7280",
// //   comp_off:     "#7C3AED",
// // };

// // const TAKEN_COLOR = "#E0E0E0";
// // const NEGATIVE_COLOR = "#F44336";

// // // ---- color resolver (normalizes + dedupes synonyms)
// // function slug(s = "") {
// //   return String(s).toLowerCase().replace(/[\s\-]+/g, "_").replace(/[^a-z0-9_]/g, "").trim();
// // }
// // function canonical(norm) {
// //   if (!norm) return null;
// //   if (norm === "paid" || norm === "earned" || norm === "earned_leave" || norm === "paidleave") return "paid_leave";
// //   if (norm === "unpaid" || norm === "unpaidleave") return "unpaid_leave";
// //   if (norm === "sick" || norm === "sickleave") return "sick_leave";
// //   if (norm === "casual" || norm === "casualleave") return "casual_leave";
// //   if (norm.startsWith("comp_off")) return "comp_off";
// //   if (norm.startsWith("compoff")) return "comp_off";
// //   return null;
// // }
// // function hashColorKey(k) {
// //   let h = 0;
// //   for (let i = 0; i < k.length; i++) { h = (h << 5) - h + k.charCodeAt(i); h |= 0; }
// //   const idx = Math.abs(h) % PALETTE.length;
// //   return PALETTE[idx];
// // }
// // function colorForType(label) {
// //   const norm = slug(label);
// //   const canon = canonical(norm) || norm;
// //   return COLOR_CANON[canon] || hashColorKey(canon);
// // }

// // const LeaveBalances = forwardRef((props, ref) => {
// //   const { user } = useAuth();
// //   const [balances, setBalances] = useState(null);
// //   const [loading, setLoading] = useState(true);
// //   const [empId, setEmpId] = useState(null);
// //   const [error, setError] = useState(null);

// //   const n = (v) => (v == null || v === "∞" ? null : Number(v) || 0);

// //   const fetchBalances = async (id) => {
// //     setLoading(true);
// //     setError(null);
// //     try {
// //       const res = await axios.get(`${API_URL}/balances/${id}`);
// //       setBalances(res.data || {});
// //     } catch (err) {
// //       setBalances({});
// //       setError(err?.response?.data?.error || "Failed to load balances.");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   useImperativeHandle(ref, () => ({
// //     refreshBalances: () => empId && fetchBalances(empId),
// //     applyBalancesSnapshot: (snapshot) => {
// //       if (snapshot && typeof snapshot === "object") {
// //         setBalances((prev) => {
// //           const base = { ...(prev || {}) };
// //           Object.keys(snapshot).forEach((k) => (base[k] = snapshot[k]));
// //           return base;
// //         });
// //       }
// //     },
// //   }));

// //   useEffect(() => {
// //     const id = resolveEmpIdFromAuthOrStorage(user);
// //     setEmpId(id);
// //     if (!id) {
// //       setLoading(false);
// //       setError("No employee id found (login/session).");
// //       return;
// //     }
// //     fetchBalances(id);
// //   }, [user]);

// //   if (loading) return <div>Loading...</div>;
// //   if (!balances || Object.keys(balances).length === 0) {
// //     return <div className="text-sm text-gray-500">{error || "No leave balances found."}</div>;
// //   }

// //   const buildData = (type) => {
// //     const info = balances[type] || {};
// //     const allowedNum = n(info.allowed);
// //     const taken = n(info.taken) ?? 0;
// //     if (allowedNum === null) {
// //       const pad = taken > 0 ? taken : 1;
// //       return [
// //         { name: "Taken", value: taken > 0 ? taken : 0 },
// //         { name: "Remaining", value: pad },
// //       ];
// //     }
// //     const remaining = allowedNum - taken;
// //     return remaining >= 0
// //       ? [{ name: "Taken", value: taken }, { name: "Remaining", value: remaining }]
// //       : [{ name: "Taken", value: taken }, { name: "Overused", value: Math.abs(remaining) }];
// //   };

// //   const buildColors = (type) => {
// //     const info = balances[type] || {};
// //     const allowedNum = n(info.allowed);
// //     const taken = n(info.taken) ?? 0;
// //     const base = colorForType(type);
// //     if (allowedNum === null) return [TAKEN_COLOR, base];
// //     const remaining = allowedNum - taken;
// //     return remaining >= 0 ? [TAKEN_COLOR, base] : [TAKEN_COLOR, NEGATIVE_COLOR];
// //   };

// //   const barPercent = (allowedNum, taken) => {
// //     if (allowedNum === null) return 0;
// //     const usedClamp = Math.min(taken, allowedNum);
// //     return allowedNum > 0 ? (usedClamp / allowedNum) * 100 : 0;
// //   };

// //   const centerValue = (info) => {
// //     const allowedNum = n(info.allowed);
// //     const taken = n(info.taken) ?? 0;
// //     if (allowedNum === null) return "∞";
// //     return allowedNum - taken;
// //   };

// //   return (
// //     <div>
// //       <h2 className="text-xl font-semibold text-gray-800 mb-4">Leave Balances</h2>
// //       <div className="bg-white p-6 rounded-lg shadow-sm">
// //         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
// //           {Object.keys(balances).map((type) => {
// //             const info = balances[type] || {};
// //             const allowedNum = n(info.allowed);
// //             const taken = n(info.taken) ?? 0;
// //             const remaining = allowedNum === null ? null : allowedNum - taken;

// //             const data = buildData(type);
// //             const colors = buildColors(type);
// //             const percent = barPercent(allowedNum, taken);
// //             const displayedTotal = allowedNum === null ? "∞" : allowedNum;
// //             const baseColor = colorForType(type);

// //             return (
// //               <div key={type} className="flex flex-col items-center bg-gray-50 rounded-xl p-4 shadow-sm w-full">
// //                 <h3 className="font-semibold text-gray-700 mb-2">{type}</h3>

// //                 <div style={{ width: 180, height: 180, position: "relative" }}>
// //                   <ResponsiveContainer width="100%" height="100%">
// //                     <PieChart>
// //                       <Pie
// //                         data={data}
// //                         dataKey="value"
// //                         nameKey="name"
// //                         cx="50%"
// //                         cy="50%"
// //                         innerRadius={60}
// //                         outerRadius={75}
// //                         startAngle={90}
// //                         endAngle={-270}
// //                       >
// //                         {data.map((entry, index) => (
// //                           <Cell key={`cell-${type}-${index}`} fill={colors[index]} stroke="none" />
// //                         ))}
// //                       </Pie>
// //                       <Tooltip formatter={(value, name) => [`${value}`, `${name}`]} />
// //                     </PieChart>
// //                   </ResponsiveContainer>

// //                   <div
// //                     style={{
// //                       position: "absolute",
// //                       top: "50%",
// //                       left: "50%",
// //                       transform: "translate(-50%, -50%)",
// //                       textAlign: "center",
// //                       pointerEvents: "none",
// //                     }}
// //                   >
// //                     <p
// //                       className="text-3xl font-bold"
// //                       style={{ color: remaining !== null && remaining < 0 ? NEGATIVE_COLOR : baseColor }}
// //                     >
// //                       {centerValue(info)}
// //                     </p>
// //                     <p className="text-sm text-gray-500">Balance</p>
// //                   </div>
// //                 </div>

// //                 <div className="w-full bg-gray-200 rounded-xl h-6 mt-4 mb-2">
// //                   <div
// //                     className="h-6 rounded-xl text-white text-sm flex items-center px-2"
// //                     style={{
// //                       width: `${percent}%`,
// //                       backgroundColor: remaining !== null && remaining < 0 ? NEGATIVE_COLOR : baseColor,
// //                       transition: "width 0.5s ease-in-out",
// //                     }}
// //                   >
// //                     {taken}/{displayedTotal}
// //                   </div>
// //                 </div>

// //                 <div className="text-center mt-1 w-full">
// //                   <p className="text-sm text-gray-500">Annual Quota: 12 days</p>
// //                   <p className="text-sm text-gray-500">Allowed: {info.allowed} days</p>
// //                   <p className="text-sm text-gray-500">Taken: {taken} days</p>
// //                   {remaining !== null && remaining < 0 ? (
// //                     <p className="text-red-500 text-sm font-semibold">Exceeded by {Math.abs(remaining)} days</p>
// //                   ) : (
// //                     <p className="text-sm text-gray-500">Balance: {allowedNum === null ? "∞" : remaining} days</p>
// //                   )}
// //                 </div>
// //               </div>
// //             );
// //           })}
// //         </div>

// //         {error && <div className="mt-4 text-xs text-red-600">{error}</div>}
// //       </div>
// //     </div>
// //   );
// // });

// // export default LeaveBalances;






// // src/components/leave/LeaveBalances.jsx
// import React, {
//   useEffect,
//   useState,
//   useImperativeHandle,
//   forwardRef,
// } from "react";
// import axios from "axios";
// import { useAuth } from "../../context/AuthContext";
// import { resolveEmpIdFromAuthOrStorage } from "../../utils/getEmpId";
// import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

// const API_URL = "http://localhost:5550/api/leave";

// // --- Shared color constants (kept as-is)
// const PALETTE = [
//   "#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#14B8A6",
//   "#EF4444", "#6366F1", "#EC4899", "#06B6D4", "#84CC16",
//   "#F97316", "#A855F7", "#F43F5E", "#22C55E", "#0EA5E9",
// ];
// const COLOR_CANON = {
//   paid_leave:   "#16A34A",
//   casual_leave: "#0EA5E9",
//   sick_leave:   "#F59E0B",
//   unpaid_leave: "#6B7280",
//   comp_off:     "#7C3AED",
// };
// const TAKEN_COLOR = "#E0E0E0";
// const NEGATIVE_COLOR = "#F44336";

// // --- helpers from Code-1 (unchanged)
// function slug(s = "") {
//   return String(s)
//     .toLowerCase()
//     .replace(/[\s\-]+/g, "_")
//     .replace(/[^a-z0-9_]/g, "")
//     .trim();
// }
// function canonical(norm) {
//   if (!norm) return null;
//   if (norm === "paid" || norm === "earned" || norm === "earned_leave" || norm === "paidleave") return "paid_leave";
//   if (norm === "unpaid" || norm === "unpaidleave") return "unpaid_leave";
//   if (norm === "sick" || norm === "sickleave") return "sick_leave";
//   if (norm === "casual" || norm === "casualleave") return "casual_leave";
//   if (norm.startsWith("comp_off")) return "comp_off";
//   if (norm.startsWith("compoff")) return "comp_off";
//   return null;
// }
// function hashColorKey(k) {
//   let h = 0;
//   for (let i = 0; i < k.length; i++) { h = (h << 5) - h + k.charCodeAt(i); h |= 0; }
//   const idx = Math.abs(h) % PALETTE.length;
//   return PALETTE[idx];
// }
// function colorForType(label) {
//   const norm = slug(label);
//   const canon = canonical(norm) || norm;
//   return COLOR_CANON[canon] || hashColorKey(canon);
// }

// // =======================
// // Default export: Code-1
// // =======================
// const LeaveBalances = forwardRef((props, ref) => {
//   const { overrideEmpId } = props || {};
//   const { user } = useAuth();
//   const [balances, setBalances] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [empId, setEmpId] = useState(null);
//   const [error, setError] = useState(null);

//   // Code-1 helper
//   const n = (v) => (v == null || v === "∞" ? null : Number(v) || 0);

//   const fetchBalances = async (id) => {
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await axios.get(`${API_URL}/balances/${id}`);
//       setBalances(res.data || {});
//     } catch (err) {
//       setBalances({});
//       setError(err?.response?.data?.error || "Failed to load balances.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useImperativeHandle(ref, () => ({
//     refreshBalances: () => empId && fetchBalances(empId),
//     applyBalancesSnapshot: (snapshot) => {
//       if (snapshot && typeof snapshot === "object") {
//         setBalances((prev) => {
//           const base = { ...(prev || {}) };
//           Object.keys(snapshot).forEach((k) => (base[k] = snapshot[k]));
//           return base;
//         });
//       }
//     },
//   }));

//   useEffect(() => {
//     const id = overrideEmpId || resolveEmpIdFromAuthOrStorage(user);
//     setEmpId(id);
//     if (!id) {
//       setLoading(false);
//       setError("No employee id found (login/session).");
//       return;
//     }
//     fetchBalances(id);
//   }, [user, overrideEmpId]);

//   if (loading) return <div>Loading...</div>;
//   if (!balances || Object.keys(balances).length === 0) {
//     return <div className="text-sm text-gray-500">{error || "No leave balances found."}</div>;
//   }

//   // Code-1 data builders (allowed/taken → remaining)
//   const buildData = (type) => {
//     const info = balances[type] || {};
//     const allowedNum = n(info.allowed);
//     const taken = n(info.taken) ?? 0;
//     if (allowedNum === null) {
//       const pad = taken > 0 ? taken : 1;
//       return [
//         { name: "Taken", value: taken > 0 ? taken : 0 },
//         { name: "Remaining", value: pad },
//       ];
//     }
//     const remaining = allowedNum - taken;
//     return remaining >= 0
//       ? [{ name: "Taken", value: taken }, { name: "Remaining", value: remaining }]
//       : [{ name: "Taken", value: taken }, { name: "Overused", value: Math.abs(remaining) }];
//   };

//   const buildColors = (type) => {
//     const info = balances[type] || {};
//     const allowedNum = n(info.allowed);
//     const taken = n(info.taken) ?? 0;
//     const base = colorForType(type);
//     if (allowedNum === null) return [TAKEN_COLOR, base];
//     const remaining = allowedNum - taken;
//     return remaining >= 0 ? [TAKEN_COLOR, base] : [TAKEN_COLOR, NEGATIVE_COLOR];
//   };

//   const barPercent = (allowedNum, taken) => {
//     if (allowedNum === null) return 0;
//     const usedClamp = Math.min(taken, allowedNum);
//     return allowedNum > 0 ? (usedClamp / allowedNum) * 100 : 0;
//   };

//   const centerValue = (info) => {
//     const allowedNum = n(info.allowed);
//     const taken = n(info.taken) ?? 0;
//     if (allowedNum === null) return "∞";
//     return allowedNum - taken;
//   };

//   return (
//     <div>
//       <h2 className="text-xl font-semibold text-gray-800 mb-4">Leave Balances</h2>
//       <div className="bg-white p-6 rounded-lg shadow-sm">
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
//           {Object.keys(balances).map((type) => {
//             const info = balances[type] || {};
//             const allowedNum = n(info.allowed);
//             const taken = n(info.taken) ?? 0;
//             const remaining = allowedNum === null ? null : allowedNum - taken;

//             const data = buildData(type);
//             const colors = buildColors(type);
//             const percent = barPercent(allowedNum, taken);
//             const displayedTotal = allowedNum === null ? "∞" : allowedNum;
//             const baseColor = colorForType(type);

//             return (
//               <div key={type} className="flex flex-col items-center bg-gray-50 rounded-xl p-4 shadow-sm w-full">
//                 <h3 className="font-semibold text-gray-700 mb-2">{type}</h3>

//                 <div style={{ width: 180, height: 180, position: "relative" }}>
//                   <ResponsiveContainer width="100%" height="100%">
//                     <PieChart>
//                       <Pie
//                         data={data}
//                         dataKey="value"
//                         nameKey="name"
//                         cx="50%"
//                         cy="50%"
//                         innerRadius={60}
//                         outerRadius={75}
//                         startAngle={90}
//                         endAngle={-270}
//                       >
//                         {data.map((entry, index) => (
//                           <Cell key={`cell-${type}-${index}`} fill={colors[index]} stroke="none" />
//                         ))}
//                       </Pie>
//                       <Tooltip formatter={(value, name) => [`${value}`, `${name}`]} />
//                     </PieChart>
//                   </ResponsiveContainer>

//                   <div
//                     style={{
//                       position: "absolute",
//                       top: "50%",
//                       left: "50%",
//                       transform: "translate(-50%, -50%)",
//                       textAlign: "center",
//                       pointerEvents: "none",
//                     }}
//                   >
//                     <p
//                       className="text-3xl font-bold"
//                       style={{ color: remaining !== null && remaining < 0 ? NEGATIVE_COLOR : baseColor }}
//                     >
//                       {centerValue(info)}
//                     </p>
//                     <p className="text-sm text-gray-500">Balance</p>
//                   </div>
//                 </div>

//                 <div className="w-full bg-gray-200 rounded-xl h-6 mt-4 mb-2">
//                   <div
//                     className="h-6 rounded-xl text-white text-sm flex items-center px-2"
//                     style={{
//                       width: `${percent}%`,
//                       backgroundColor: remaining !== null && remaining < 0 ? NEGATIVE_COLOR : baseColor,
//                       transition: "width 0.5s ease-in-out",
//                     }}
//                   >
//                     {taken}/{displayedTotal}
//                   </div>
//                 </div>

//                 <div className="text-center mt-1 w-full">
//                   <p className="text-sm text-gray-500">Annual Quota: 12 days</p>
//                   <p className="text-sm text-gray-500">Allowed: {info.allowed} days</p>
//                   <p className="text-sm text-gray-500">Taken: {taken} days</p>
//                   {remaining !== null && remaining < 0 ? (
//                     <p className="text-red-500 text-sm font-semibold">Exceeded by {Math.abs(remaining)} days</p>
//                   ) : (
//                     <p className="text-sm text-gray-500">Balance: {allowedNum === null ? "∞" : remaining} days</p>
//                   )}
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         {error && <div className="mt-4 text-xs text-red-600">{error}</div>}
//       </div>
//     </div>
//   );
// });

// export default LeaveBalances;

// // =======================
// // Named export: Code-2
// // =======================
// export const LeaveBalancesV2 = forwardRef((props, ref) => {
//   const { overrideEmpId } = props || {};
//   const { user } = useAuth();
//   const [balances, setBalances] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [empId, setEmpId] = useState(null);
//   const [error, setError] = useState(null);

//   // Code-2 constants (kept)
//   const COLORS = {
//     "Earned Leave": "#4CAF50",
//     "Casual Leave": "#2196F3",
//     "Sick Leave": "#FF9800",
//     "Unpaid Leave": "#9E9E9E",
//     "Comp Off": "#7C3AED", // ✅ new
//   };

//   // Code-2 helper
//   const parseMaybeNumber = (v) => {
//     if (v === "∞") return null;
//     if (v == null) return 0;
//     const n = Number(v);
//     return Number.isNaN(n) ? 0 : n;
//   };

//   const fetchBalances = async (id) => {
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await axios.get(`${API_URL}/balances/${id}`);
//       setBalances(res.data || {});
//     } catch (err) {
//       setBalances({});
//       setError(err?.response?.data?.error || "Failed to load balances.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useImperativeHandle(ref, () => ({
//     refreshBalances: () => empId && fetchBalances(empId),
//     applyBalancesSnapshot: (snapshot) => {
//       if (snapshot && typeof snapshot === "object") {
//         setBalances(snapshot);
//       }
//     },
//   }));

//   // Watch both user and overrideEmpId (as per Code-2)
//   useEffect(() => {
//     const id = overrideEmpId || resolveEmpIdFromAuthOrStorage(user);
//     setEmpId(id);
//     if (!id) {
//       setLoading(false);
//       setError("No employee id found (login/session).");
//       return;
//     }
//     fetchBalances(id);
//   }, [user, overrideEmpId]);

//   if (loading) return <div>Loading...</div>;
//   if (!balances || Object.keys(balances).length === 0) {
//     return (
//       <div className="text-sm text-gray-500">
//         {error || "No leave balances found."}
//       </div>
//     );
//   }

//   // Code-2 data builders (balance/taken model)
//   const buildData = (type) => {
//     const info = balances[type] || {};
//     const taken = parseMaybeNumber(info.taken);
//     const balanceNum = info.balance === "∞" ? null : parseMaybeNumber(info.balance);

//     if (balanceNum === null) {
//       return [
//         { name: "Taken", value: taken > 0 ? taken : 1 },
//         { name: "Remaining", value: 1 },
//       ];
//     }
//     if (balanceNum < 0) {
//       return [
//         { name: "Taken", value: taken },
//         { name: "Overused", value: Math.abs(balanceNum) },
//       ];
//     }
//     return [
//       { name: "Taken", value: taken },
//       { name: "Remaining", value: balanceNum },
//     ];
//   };

//   const buildColors = (type) => {
//     const info = balances[type] || {};
//     const balanceRaw = info.balance;
//     const balanceNum = balanceRaw === "∞" ? null : parseMaybeNumber(balanceRaw);
//     if (balanceNum !== null && balanceNum < 0) return [TAKEN_COLOR, NEGATIVE_COLOR];
//     return [TAKEN_COLOR, COLORS[type] || "#8884d8"];
//   };

//   return (
//     <div>
//       <h2 className="text-xl font-semibold text-gray-800 mb-4">Leave Balances</h2>
//       <div className="bg-white p-6 rounded-lg shadow-sm">
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
//           {Object.keys(balances).map((type) => {
//             const info = balances[type] || {};
//             const used = parseMaybeNumber(info.taken);
//             const balanceNum = info.balance === "∞" ? null : parseMaybeNumber(info.balance);

//             let totalForPercent;
//             if (balanceNum === null) totalForPercent = 0;
//             else if (balanceNum < 0) totalForPercent = used + Math.abs(balanceNum);
//             else totalForPercent = used + balanceNum;

//             const percent = totalForPercent > 0 ? (used / totalForPercent) * 100 : 0;
//             const displayedTotal = balanceNum === null ? "∞" : totalForPercent;
//             const data = buildData(type);
//             const colors = buildColors(type);

//             return (
//               <div
//                 key={type}
//                 className="flex flex-col items-center bg-gray-50 rounded-xl p-4 shadow-sm w-full"
//               >
//                 <h3 className="font-semibold text-gray-700 mb-2">{type}</h3>

//                 <div style={{ width: 180, height: 180, position: "relative" }}>
//                   <ResponsiveContainer width="100%" height="100%">
//                     <PieChart>
//                       <Pie
//                         data={data}
//                         dataKey="value"
//                         nameKey="name"
//                         cx="50%"
//                         cy="50%"
//                         innerRadius={60}
//                         outerRadius={75}
//                         startAngle={90}
//                         endAngle={-270}
//                       >
//                         {data.map((entry, index) => (
//                           <Cell
//                             key={`cell-${type}-${index}`}
//                             fill={colors[index]}
//                             stroke="none"
//                           />
//                         ))}
//                       </Pie>
//                       <Tooltip formatter={(value, name) => [`${value}`, `${name}`]} />
//                     </PieChart>
//                   </ResponsiveContainer>

//                   <div
//                     style={{
//                       position: "absolute",
//                       top: "50%",
//                       left: "50%",
//                       transform: "translate(-50%, -50%)",
//                       textAlign: "center",
//                       pointerEvents: "none",
//                     }}
//                   >
//                     <p
//                       className="text-3xl font-bold"
//                       style={{
//                         color:
//                           balanceNum !== null && balanceNum < 0
//                             ? NEGATIVE_COLOR
//                             : COLORS[type],
//                       }}
//                     >
//                       {info.balance}
//                     </p>
//                     <p className="text-sm text-gray-500">Balance</p>
//                   </div>
//                 </div>

//                 <div className="w-full bg-gray-200 rounded-xl h-6 mt-4 mb-2">
//                   <div
//                     className="h-6 rounded-xl text-white text-sm flex items-center px-2"
//                     style={{
//                       width: `${percent}%`,
//                       backgroundColor:
//                         balanceNum !== null && balanceNum < 0
//                           ? NEGATIVE_COLOR
//                           : COLORS[type] || "#4CAF50",
//                       transition: "width 0.5s ease-in-out",
//                     }}
//                   >
//                     {used}/{displayedTotal}
//                   </div>
//                 </div>

//                 <div className="text-center mt-1 w-full">
//                   <p className="text-sm text-gray-500">Annual Quota: 12 days</p>
//                   <p className="text-sm text-gray-500">Allowed: {info.allowed} days</p>
//                   <p className="text-sm text-gray-500">Taken: {used} days</p>
//                   {balanceNum !== null && balanceNum < 0 ? (
//                     <p className="text-red-500 text-sm font-semibold">
//                       Exceeded by {Math.abs(balanceNum)} days
//                     </p>
//                   ) : (
//                     <p className="text-sm text-gray-500">
//                       Balance: {balanceNum === null ? "∞" : balanceNum} days
//                     </p>
//                   )}
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         {error && <div className="mt-4 text-xs text-red-600">{error}</div>}
//       </div>
//     </div>
//   );
// });






// src/components/leave/LeaveBalances.jsx
import React, {
  useEffect,
  useState,
  useImperativeHandle,
  forwardRef,
  useMemo,
  useRef,
} from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { resolveEmpIdFromAuthOrStorage } from "../../utils/getEmpId";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

// -----------------------------------------------------------------------------
// API bases for different components (kept as in original snippets)
// -----------------------------------------------------------------------------
const API_URL = "http://localhost:5550/api/leave"; // used by default export + V2
const LEAVE_API = "http://localhost:5550/api/leave"; // used by plan-aware UI
const LB_API = "http://localhost:5550/api/lb";       // used by plan-aware UI

// ============================================================================
// Named export: Plan-aware UI from the first snippet (added as LeaveBalancesUI)
// NOTE: Helpers/constants are scoped/renamed to avoid collisions.
// ============================================================================
export const LeaveBalancesUI = forwardRef(({ year: propYear }, ref) => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [empId, setEmpId] = useState(null);
  const [year, setYear] = useState(propYear || new Date().getFullYear());

  // ---------------------------- Colors & helpers ----------------------------
  const PALETTE_PLAN = [
    "#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#14B8A6",
    "#EF4444", "#6366F1", "#EC4899", "#06B6D4", "#84CC16",
    "#F97316", "#A855F7", "#F43F5E", "#22C55E", "#0EA5E9",
  ];
  const COLOR_CANON_PLAN = {
    compOffs:  "#DB2777",
    pto:       "#16A34A",
    earned:    "#16A34A",
    casual:    "#0EA5E9",
    sick:      "#8B5CF6",
    unpaid:    "#EF4444",
    floater:   "#06B6D4",
    special:   "#0891B2",
    maternity: "#EC4899",
    paternity: "#06B6D4",
  };
  const TAKEN_COLOR = "#E0E0E0";
  const NEGATIVE_COLOR = "#F44336";
  const KEY_ORDER = [
    "compOffs", "pto", "earned", "sick", "casual", "unpaid",
    "floater", "special", "maternity", "paternity",
  ];

  const slugPlan = (s = "") =>
    String(s).toLowerCase().replace(/[\s\-]+/g, "_").replace(/[^a-z0-9_]/g, "").trim();

  const hashColorKeyPlan = (k) => {
    let h = 0;
    for (let i = 0; i < k.length; i++) { h = (h << 5) - h + k.charCodeAt(i); h |= 0; }
    return PALETTE_PLAN[Math.abs(h) % PALETTE_PLAN.length];
  };
  const colorForKeyPlan = (key) => COLOR_CANON_PLAN[key] || hashColorKeyPlan(key);

  /** Map plan labels → our server keys used by /lb/balances/ui */
  function labelToKey(label) {
    const s = slugPlan(label);
    if (s.includes("comp") && s.includes("off")) return "compOffs";
    if (s === "pto" || s === "paid_time_off" || s === "paid_timeoff") return "pto";
    if (s === "paid_leave" || s === "paid") return "earned";
    if (s === "earned_leave" || s === "earned") return "earned";
    if (s === "casual_leave" || s === "casual") return "casual";
    if (s === "sick_leave" || s === "sick") return "sick";
    if (s === "unpaid_leave" || s === "unpaid") return "unpaid";
    if (s === "floater_leave" || s === "floater") return "floater";
    if (s === "special_leave" || s === "special") return "special";
    if (s === "maternity_leave" || s === "maternity") return "maternity";
    if (s === "paternity_leave" || s === "paternity") return "paternity";
    return null;
  }

  /** Prefer plan labels for display, fall back to sensible defaults */
  const DEFAULT_LABEL_FOR_KEY = {
    compOffs:  "Comp Offs",
    pto:       "Paid Time Off",
    earned:    "Earned Leave",
    casual:    "Casual Leave",
    sick:      "Sick Leave",
    unpaid:    "Unpaid Leave",
    floater:   "Floater Leave",
    special:   "Special Leave",
    maternity: "Maternity Leave",
    paternity: "Paternity Leave",
  };

  // plan-driven filter
  const allowedKeysRef = useRef(new Set());
  const labelByKeyRef = useRef({});

  // shaped row from /lb/balances/ui/:empId
  const [row, setRow] = useState(null);

  async function fetchPlanTypes(id) {
    const res = await axios.get(`${LEAVE_API}/types`, { params: { empId: id } });
    const labels = Array.isArray(res.data) ? res.data : [];
    const allowed = new Set();
    const labelByKey = {};
    labels.forEach((label) => {
      const key = labelToKey(label);
      if (key) {
        allowed.add(key);
        labelByKey[key] = label; // use plan label on the card
      }
    });
    allowedKeysRef.current = allowed;
    labelByKeyRef.current = labelByKey;
  }

  async function fetchBalances(id, y = year) {
    const res = await axios.get(`${LB_API}/balances/ui/${id}`, { params: { year: y } });
    setRow(res.data || null);
  }

  async function load(id, y = year) {
    setLoading(true);
    setError(null);
    try {
      await fetchPlanTypes(id);
      await fetchBalances(id, y);
    } catch (e) {
      setRow(null);
      setError(e?.response?.data?.message || e?.message || "Failed to load balances.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = resolveEmpIdFromAuthOrStorage(user);
    if (!id) {
      setError("No employee id found (login/session).");
      setLoading(false);
      return;
    }
    setEmpId(id);
    load(id, year);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useImperativeHandle(ref, () => ({
    refreshBalances: () => empId && load(empId, year),
    applyBalancesSnapshot: (snapshot, editedKeys) => {
      if (!snapshot) return;
      const allowed = allowedKeysRef.current || new Set();
      const keys =
        Array.isArray(editedKeys) && editedKeys.length
          ? editedKeys
          : snapshot.balance
          ? Object.keys(snapshot.balance)
          : Object.keys(snapshot);

      setRow((prev) => {
        const base = prev ? { ...prev, balance: { ...(prev.balance || {}) } } : { balance: {} };
        keys.forEach((k) => {
          if (!allowed.has(k)) return;
          const nextVal = snapshot.balance ? snapshot.balance[k] : snapshot[k];
          if (nextVal) base.balance[k] = nextVal;
        });
        return base;
      });
    },
    setYearAndRefresh: (y) => {
      setYear(y);
      if (empId) load(empId, y);
    },
  }));

  const cards = useMemo(() => {
    if (!row?.balance) return [];
    const allowed = allowedKeysRef.current || new Set();
    const keys = Object.keys(row.balance).filter((k) => allowed.has(k));
    const sorted = [
      ...KEY_ORDER.filter((k) => keys.includes(k)),
      ...keys.filter((k) => !KEY_ORDER.includes(k)),
    ];

    return sorted.map((key) => {
      const b = row.balance[key] || {};
      const isUnlimited = key === "unpaid";

      const entitlement = isUnlimited ? null : Number(b.entitlement ?? 0);
      const used = Number(b.used ?? 0);
      const pending = isUnlimited
        ? null
        : Number(b.pending ?? Math.max(entitlement - used, 0));

      const color = colorForKeyPlan(key);
      const label = labelByKeyRef.current[key] || DEFAULT_LABEL_FOR_KEY[key] || key;

      return {
        key,
        label,
        entitlement,
        entitlementDisp: isUnlimited ? "∞" : entitlement,
        used,
        pending,
        pendingDisp: isUnlimited ? "∞" : pending,
        unlimited: isUnlimited,
        color,
      };
    });
  }, [row]);

  const buildData = (c) => {
    if (c.unlimited) {
      const pad = c.used > 0 ? c.used : 1;
      return [{ name: "Taken", value: c.used }, { name: "Remaining", value: pad }];
    }
    const rem = c.entitlement - c.used;
    return rem >= 0
      ? [{ name: "Taken", value: c.used }, { name: "Remaining", value: rem }]
      : [{ name: "Taken", value: c.used }, { name: "Overused", value: Math.abs(rem) }];
  };
  const buildColors = (c) => {
    if (c.unlimited) return [TAKEN_COLOR, c.color];
    const rem = c.entitlement - c.used;
    return rem >= 0 ? [TAKEN_COLOR, c.color] : [TAKEN_COLOR, NEGATIVE_COLOR];
  };
  const barPercent = (c) => {
    if (c.unlimited) return 0;
    const usedClamp = Math.min(c.used, c.entitlement);
    return c.entitlement > 0 ? (usedClamp / c.entitlement) * 100 : 0;
  };

  if (loading) return <div>Loading...</div>;
  if (!cards.length) {
    return (
      <div className="text-sm text-gray-500">
        {error || "No leave balances to display for the assigned plan."}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Leave Balances</h2>
        <div className="text-sm text-gray-500">
          {row?.name ? `${row.name} • ` : ""}Year: {year}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {cards.map((c) => {
            const data = buildData(c);
            const colors = buildColors(c);
            const percent = barPercent(c);
            const remaining = c.unlimited ? null : c.entitlement - c.used;

            return (
              <div
                key={c.key}
                className="flex flex-col items-center bg-gray-50 rounded-xl p-4 shadow-sm w-full"
              >
                <h3 className="font-semibold text-gray-700 mb-2">{c.label}</h3>

                <div style={{ width: 180, height: 180, position: "relative" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={75}
                        startAngle={90}
                        endAngle={-270}
                      >
                        {data.map((entry, index) => (
                          <Cell key={`cell-${c.key}-${index}`} fill={colors[index]} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v, name) => [`${v}`, `${name}`]} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      textAlign: "center",
                      pointerEvents: "none",
                    }}
                  >
                    <p
                      className="text-3xl font-bold"
                      style={{ color: remaining !== null && remaining < 0 ? NEGATIVE_COLOR : c.color }}
                    >
                      {c.unlimited ? "∞" : (remaining < 0 ? `-${Math.abs(remaining)}` : c.pending)}
                    </p>
                    <p className="text-sm text-gray-500">Balance</p>
                  </div>
                </div>

                <div className="w-full bg-gray-200 rounded-xl h-6 mt-4 mb-2">
                  <div
                    className="h-6 rounded-xl text-white text-sm flex items-center px-2"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: remaining !== null && remaining < 0 ? NEGATIVE_COLOR : c.color,
                      transition: "width 0.5s ease-in-out",
                    }}
                  >
                    {c.used}/{c.entitlementDisp}
                  </div>
                </div>

                <div className="text-center mt-1 w-full">
                  <p className="text-sm text-gray-500">Annual Quota: {c.entitlementDisp} days</p>
                  <p className="text-sm text-gray-500">Allowed: {c.entitlementDisp} days</p>
                  <p className="text-sm text-gray-500">Taken: {c.used} days</p>
                  {c.unlimited ? (
                    <p className="text-sm text-gray-500">Balance: ∞ days</p>
                  ) : remaining < 0 ? (
                    <p className="text-red-500 text-sm font-semibold">Exceeded by {Math.abs(remaining)} days</p>
                  ) : (
                    <p className="text-sm text-gray-500">Balance: {c.pending} days</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {error && <div className="mt-4 text-xs text-red-600">{error}</div>}
      </div>
    </div>
  );
});

// ============================================================================
// Default export: Code-1 (kept exactly as in your second snippet)
// ============================================================================
const PALETTE = [
  "#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#14B8A6",
  "#EF4444", "#6366F1", "#EC4899", "#06B6D4", "#84CC16",
  "#F97316", "#A855F7", "#F43F5E", "#22C55E", "#0EA5E9",
];
const COLOR_CANON = {
  paid_leave:   "#16A34A",
  casual_leave: "#0EA5E9",
  sick_leave:   "#F59E0B",
  unpaid_leave: "#6B7280",
  comp_off:     "#7C3AED",
};
const TAKEN_COLOR_BASE = "#E0E0E0";
const NEGATIVE_COLOR_BASE = "#F44336";

function slug(s = "") {
  return String(s)
    .toLowerCase()
    .replace(/[\s\-]+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .trim();
}
function canonical(norm) {
  if (!norm) return null;
  if (norm === "paid" || norm === "earned" || norm === "earned_leave" || norm === "paidleave") return "paid_leave";
  if (norm === "unpaid" || norm === "unpaidleave") return "unpaid_leave";
  if (norm === "sick" || norm === "sickleave") return "sick_leave";
  if (norm === "casual" || norm === "casualleave") return "casual_leave";
  if (norm.startsWith("comp_off")) return "comp_off";
  if (norm.startsWith("compoff")) return "comp_off";
  return null;
}
function hashColorKey(k) {
  let h = 0;
  for (let i = 0; i < k.length; i++) { h = (h << 5) - h + k.charCodeAt(i); h |= 0; }
  const idx = Math.abs(h) % PALETTE.length;
  return PALETTE[idx];
}
function colorForType(label) {
  const norm = slug(label);
  const canon = canonical(norm) || norm;
  return COLOR_CANON[canon] || hashColorKey(canon);
}

const LeaveBalances = forwardRef((props, ref) => {
  const { overrideEmpId } = props || {};
  const { user } = useAuth();
  const [balances, setBalances] = useState(null);
  const [loading, setLoading] = useState(true);
  const [empId, setEmpId] = useState(null);
  const [error, setError] = useState(null);

  const n = (v) => (v == null || v === "∞" ? null : Number(v) || 0);

  const fetchBalances = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API_URL}/balances/${id}`);
      setBalances(res.data || {});
    } catch (err) {
      setBalances({});
      setError(err?.response?.data?.error || "Failed to load balances.");
    } finally {
      setLoading(false);
    }
  };

  useImperativeHandle(ref, () => ({
    refreshBalances: () => empId && fetchBalances(empId),
    applyBalancesSnapshot: (snapshot) => {
      if (snapshot && typeof snapshot === "object") {
        setBalances((prev) => {
          const base = { ...(prev || {}) };
          Object.keys(snapshot).forEach((k) => (base[k] = snapshot[k]));
          return base;
        });
      }
    },
  }));

  useEffect(() => {
    const id = overrideEmpId || resolveEmpIdFromAuthOrStorage(user);
    setEmpId(id);
    if (!id) {
      setLoading(false);
      setError("No employee id found (login/session).");
      return;
    }
    fetchBalances(id);
  }, [user, overrideEmpId]);

  if (loading) return <div>Loading...</div>;
  if (!balances || Object.keys(balances).length === 0) {
    return <div className="text-sm text-gray-500">{error || "No leave balances found."}</div>;
  }

  const buildData = (type) => {
    const info = balances[type] || {};
    const allowedNum = n(info.allowed);
    const taken = n(info.taken) ?? 0;
    if (allowedNum === null) {
      const pad = taken > 0 ? taken : 1;
      return [
        { name: "Taken", value: taken > 0 ? taken : 0 },
        { name: "Remaining", value: pad },
      ];
    }
    const remaining = allowedNum - taken;
    return remaining >= 0
      ? [{ name: "Taken", value: taken }, { name: "Remaining", value: remaining }]
      : [{ name: "Taken", value: taken }, { name: "Overused", value: Math.abs(remaining) }];
  };

  const buildColors = (type) => {
    const info = balances[type] || {};
    const allowedNum = n(info.allowed);
    const taken = n(info.taken) ?? 0;
    const base = colorForType(type);
    if (allowedNum === null) return [TAKEN_COLOR_BASE, base];
    const remaining = allowedNum - taken;
    return remaining >= 0 ? [TAKEN_COLOR_BASE, base] : [TAKEN_COLOR_BASE, NEGATIVE_COLOR_BASE];
  };

  const barPercent = (allowedNum, taken) => {
    if (allowedNum === null) return 0;
    const usedClamp = Math.min(taken, allowedNum);
    return allowedNum > 0 ? (usedClamp / allowedNum) * 100 : 0;
  };

  const centerValue = (info) => {
    const allowedNum = n(info.allowed);
    const taken = n(info.taken) ?? 0;
    if (allowedNum === null) return "∞";
    return allowedNum - taken;
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Leave Balances</h2>
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {Object.keys(balances).map((type) => {
            const info = balances[type] || {};
            const allowedNum = n(info.allowed);
            const taken = n(info.taken) ?? 0;
            const remaining = allowedNum === null ? null : allowedNum - taken;

            const data = buildData(type);
            const colors = buildColors(type);
            const percent = barPercent(allowedNum, taken);
            const displayedTotal = allowedNum === null ? "∞" : allowedNum;
            const baseColor = colorForType(type);

            return (
              <div key={type} className="flex flex-col items-center bg-gray-50 rounded-xl p-4 shadow-sm w-full">
                <h3 className="font-semibold text-gray-700 mb-2">{type}</h3>

                <div style={{ width: 180, height: 180, position: "relative" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={75}
                        startAngle={90}
                        endAngle={-270}
                      >
                        {data.map((entry, index) => (
                          <Cell key={`cell-${type}-${index}`} fill={colors[index]} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value, name) => [`${value}`, `${name}`]} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      textAlign: "center",
                      pointerEvents: "none",
                    }}
                  >
                    <p
                      className="text-3xl font-bold"
                      style={{ color: remaining !== null && remaining < 0 ? NEGATIVE_COLOR_BASE : baseColor }}
                    >
                      {centerValue(info)}
                    </p>
                    <p className="text-sm text-gray-500">Balance</p>
                  </div>
                </div>

                <div className="w-full bg-gray-200 rounded-xl h-6 mt-4 mb-2">
                  <div
                    className="h-6 rounded-xl text-white text-sm flex items-center px-2"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: remaining !== null && remaining < 0 ? NEGATIVE_COLOR_BASE : baseColor,
                      transition: "width 0.5s ease-in-out",
                    }}
                  >
                    {taken}/{displayedTotal}
                  </div>
                </div>

                <div className="text-center mt-1 w-full">
                  <p className="text-sm text-gray-500">Annual Quota: 12 days</p>
                  <p className="text-sm text-gray-500">Allowed: {info.allowed} days</p>
                  <p className="text-sm text-gray-500">Taken: {taken} days</p>
                  {remaining !== null && remaining < 0 ? (
                    <p className="text-red-500 text-sm font-semibold">Exceeded by {Math.abs(remaining)} days</p>
                  ) : (
                    <p className="text-sm text-gray-500">Balance: {allowedNum === null ? "∞" : remaining} days</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {error && <div className="mt-4 text-xs text-red-600">{error}</div>}
      </div>
    </div>
  );
});

export default LeaveBalances;

// ============================================================================
// Named export: Code-2 (kept exactly as in your second snippet)
// ============================================================================
export const LeaveBalancesV2 = forwardRef((props, ref) => {
  const { overrideEmpId } = props || {};
  const { user } = useAuth();
  const [balances, setBalances] = useState(null);
  const [loading, setLoading] = useState(true);
  const [empId, setEmpId] = useState(null);
  const [error, setError] = useState(null);

  const COLORS = {
    "Earned Leave": "#4CAF50",
    "Casual Leave": "#2196F3",
    "Sick Leave": "#FF9800",
    "Unpaid Leave": "#9E9E9E",
    "Comp Off": "#7C3AED",
  };

  const TAKEN_COLOR = "#E0E0E0";
  const NEGATIVE_COLOR = "#F44336";

  const parseMaybeNumber = (v) => {
    if (v === "∞") return null;
    if (v == null) return 0;
    const n = Number(v);
    return Number.isNaN(n) ? 0 : n;
  };

  const fetchBalances = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API_URL}/balances/${id}`);
      setBalances(res.data || {});
    } catch (err) {
      setBalances({});
      setError(err?.response?.data?.error || "Failed to load balances.");
    } finally {
      setLoading(false);
    }
  };

  useImperativeHandle(ref, () => ({
    refreshBalances: () => empId && fetchBalances(empId),
    applyBalancesSnapshot: (snapshot) => {
      if (snapshot && typeof snapshot === "object") {
        setBalances(snapshot);
      }
    },
  }));

  useEffect(() => {
    const id = overrideEmpId || resolveEmpIdFromAuthOrStorage(user);
    setEmpId(id);
    if (!id) {
      setLoading(false);
      setError("No employee id found (login/session).");
      return;
    }
    fetchBalances(id);
  }, [user, overrideEmpId]);

  if (loading) return <div>Loading...</div>;
  if (!balances || Object.keys(balances).length === 0) {
    return (
      <div className="text-sm text-gray-500">
        {error || "No leave balances found."}
      </div>
    );
  }

  const buildData = (type) => {
    const info = balances[type] || {};
    const taken = parseMaybeNumber(info.taken);
    const balanceNum = info.balance === "∞" ? null : parseMaybeNumber(info.balance);

    if (balanceNum === null) {
      return [
        { name: "Taken", value: taken > 0 ? taken : 1 },
        { name: "Remaining", value: 1 },
      ];
    }
    if (balanceNum < 0) {
      return [
        { name: "Taken", value: taken },
        { name: "Overused", value: Math.abs(balanceNum) },
      ];
    }
    return [
      { name: "Taken", value: taken },
      { name: "Remaining", value: balanceNum },
    ];
  };

  const buildColors = (type) => {
    const info = balances[type] || {};
    const balanceRaw = info.balance;
    const balanceNum = balanceRaw === "∞" ? null : parseMaybeNumber(balanceRaw);
    if (balanceNum !== null && balanceNum < 0) return [TAKEN_COLOR, NEGATIVE_COLOR];
    return [TAKEN_COLOR, COLORS[type] || "#8884d8"];
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Leave Balances</h2>
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {Object.keys(balances).map((type) => {
            const info = balances[type] || {};
            const used = parseMaybeNumber(info.taken);
            const balanceNum = info.balance === "∞" ? null : parseMaybeNumber(info.balance);

            let totalForPercent;
            if (balanceNum === null) totalForPercent = 0;
            else if (balanceNum < 0) totalForPercent = used + Math.abs(balanceNum);
            else totalForPercent = used + balanceNum;

            const percent = totalForPercent > 0 ? (used / totalForPercent) * 100 : 0;
            const displayedTotal = balanceNum === null ? "∞" : totalForPercent;
            const data = buildData(type);
            const colors = buildColors(type);

            return (
              <div
                key={type}
                className="flex flex-col items-center bg-gray-50 rounded-xl p-4 shadow-sm w-full"
              >
                <h3 className="font-semibold text-gray-700 mb-2">{type}</h3>

                <div style={{ width: 180, height: 180, position: "relative" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={75}
                        startAngle={90}
                        endAngle={-270}
                      >
                        {data.map((entry, index) => (
                          <Cell
                            key={`cell-${type}-${index}`}
                            fill={colors[index]}
                            stroke="none"
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value, name) => [`${value}`, `${name}`]} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      textAlign: "center",
                      pointerEvents: "none",
                    }}
                  >
                    <p
                      className="text-3xl font-bold"
                      style={{
                        color:
                          balanceNum !== null && balanceNum < 0
                            ? NEGATIVE_COLOR
                            : COLORS[type],
                      }}
                    >
                      {info.balance}
                    </p>
                    <p className="text-sm text-gray-500">Balance</p>
                  </div>
                </div>

                <div className="w-full bg-gray-200 rounded-xl h-6 mt-4 mb-2">
                  <div
                    className="h-6 rounded-xl text-white text-sm flex items-center px-2"
                    style={{
                      width: `${percent}%`,
                      backgroundColor:
                        balanceNum !== null && balanceNum < 0
                          ? NEGATIVE_COLOR
                          : COLORS[type] || "#4CAF50",
                      transition: "width 0.5s ease-in-out",
                    }}
                  >
                    {used}/{displayedTotal}
                  </div>
                </div>

                <div className="text-center mt-1 w-full">
                  <p className="text-sm text-gray-500">Annual Quota: 12 days</p>
                  <p className="text-sm text-gray-500">Allowed: {info.allowed} days</p>
                  <p className="text-sm text-gray-500">Taken: {used} days</p>
                  {balanceNum !== null && balanceNum < 0 ? (
                    <p className="text-red-500 text-sm font-semibold">
                      Exceeded by {Math.abs(balanceNum)} days
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500">
                      Balance: {balanceNum === null ? "∞" : balanceNum} days
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {error && <div className="mt-4 text-xs text-red-600">{error}</div>}
      </div>
    </div>
  );
});
