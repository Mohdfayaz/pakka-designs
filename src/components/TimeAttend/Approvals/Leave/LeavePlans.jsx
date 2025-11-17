// // File: src/api/leavePlansApi.js
// /* Minimal client for Leave Plans API. Only "why" comments preserved. */

// const API_BASE = "/api/leave/plans";

// async function jsonFetch(url, options = {}) {
//   const res = await fetch(url, {
//     credentials: "include",
//     headers: { "Content-Type": "application/json", ...(options.headers || {}) },
//     ...options,
//   });
//   if (!res.ok) {
//     const text = await res.text().catch(() => "");
//     throw new Error(`${res.status} ${res.statusText} ${text ? `- ${text}` : ""}`);
//   }
//   if (res.status === 204) return null;
//   return res.json();
// }

// export const leavePlansApi = {
//   async listPlans() {
//     return jsonFetch(`${API_BASE}`);
//   },
//   async createPlan(payload) {
//     return jsonFetch(`${API_BASE}`, { method: "POST", body: JSON.stringify(payload) });
//   },
//   async updatePlan(id, payload) {
//     return jsonFetch(`${API_BASE}/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
//   },
//   async updateAssignments(id, employeeIds) {
//     return jsonFetch(`${API_BASE}/${encodeURIComponent(id)}/assignments`, {
//       method: "PUT",
//       body: JSON.stringify({ employeeIds }),
//     });
//   },
//   async listEmployees() {
//     return jsonFetch(`${API_BASE}/employees`);
//   },
// };



// // File: src/components/TimeAttend/Leave/LeavePlans.jsx
// import React, { useEffect, useMemo, useState } from "react";
// import { Search, Plus, X, ChevronDown, Users, Calendar, Settings, Star } from "lucide-react";
// // import { leavePlansApi } from "../../../api/leavePlansApi";

// const STORAGE_KEY = "ta_leave_plans_v1";
// const TYPES_KEY = "ta_leave_types_v1"; // catalog stays local-only for now

// const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// /* ---------- helpers ---------- */
// function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }

// function readCatalogTypes() {
//   try {
//     const raw = localStorage.getItem(TYPES_KEY);
//     if (!raw) return { regular: [], statutory: [] };
//     const items = JSON.parse(raw) || [];
//     const regular = []; const statutory = [];
//     items.forEach((t) => {
//       const section = (t.section || "").toLowerCase();
//       if (section.includes("statutory") || section.includes("incidental") || /maternity|paternity|floater/i.test(t.name || "")) {
//         statutory.push(t);
//       } else {
//         regular.push(t);
//       }
//     });
//     return { regular, statutory };
//   } catch { return { regular: [], statutory: [] }; }
// }

// /* ---------- UI bits (Simplified non-Tailwind) ---------- */

// // Inline styles for simplicity
// const style = {
//   container: { padding: '20px', backgroundColor: '#f4f7fa', minHeight: '100vh' },
//   mainContent: { maxWidth: '1200px', margin: '0 auto' },
//   header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
//   buttonPrimary: { padding: '10px 20px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' },
//   buttonSecondary: { padding: '10px 15px', backgroundColor: 'white', color: '#4f46e5', border: '1px solid #4f46e5', borderRadius: '8px', cursor: 'pointer' },
//   sidebar: { width: '25%', float: 'left', paddingRight: '20px' },
//   contentArea: { width: '75%', float: 'left' },
//   card: { backgroundColor: 'white', border: '1px solid #e0e0e0', borderRadius: '10px', overflow: 'hidden', marginBottom: '20px' },
//   cardHeader: { padding: '15px', borderBottom: '1px solid #e0e0e0', backgroundColor: '#f0f4ff', fontWeight: 'bold' },
//   tabButton: (isActive) => ({ padding: '10px 15px', border: 'none', cursor: 'pointer', backgroundColor: isActive ? 'white' : 'transparent', borderBottom: isActive ? '2px solid #4f46e5' : 'none' }),
//   input: { padding: '8px 10px', border: '1px solid #ccc', borderRadius: '5px', width: '100%' },
//   select: { padding: '8px 10px', border: '1px solid #ccc', borderRadius: '5px' },
//   table: { width: '100%', borderCollapse: 'collapse' },
//   th: { padding: '12px 15px', textAlign: 'left', borderBottom: '1px solid #e0e0e0', backgroundColor: '#f9f9f9', fontSize: '12px', color: '#555' },
//   td: { padding: '12px 15px', borderBottom: '1px solid #e0e0e0', fontSize: '14px' },
//   planItem: (isSelected) => ({ display: 'block', width: '100%', padding: '12px', marginBottom: '8px', borderRadius: '8px', border: '1px solid #ccc', backgroundColor: isSelected ? '#4f46e5' : '#f9f9f9', color: isSelected ? 'white' : 'black', textAlign: 'left', cursor: 'pointer' }),
//   modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 50 },
//   modalContent: (wide) => ({ position: 'relative', backgroundColor: 'white', borderRadius: '10px', width: wide ? '90%' : '500px', maxHeight: '90vh', overflow: 'hidden' }),
//   drawerOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 50 },
//   drawerContent: { position: 'fixed', right: 0, top: 0, height: '100%', width: '800px', backgroundColor: 'white', boxShadow: '-5px 0 15px rgba(0,0,0,0.1)' },
//   editorSection: { border: '1px solid #e0e0e0', borderRadius: '8px', marginBottom: '20px' },
//   editorHeader: { padding: '12px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', cursor: 'pointer' },
//   editorBody: { padding: '15px', fontSize: '14px' },
//   editorItem: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' },
// };

// function Modal({ title, onClose, children, footer, wide = false }) {
//   return (
//     <div style={style.modalOverlay}>
//       <div style={{ ...style.modalContent(wide), maxWidth: wide ? '1000px' : '500px' }}>
//         <div style={{ padding: '15px', borderBottom: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f7f7f7' }}>
//           <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>{title}</h3>
//           <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
//             <X size={20} color="#555" />
//           </button>
//         </div>
//         <div style={{ padding: '20px', maxHeight: 'calc(90vh - 120px)', overflowY: 'auto' }}>{children}</div>
//         {footer && <div style={{ padding: '15px', borderTop: '1px solid #e0e0e0', backgroundColor: '#f7f7f7', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>{footer}</div>}
//       </div>
//     </div>
//   );
// }

// function Drawer({ title, open, onClose, footer, children }) {
//   if (!open) return null;
//   return (
//     <div style={style.drawerOverlay}>
//       <div style={style.drawerContent}>
//         <div style={{ padding: '15px', borderBottom: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
//           <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>{title}</h3>
//           <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
//             <X size={20} color="#555" />
//           </button>
//         </div>
//         <div style={{ flex: 1, overflow: 'hidden' }}>{children}</div>
//         {footer && <div style={{ padding: '15px', borderTop: '1px solid #e0e0e0', backgroundColor: '#f7f7f7', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>{footer}</div>}
//       </div>
//     </div>
//   );
// }

// function EmployeeMultiSelect({ value, onChange, employees }) {
//   const [open, setOpen] = useState(false);
//   const [q, setQ] = useState("");
//   const selected = new Set(value);
//   const filtered = (employees || []).filter(
//     (e) =>
//       (e.name || "").toLowerCase().includes(q.toLowerCase()) ||
//       (e.dept || "").toLowerCase().includes(q.toLowerCase())
//   );
//   const toggle = (id) => {
//     const next = new Set(selected);
//     next.has(id) ? next.delete(id) : next.add(id);
//     onChange(Array.from(next));
//   };

//   const selectedNames = useMemo(() => {
//     return value.map(id => (employees || []).find(e => e.id === id)?.name).filter(Boolean);
//   }, [value, employees]);

//   return (
//     <div style={{ position: 'relative' }}>
//       <button
//         style={{ ...style.input, textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
//         onClick={() => setOpen((v) => !v)}
//       >
//         <span style={{ color: '#555' }}>
//           {value.length ? `${value.length} employee${value.length > 1 ? "s" : ""} selected` : "Select employees"}
//         </span>
//         <ChevronDown size={16} style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
//       </button>
//       {open && (
//         <div style={{ position: 'absolute', zIndex: 20, marginTop: '5px', width: '100%', border: '1px solid #ccc', borderRadius: '10px', backgroundColor: 'white', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
//           <div style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>
//             <div style={{ position: 'relative' }}>
//               <Search size={16} color="#aaa" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
//               <input
//                 style={{ ...style.input, paddingLeft: '30px' }}
//                 placeholder="Search employees..."
//                 value={q}
//                 onChange={(e) => setQ(e.target.value)}
//               />
//             </div>
//           </div>
//           <div style={{ maxHeight: '256px', overflow: 'auto' }}>
//             {filtered.map((e) => (
//               <label key={e.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 15px', fontSize: '14px', cursor: 'pointer', borderBottom: '1px solid #eee' }}>
//                 <input
//                   type="checkbox"
//                   checked={selected.has(e.id)}
//                   onChange={() => toggle(e.id)}
//                   style={{ width: '16px', height: '16px' }}
//                 />
//                 <div style={{ flex: 1, minWidth: 0 }}>
//                   <div style={{ fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.name}</div>
//                   <div style={{ fontSize: '12px', color: '#777' }}>{e.dept || e.email || ""}</div>
//                 </div>
//               </label>
//             ))}
//             {!filtered.length && <div style={{ padding: '15px', textAlign: 'center', color: '#777', fontSize: '14px' }}>No employees found</div>}
//           </div>
//           <div style={{ padding: '10px', borderTop: '1px solid #e0e0e0', backgroundColor: '#f9f9f9' }}>
//             <button style={{ ...style.buttonPrimary, width: '100%' }} onClick={() => setOpen(false)}>
//               Done
//             </button>
//           </div>
//         </div>
//       )}
//       {!!selectedNames.length && (
//         <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '10px' }}>
//           {selectedNames.map((name, index) => {
//             const id = value[index]; // Use index to get ID
//             return (
//               <span key={id} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 8px', fontSize: '12px', backgroundColor: '#eef2ff', color: '#4f46e5', borderRadius: '5px', border: '1px solid #c7d2fe' }}>
//                 {name}
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     toggle(id);
//                   }}
//                   style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
//                 >
//                   <X size={12} color="#4f46e5" />
//                 </button>
//               </span>
//             );
//           })}
//         </div>
//       )}
//     </div>
//   );
// }


// /* ---------- Leave-type settings defaults - NO CHANGE ---------- */
// const defaultSettings = {
//   quota: { mode: "yearly", days: 12 },
//   accrual: { mode: "periodic", frequency: "monthly", onWhen: "last", day: 1, variesEachMonth: false },
//   restrictions: {
//     expiresEnabled: false, expiresUnit: "day", expiresAfter: 0, restrictOnAttendance: false,
//     noAccrualIfOnLeaveEnabled: false, noAccrualIfOnLeaveDays: 30,
//     noAccrualIfBalanceExceedsEnabled: false, maxBalanceDays: 20,
//     noAwardIfJoinAfterEnabled: false, joinAfterDay: 6,
//   },
//   extra: {
//     allowManagersGrant: false, canTakeMoreEnabled: false, canTakeMoreDays: 0,
//     scope: "within", negBalanceRule: "adjust_pay",
//   },
//   leaveApplication: {
//     rules: {
//       allowHalfDay: true, allowQuarterDay: false, priorNoticeNeeded: false,
//       limitBackdatedEnabled: true, withinDays: 28, beforeNthEnabled: false, beforeNthDay: 1,
//       roundEnabled: false, roundFrom: "days", roundTo: "full-day", commentMandatory: true,
//     },
//     restrictions: {
//       preventSelfApply: false, attachmentsEnabled: true, attachmentsIfMoreThanDays: 3,
//       notAllowedEarlierEnabled: false, notAllowedEarlierDays: 0, cannotUseSameYearAccrued: false,
//       unavailableWhenBalanceEnabled: false, unavailableTypes: [],
//       cannotAvailWithEnabled: false, cannotAvailWithTypes: [],
//       noFutureBasedOnExpectedAccrual: false, minRequestWhenBalanceMoreEnabled: false,
//       balanceMoreThanDays: 0, minRequestDays: 0, managerCannotOverride: false,
//     },
//     usageLimits: { maxConsecutiveEnabled: false, maxConsecutiveDays: 5 },
//   },
//   approval: { requiresApproval: true, level1: "Reporting Manager", autoApproveIfMissing: false, muteEmails: false },
//   yearEnd: {
//     encashmentAllowed: false,
//     carryForward: {
//       mode: "reset_to_zero", carryUptoDays: 0, carriedForwardExpireEnabled: false,
//       carriedForwardExpireInDays: 1, expiryUnchangedRegardlessOfPrevCF: false,
//       canApplyNextCalendarYear: false,
//     },
//   },
//   probation: {
//     prorate: { basedOn: "range", range1From: 1, range1To: 15, range1Days: 1, range2From: 16, range2To: 31, range2Days: 0 },
//     duringProbation: { startMode: "immediately", startAfterDays: 1, accrueEveryMonthEnabled: false, accrueDaysEveryMonth: 1 },
//     application: { canRequestAfterEnabled: true, canRequestAfterDays: 0, canRequestAfterBasis: "joining_date", maxDaysDuringProbationEnabled: false, maxDaysDuringProbation: 0 },
//   },
// };


// function AccrualEditor({ settings, onChange }) {
//   const set = (patch) => onChange({ ...settings, ...patch });
//   const setQ = (patch) => set({ quota: { ...settings.quota, ...patch } });
//   const setA = (patch) => set({ accrual: { ...settings.accrual, ...patch } });
//   const setE = (patch) => set({ extra: { ...settings.extra, ...patch } });
//   const setR = (patch) => set({ restrictions: { ...settings.restrictions, ...patch } });
  
//   const smallInput = { ...style.input, width: '80px', display: 'inline-block', padding: '5px' };
//   const toggleCheckbox = { width: '16px', height: '16px' };

//   return (
//     <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
//       <div style={style.editorSection}>
//         <div style={style.editorHeader}>Quota</div>
//         <div style={style.editorBody}>
//           <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
//             <label style={style.editorItem}>
//               <input type="radio" name="quota-mode" checked={settings.quota.mode === "yearly"} onChange={() => setQ({ mode: "yearly" })} style={toggleCheckbox} />
//               <span>Yearly quota:</span>
//               <input type="number" min={0} style={{ ...smallInput, width: '60px' }} disabled={settings.quota.mode !== "yearly"} value={settings.quota.days} onChange={(e) => setQ({ days: Math.max(0, Number(e.target.value || 0)) })} />
//               <span>days</span>
//             </label>
//             <label style={style.editorItem}>
//               <input type="radio" name="quota-mode" checked={settings.quota.mode === "unlimited"} onChange={() => setQ({ mode: "unlimited" })} style={toggleCheckbox} />
//               <span>Unlimited</span>
//             </label>
//           </div>
//         </div>
//       </div>

//       <div style={style.editorSection}>
//         <div style={style.editorHeader}>Allocation & Accrual Rate</div>
//         <div style={style.editorBody}>
//           <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '15px' }}>
//             <input type="radio" name="acc-mode" checked={settings.accrual.mode === "periodic"} onChange={() => setA({ mode: "periodic" })} style={{ ...toggleCheckbox, marginTop: '5px' }} />
//             <div style={{ flex: 1 }}>
//               <div style={{ fontWeight: 'bold' }}>Leave accrued periodically</div>
//               {settings.accrual.mode === "periodic" && (
//                 <div style={{ marginTop: '10px', border: '1px solid #ccc', borderRadius: '5px', padding: '10px', backgroundColor: '#f9f9f9' }}>
//                   <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', fontSize: '14px' }}>
//                     <span>Accrue leave</span>
//                     <select style={style.select} value={settings.accrual.frequency} onChange={(e) => setA({ frequency: e.target.value })}>
//                       <option value="monthly">Once every month</option>
//                       <option value="quarterly">Every quarter</option>
//                     </select>
//                     <span>on</span>
//                     <select style={style.select} value={settings.accrual.onWhen} onChange={(e) => setA({ onWhen: e.target.value })}>
//                       <option value="last">Last day</option>
//                       <option value="day">Nth day</option>
//                     </select>
//                     {settings.accrual.onWhen === "day" && (
//                       <>
//                         <input type="number" min={1} max={28} style={{ ...smallInput, width: '50px' }} value={settings.accrual.day} onChange={(e) => setA({ day: clamp(Number(e.target.value || 1), 1, 28) })} />
//                         <span>of the month</span>
//                       </>
//                     )}
//                   </div>
//                   <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px', marginTop: '10px' }}>
//                     <input type="checkbox" checked={settings.accrual.variesEachMonth} onChange={(e) => setA({ variesEachMonth: e.target.checked })} style={toggleCheckbox} />
//                     <span>Leave accrual varies each month</span>
//                   </label>
//                 </div>
//               )}
//             </div>
//           </label>

//           <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '15px' }}>
//             <input type="radio" name="acc-mode" checked={settings.accrual.mode === "attendance"} onChange={() => setA({ mode: "attendance" })} style={{ ...toggleCheckbox, marginTop: '5px' }} />
//             <div>
//               <div style={{ fontWeight: 'bold' }}>Leave accrues based on attendance</div>
//               {settings.accrual.mode === "attendance" && (
//                 <div style={{ fontSize: '12px', color: '#777', marginTop: '5px' }}>Accrual will be computed from attendance rules.</div>
//               )}
//             </div>
//           </label>

//           <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
//             <input type="radio" name="acc-mode" checked={settings.accrual.mode === "immediate"} onChange={() => setA({ mode: "immediate" })} style={{ ...toggleCheckbox, marginTop: '5px' }} />
//             <div><div style={{ fontWeight: 'bold' }}>Leave quota available immediately</div></div>
//           </label>
//         </div>
//       </div>

//       <div style={style.editorSection}>
//         <details open>
//           <summary style={style.editorHeader}>Accrual Restrictions</summary>
//           <div style={style.editorBody}>
//             <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: settings.restrictions.expiresEnabled ? 1 : 0.6 }}>
//               <input type="checkbox" checked={settings.restrictions.expiresEnabled} onChange={(e) => setR({ expiresEnabled: e.target.checked })} style={toggleCheckbox} />
//               <div style={{ flex: 1 }}>
//                 <div style={{ fontWeight: 'bold' }}>Leave expires</div>
//                 <div style={{ marginTop: '5px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '5px' }}>
//                   <select style={style.select} disabled={!settings.restrictions.expiresEnabled} value={settings.restrictions.expiresUnit} onChange={(e) => setR({ expiresUnit: e.target.value })}>
//                     <option value="day">Day</option><option value="month">Month</option><option value="year">Year</option>
//                   </select>
//                   <span>after</span>
//                   <input type="number" min={0} style={{ ...smallInput, width: '50px' }} disabled={!settings.restrictions.expiresEnabled} value={settings.restrictions.expiresAfter} onChange={(e) => setR({ expiresAfter: Math.max(0, Number(e.target.value || 0)) })} />
//                   <span>from the date of credit</span>
//                 </div>
//               </div>
//             </label>

//             <label style={style.editorItem}>
//               <input type="checkbox" checked={settings.restrictions.restrictOnAttendance} onChange={(e) => setR({ restrictOnAttendance: e.target.checked })} style={toggleCheckbox} />
//               <span>Restrict accrual based on attendance</span>
//             </label>

//             <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: settings.restrictions.noAccrualIfOnLeaveEnabled ? 1 : 0.6 }}>
//               <input type="checkbox" checked={settings.restrictions.noAccrualIfOnLeaveEnabled} onChange={(e) => setR({ noAccrualIfOnLeaveEnabled: e.target.checked })} style={toggleCheckbox} />
//               <div style={{ flex: 1 }}>
//                 No leave is accrued if an employee is on leave for more than{" "}
//                 <input type="number" min={0} style={{ ...smallInput, width: '50px' }} disabled={!settings.restrictions.noAccrualIfOnLeaveEnabled}
//                        value={settings.restrictions.noAccrualIfOnLeaveDays} onChange={(e) => setR({ noAccrualIfOnLeaveDays: Math.max(0, Number(e.target.value || 0)) })} />
//                 days in previous accrual period
//               </div>
//             </label>

//             <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: settings.restrictions.noAccrualIfBalanceExceedsEnabled ? 1 : 0.6 }}>
//               <input type="checkbox" checked={settings.restrictions.noAccrualIfBalanceExceedsEnabled} onChange={(e) => setR({ noAccrualIfBalanceExceedsEnabled: e.target.checked })} style={toggleCheckbox} />
//               <div style={{ flex: 1 }}>
//                 No leave is accrued when the total leave balance exceeds{" "}
//                 <input type="number" min={0} style={{ ...smallInput, width: '50px' }} disabled={!settings.restrictions.noAccrualIfBalanceExceedsEnabled}
//                        value={settings.restrictions.maxBalanceDays} onChange={(e) => setR({ maxBalanceDays: Math.max(0, Number(e.target.value || 0)) })} />
//                 days
//               </div>
//             </label>

//             <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: settings.restrictions.noAwardIfJoinAfterEnabled ? 1 : 0.6 }}>
//               <input type="checkbox" checked={settings.restrictions.noAwardIfJoinAfterEnabled} onChange={(e) => setR({ noAwardIfJoinAfterEnabled: e.target.checked })} style={toggleCheckbox} />
//               <div style={{ flex: 1 }}>
//                 No leave is awarded to employees if the joining date is after{" "}
//                 <input type="number" min={1} max={31} style={{ ...smallInput, width: '40px' }} disabled={!settings.restrictions.noAwardIfJoinAfterEnabled}
//                        value={settings.restrictions.joinAfterDay} onChange={(e) => setR({ joinAfterDay: clamp(Number(e.target.value || 1), 1, 31) })} />
//                 th day of the month.
//               </div>
//             </label>
//           </div>
//         </details>
//       </div>
      
//       <div style={style.editorSection}>
//         <div style={style.editorHeader}>Extra Leave</div>
//         <div style={style.editorBody}>
//           <label style={{ ...style.editorItem, alignItems: 'flex-start', marginBottom: '15px' }}>
//             <input type="checkbox" checked={settings.extra.allowManagersGrant} onChange={(e) => setE({ allowManagersGrant: e.target.checked })} style={toggleCheckbox} />
//             <div style={{ flex: 1 }}>
//               <div style={{ fontWeight: 'bold' }}>Allow Reporting Managers to grant more leave than accrued balance</div>
//               <div style={{ color: '#777', fontSize: '12px' }}>Global admins, HR managers, etc., retain the authority to do so regardless.</div>
//             </div>
//           </label>

//           <div style={{ border: '1px solid #ccc', borderRadius: '5px', padding: '10px' }}>
//             <label style={{ ...style.editorItem, opacity: settings.extra.canTakeMoreEnabled ? 1 : 0.6 }}>
//               <input type="checkbox" checked={settings.extra.canTakeMoreEnabled} onChange={(e) => setE({ canTakeMoreEnabled: e.target.checked })} style={toggleCheckbox} />
//               <span>Employee can take</span>
//               <input type="number" min={0} style={{ ...smallInput, width: '50px' }} disabled={!settings.extra.canTakeMoreEnabled}
//                      value={settings.extra.canTakeMoreDays} onChange={(e) => setE({ canTakeMoreDays: Math.max(0, Number(e.target.value || 0)) })} />
//               <span>leave more than their balance</span>
//             </label>

//             <div style={{ marginTop: '10px', paddingLeft: '15px', borderLeft: '3px solid #ccc', opacity: settings.extra.canTakeMoreEnabled ? 1 : 0.5, pointerEvents: settings.extra.canTakeMoreEnabled ? 'auto' : 'none' }}>
//               <label style={style.editorItem}>
//                 <input type="radio" name="scope" checked={settings.extra.scope === "within"} onChange={() => setE({ scope: "within" })} style={toggleCheckbox} />
//                 <span>Within yearly quota</span>
//               </label>
//               <label style={style.editorItem}>
//                 <input type="radio" name="scope" checked={settings.extra.scope === "beyond"} onChange={() => setE({ scope: "beyond" })} style={toggleCheckbox} />
//                 <span>Beyond yearly quota</span>
//               </label>

//               {settings.extra.scope === "beyond" && (
//                 <div style={{ marginTop: '10px', border: '1px solid #ddd', borderRadius: '5px', padding: '10px', backgroundColor: '#f9f9f9' }}>
//                   <div style={{ marginBottom: '5px' }}>Negative balance at the end of the year will be</div>
//                   <select style={style.select} value={settings.extra.negBalanceRule} onChange={(e) => setE({ negBalanceRule: e.target.value })}>
//                     <option value="adjust_pay">Adjusted against pay</option>
//                     <option value="lapse">Lapse (reset to zero)</option>
//                     <option value="carry_forward_neg">Carry forward negative</option>
//                   </select>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function LeaveTypePicker({ allTypes, value, onChange, disabled }) {
//   const setVal = (type) => {
//     const has = value.includes(type);
//     const next = has ? value.filter((t) => t !== type) : [...value, type];
//     onChange(next);
//   };
//   return (
//     <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', opacity: disabled ? 0.5 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
//       {allTypes.map((t) => (
//         <label key={t} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px', padding: '5px', border: '1px solid #ccc', borderRadius: '5px', cursor: 'pointer' }}>
//           <input type="checkbox" checked={value.includes(t)} onChange={() => setVal(t)} style={{ width: '16px', height: '16px' }} />
//           <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t}</span>
//         </label>
//       ))}
//     </div>
//   );
// }

// function LeaveApplicationEditor({ settings, onChange, allLeaveTypes }) {
//   const set = (patch) => onChange({ ...settings, leaveApplication: { ...settings.leaveApplication, ...patch } });
//   const setRules = (patch) => set({ rules: { ...settings.leaveApplication.rules, ...patch } });
//   const setRes = (patch) => set({ restrictions: { ...settings.leaveApplication.restrictions, ...patch } });
//   const setUse = (patch) => set({ usageLimits: { ...settings.leaveApplication.usageLimits, ...patch } });
//   const rules = settings.leaveApplication.rules; const res = settings.leaveApplication.restrictions; const use = settings.leaveApplication.usageLimits;

//   const smallInput = { ...style.input, width: '50px', display: 'inline-block', padding: '5px' };
//   const toggleCheckbox = { width: '16px', height: '16px' };

//   return (
//     <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
//       <div style={style.editorSection}>
//         <details open>
//           <summary style={style.editorHeader}>Leave Application Rules</summary>
//           <div style={style.editorBody}>
//             <label style={style.editorItem}><input type="checkbox" checked={rules.allowHalfDay} onChange={(e) => setRules({ allowHalfDay: e.target.checked })} style={toggleCheckbox} /><span>Allow half day leave</span></label>
//             <label style={style.editorItem}><input type="checkbox" checked={rules.allowQuarterDay} onChange={(e) => setRules({ allowQuarterDay: e.target.checked })} style={toggleCheckbox} /><span>Allow quarter day leave</span></label>
//             <label style={style.editorItem}><input type="checkbox" checked={rules.priorNoticeNeeded} onChange={(e) => setRules({ priorNoticeNeeded: e.target.checked })} style={toggleCheckbox} /><span>Prior notice needed</span></label>
            
//             <div style={{ border: '1px solid #ccc', borderRadius: '5px', padding: '10px', marginTop: '10px' }}>
//               <label style={style.editorItem}>
//                 <input type="checkbox" checked={rules.limitBackdatedEnabled} onChange={(e) => setRules({ limitBackdatedEnabled: e.target.checked })} style={toggleCheckbox} />
//                 <span style={{ fontWeight: 'bold' }}>Limit backdated leave applications</span>
//               </label>
//               <div style={{ marginTop: '10px', marginLeft: '20px', opacity: rules.limitBackdatedEnabled ? 1 : 0.6, pointerEvents: rules.limitBackdatedEnabled ? 'auto' : 'none' }}>
//                 <label style={style.editorItem}>
//                   <span>Within</span>
//                   <input type="number" min={0} style={smallInput} value={rules.withinDays} onChange={(e) => setRules({ withinDays: Math.max(0, Number(e.target.value || 0)) })} />
//                   <span>days of leave</span>
//                 </label>
//                 <label style={style.editorItem}>
//                   <input type="checkbox" checked={rules.beforeNthEnabled} onChange={(e) => setRules({ beforeNthEnabled: e.target.checked })} style={toggleCheckbox} />
//                   <span>Before</span>
//                   <input type="number" min={1} max={31} style={smallInput} disabled={!rules.beforeNthEnabled} value={rules.beforeNthDay} onChange={(e) => setRules({ beforeNthDay: clamp(Number(e.target.value || 1), 1, 31) })} />
//                   <span>th day of the month for past-dated leave</span>
//                 </label>
//               </div>
//             </div>
            
//             <div style={style.editorItem}>
//               <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
//                 <input type="checkbox" checked={rules.roundEnabled} onChange={(e) => setRules({ roundEnabled: e.target.checked })} style={toggleCheckbox} />
//                 <span>Round leave balances</span>
//               </label>
//               <select style={style.select} disabled={!rules.roundEnabled} value={rules.roundFrom} onChange={(e) => setRules({ roundFrom: e.target.value })}>
//                 <option value="hours">hours</option><option value="0.25-day">0.25 day</option><option value="0.5-day">0.5 day</option><option value="days">days</option>
//               </select>
//               <span style={{ opacity: rules.roundEnabled ? 1 : 0.6 }}>to the</span>
//               <select style={style.select} disabled={!rules.roundEnabled} value={rules.roundTo} onChange={(e) => setRules({ roundTo: e.target.value })}>
//                 <option value="nearest-0.25">nearest 0.25 day</option><option value="nearest-0.5">nearest 0.5 day</option><option value="full-day">full day</option>
//               </select>
//             </div>
//             <label style={style.editorItem}><input type="checkbox" checked={rules.commentMandatory} onChange={(e) => setRules({ commentMandatory: e.target.checked })} style={toggleCheckbox} /><span>Comment is mandatory when requesting</span></label>
//           </div>
//         </details>
//       </div>

//       <div style={style.editorSection}>
//         <details open>
//           <summary style={style.editorHeader}>Leave Application Restrictions</summary>
//           <div style={style.editorBody}>
//             <label style={style.editorItem}><input type="checkbox" checked={res.preventSelfApply} onChange={(e) => setRes({ preventSelfApply: e.target.checked })} style={toggleCheckbox} /><span>Prevent employees to view and apply for this leave on their own</span></label>
            
//             <label style={{ ...style.editorItem, opacity: res.attachmentsEnabled ? 1 : 0.6, pointerEvents: res.attachmentsEnabled ? 'auto' : 'none' }}>
//               <input type="checkbox" checked={res.attachmentsEnabled} onChange={(e) => setRes({ attachmentsEnabled: e.target.checked })} style={toggleCheckbox} />
//               <span>Attachments are mandatory if the leave request exceeds</span>
//               <input type="number" min={0} style={smallInput} disabled={!res.attachmentsEnabled} value={res.attachmentsIfMoreThanDays} onChange={(e) => setRes({ attachmentsIfMoreThanDays: Math.max(0, Number(e.target.value || 0)) })} />
//               <span>days</span>
//             </label>
            
//             <label style={{ ...style.editorItem, opacity: res.notAllowedEarlierEnabled ? 1 : 0.6, pointerEvents: res.notAllowedEarlierEnabled ? 'auto' : 'none' }}>
//               <input type="checkbox" checked={res.notAllowedEarlierEnabled} onChange={(e) => setRes({ notAllowedEarlierEnabled: e.target.checked })} style={toggleCheckbox} />
//               <span>Leave applications are not allowed earlier than</span>
//               <input type="number" min={0} style={smallInput} disabled={!res.notAllowedEarlierEnabled} value={res.notAllowedEarlierDays} onChange={(e) => setRes({ notAllowedEarlierDays: Math.max(0, Number(e.target.value || 0)) })} />
//               <span>days before the leave start date</span>
//             </label>
            
//             <label style={style.editorItem}><input type="checkbox" checked={res.cannotUseSameYearAccrued} onChange={(e) => setRes({ cannotUseSameYearAccrued: e.target.checked })} style={toggleCheckbox} /><span>Leave cannot be used by employees in the same year they are accrued</span></label>

//             <div style={{ marginTop: '10px' }}>
//               <label style={style.editorItem}>
//                 <input type="checkbox" checked={res.unavailableWhenBalanceEnabled} onChange={(e) => setRes({ unavailableWhenBalanceEnabled: e.target.checked })} style={toggleCheckbox} />
//                 <span>This leave is unavailable when there is balance in</span>
//               </label>
//               <LeaveTypePicker allTypes={allLeaveTypes} value={res.unavailableTypes} onChange={(v) => setRes({ unavailableTypes: v })} disabled={!res.unavailableWhenBalanceEnabled} />
//             </div>

//             <div style={{ marginTop: '10px' }}>
//               <label style={style.editorItem}>
//                 <input type="checkbox" checked={res.cannotAvailWithEnabled} onChange={(e) => setRes({ cannotAvailWithEnabled: e.target.checked })} style={toggleCheckbox} />
//                 <span>Cannot be availed along with</span>
//               </label>
//               <LeaveTypePicker allTypes={allLeaveTypes} value={res.cannotAvailWithTypes} onChange={(v) => setRes({ cannotAvailWithTypes: v })} disabled={!res.cannotAvailWithEnabled} />
//             </div>

//             <label style={style.editorItem}><input type="checkbox" checked={res.noFutureBasedOnExpectedAccrual} onChange={(e) => setRes({ noFutureBasedOnExpectedAccrual: e.target.checked })} style={toggleCheckbox} /><span>Employees cannot request leave with future dates based on expected accrual</span></label>

//             <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: res.minRequestWhenBalanceMoreEnabled ? 1 : 0.6, pointerEvents: res.minRequestWhenBalanceMoreEnabled ? 'auto' : 'none' }}>
//               <input type="checkbox" checked={res.minRequestWhenBalanceMoreEnabled} onChange={(e) => setRes({ minRequestWhenBalanceMoreEnabled: e.target.checked })} style={toggleCheckbox} />
//               <span style={{ flex: 1 }}>
//                 If the leave balance is more than{" "}
//                 <input type="number" min={0} style={smallInput} disabled={!res.minRequestWhenBalanceMoreEnabled} value={res.balanceMoreThanDays} onChange={(e) => setRes({ balanceMoreThanDays: Math.max(0, Number(e.target.value || 0)) })} />
//                 days, a minimum{" "}
//                 <input type="number" min={0} style={smallInput} disabled={!res.minRequestWhenBalanceMoreEnabled} value={res.minRequestDays} onChange={(e) => setRes({ minRequestDays: Math.max(0, Number(e.target.value || 0)) })} />
//                 days of leave must be requested at a time
//               </span>
//             </label>

//             <label style={style.editorItem}><input type="checkbox" checked={res.managerCannotOverride} onChange={(e) => setRes({ managerCannotOverride: e.target.checked })} style={toggleCheckbox} /><span>Manager cannot override restrictions when requesting on behalf of the employee</span></label>
//           </div>
//         </details>
//       </div>

//       <div style={style.editorSection}>
//         <details>
//           <summary style={style.editorHeader}>Leave Usage Limits</summary>
//           <div style={style.editorBody}>
//             <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: use.maxConsecutiveEnabled ? 1 : 0.6, pointerEvents: use.maxConsecutiveEnabled ? 'auto' : 'none' }}>
//               <input type="checkbox" checked={use.maxConsecutiveEnabled} onChange={(e) => setUse({ maxConsecutiveEnabled: e.target.checked })} style={toggleCheckbox} />
//               <span style={{ flex: 1 }}>
//                 Employee cannot avail more than{" "}
//                 <input type="number" min={1} style={smallInput} disabled={!use.maxConsecutiveEnabled} value={use.maxConsecutiveDays} onChange={(e) => setUse({ maxConsecutiveDays: Math.max(1, Number(e.target.value || 1)) })} />
//                 consecutive working day of leave
//               </span>
//             </label>
//           </div>
//         </details>
//       </div>
//     </div>
//   );
// }

// function ApprovalEditor({ settings, onChange }) {
//   const set = (patch) => onChange({ ...settings, approval: { ...settings.approval, ...patch } });
//   const a = settings.approval;
//   const toggleCheckbox = { width: '16px', height: '16px' };

//   return (
//     <div style={{ padding: '20px' }}>
//       <div style={style.editorSection}>
//         <div style={style.editorHeader}>Approval</div>
//         <div style={style.editorBody}>
//           <label style={style.editorItem}><input type="checkbox" checked={a.requiresApproval} onChange={(e) => set({ requiresApproval: e.target.checked })} style={toggleCheckbox} /><span>Leave request requires an approval</span></label>
//           <div style={{ border: '1px solid #ccc', borderRadius: '5px', marginTop: '15px', opacity: a.requiresApproval ? 1 : 0.5, pointerEvents: a.requiresApproval ? 'auto' : 'none' }}>
//             <div style={{ padding: '10px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', fontSize: '14px' }}>Approval Chain</div>
//             <div style={{ padding: '15px' }}>
//               <div style={{ fontSize: '12px', color: '#777', marginBottom: '8px' }}>LEVEL 1 • Approval</div>
//               <div style={{ border: '1px solid #ddd', borderRadius: '5px', padding: '10px', backgroundColor: '#f9f9f9' }}>
//                 <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Assignees</div>
//                 <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 10px', borderRadius: '5px', border: '1px solid #c7d2fe', backgroundColor: '#eef2ff', fontSize: '14px' }}>
//                   <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#ccc', color: '#555', fontSize: '12px', fontWeight: 'bold' }}>RM</span>
//                   Reporting Manager
//                 </div>
//               </div>
//             </div>
//             <div style={{ padding: '15px', borderTop: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
//               <label style={style.editorItem}><input type="checkbox" checked={a.autoApproveIfMissing} onChange={(e) => set({ autoApproveIfMissing: e.target.checked })} style={toggleCheckbox} /><span>Auto-approve if approver is missing</span></label>
//               <label style={style.editorItem}><input type="checkbox" checked={a.muteEmails} onChange={(e) => set({ muteEmails: e.target.checked })} style={toggleCheckbox} /><span>Do not email approvers for every request</span></label>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function YearEndProcessingEditor({ settings, onChange }) {
//   const set = (patch) => onChange({ ...settings, yearEnd: { ...settings.yearEnd, ...patch } });
//   const setCF = (patch) => set({ carryForward: { ...settings.yearEnd.carryForward, ...patch } });
//   const y = settings.yearEnd;
//   const smallInput = { ...style.input, width: '50px', display: 'inline-block', padding: '5px' };
//   const toggleCheckbox = { width: '16px', height: '16px' };

//   return (
//     <div style={{ padding: '20px' }}>
//       <div style={style.editorSection}>
//         <div style={style.editorHeader}>Year End Processing</div>
//         <div style={style.editorBody}>
//           <div style={{ border: '1px solid #ccc', borderRadius: '5px', marginBottom: '20px' }}>
//             <div style={{ padding: '10px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', fontSize: '14px' }}>Encashment</div>
//             <div style={{ padding: '15px' }}><label style={style.editorItem}><input type="checkbox" checked={y.encashmentAllowed} onChange={(e) => set({ encashmentAllowed: e.target.checked })} style={toggleCheckbox} /><span>Leave encashment is allowed</span></label></div>
//           </div>
//           <div style={{ border: '1px solid #ccc', borderRadius: '5px' }}>
//             <div style={{ padding: '10px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', fontSize: '14px' }}>Carry Forward</div>
//             <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
//               <label style={style.editorItem}>
//                 <span>What happens to the remaining leave balances (if any) at the end of the year?</span>
//                 <select style={style.select} value={y.carryForward.mode} onChange={(e) => setCF({ mode: e.target.value })}>
//                   <option value="reset_to_zero">Reset to zero</option>
//                   <option value="carry_all">Carry forward all</option>
//                   <option value="carry_upto">Carry forward up to</option>
//                 </select>
//                 {y.carryForward.mode === "carry_upto" && (
//                   <>
//                     <input type="number" min={0} style={smallInput} value={y.carryForward.carryUptoDays} onChange={(e) => setCF({ carryUptoDays: Math.max(0, Number(e.target.value || 0)) })} />
//                     <span>days</span>
//                   </>
//                 )}
//               </label>
//               <label style={{ ...style.editorItem, opacity: y.carryForward.carriedForwardExpireEnabled ? 1 : 0.6, pointerEvents: y.carryForward.carriedForwardExpireEnabled ? 'auto' : 'none' }}>
//                 <input type="checkbox" checked={y.carryForward.carriedForwardExpireEnabled} onChange={(e) => setCF({ carriedForwardExpireEnabled: e.target.checked })} style={toggleCheckbox} />
//                 <span>Carried forward leave expire in</span>
//                 <input type="number" min={1} style={smallInput} disabled={!y.carryForward.carriedForwardExpireEnabled} value={y.carryForward.carriedForwardExpireInDays} onChange={(e) => setCF({ carriedForwardExpireInDays: Math.max(1, Number(e.target.value || 1)) })} />
//                 <span>days</span>
//               </label>
//               <label style={style.editorItem}>
//                 <input type="checkbox" checked={y.carryForward.expiryUnchangedRegardlessOfPrevCF} onChange={(e) => setCF({ expiryUnchangedRegardlessOfPrevCF: e.target.checked })} style={toggleCheckbox} />
//                 <span>Expiry date of any leave remains unchanged whether through previous carry forward or the expiry settings.</span>
//               </label>
//               <label style={style.editorItem}>
//                 <input type="checkbox" checked={y.carryForward.canApplyNextCalendarYear} onChange={(e) => setCF({ canApplyNextCalendarYear: e.target.checked })} style={toggleCheckbox} />
//                 <span>Employees can apply leave for next calendar year</span>
//               </label>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function ProbationEditor({ settings, onChange }) {
//   const set = (patch) => onChange({ ...settings, probation: { ...settings.probation, ...patch } });
//   const setPr = (patch) => set({ prorate: { ...settings.probation.prorate, ...patch } });
//   const setDP = (patch) => set({ duringProbation: { ...settings.probation.duringProbation, ...patch } });
//   const setAp = (patch) => set({ application: { ...settings.probation.application, ...patch } });
//   const pr = settings.probation.prorate; const dp = settings.probation.duringProbation; const ap = settings.probation.application;

//   const smallInput = { ...style.input, width: '50px', display: 'inline-block', padding: '5px' };
//   const toggleCheckbox = { width: '16px', height: '16px' };

//   return (
//     <div style={{ padding: '20px' }}>
//       <div style={style.editorSection}>
//         <div style={style.editorHeader}>Probation</div>
//         <div style={style.editorBody}>
//           <div style={{ border: '1px solid #ccc', borderRadius: '5px', marginBottom: '20px' }}>
//             <div style={{ padding: '10px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', fontSize: '14px' }}>Accrual for Probation</div>
//             <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
//               <div style={{ fontWeight: 'bold' }}>Prorate leave in the 1st month of joining based on</div>
//               <label style={style.editorItem}><input type="radio" name="probate-base" checked={pr.basedOn === "date"} onChange={() => setPr({ basedOn: "date" })} style={toggleCheckbox} /><span>Date of joining</span></label>
//               <label style={style.editorItem}><input type="radio" name="probate-base" checked={pr.basedOn === "range"} onChange={() => setPr({ basedOn: "range" })} style={toggleCheckbox} /><span>Range of date of joining</span></label>
              
//               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', opacity: pr.basedOn === "range" ? 1 : 0.5, pointerEvents: pr.basedOn === "range" ? 'auto' : 'none' }}>
//                 <div style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '5px' }}>
//                   <div>If joining date is between</div>
//                   <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '5px' }}>
//                     <input type="number" min={1} max={31} style={{ ...smallInput, width: '40px' }} value={pr.range1From} onChange={(e) => setPr({ range1From: clamp(Number(e.target.value || 1), 1, 31) })} />
//                     <span>to</span>
//                     <input type="number" min={1} max={31} style={{ ...smallInput, width: '40px' }} value={pr.range1To} onChange={(e) => setPr({ range1To: clamp(Number(e.target.value || 31), 1, 31) })} />
//                     <span>of the month, allocate</span>
//                     <input type="number" min={0} style={{ ...smallInput, width: '40px' }} value={pr.range1Days} onChange={(e) => setPr({ range1Days: Math.max(0, Number(e.target.value || 0)) })} />
//                     <span>days</span>
//                   </div>
//                 </div>
//                 <div style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '5px' }}>
//                   <div>If joining date is between</div>
//                   <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '5px' }}>
//                     <input type="number" min={1} max={31} style={{ ...smallInput, width: '40px' }} value={pr.range2From} onChange={(e) => setPr({ range2From: clamp(Number(e.target.value || 16), 1, 31) })} />
//                     <span>to</span>
//                     <input type="number" min={1} max={31} style={{ ...smallInput, width: '40px' }} value={pr.range2To} onChange={(e) => setPr({ range2To: clamp(Number(e.target.value || 31), 1, 31) })} />
//                     <span>of the month, allocate</span>
//                     <input type="number" min={0} style={{ ...smallInput, width: '40px' }} value={pr.range2Days} onChange={(e) => setPr({ range2Days: Math.max(0, Number(e.target.value || 0)) })} />
//                     <span>days</span>
//                   </div>
//                 </div>
//               </div>

//               <div style={{ fontWeight: 'bold', marginTop: '10px' }}>During probation accrue leave</div>
//               <label style={style.editorItem}><input type="radio" name="prob-start" checked={dp.startMode === "immediately"} onChange={() => setDP({ startMode: "immediately" })} style={toggleCheckbox} /><span>Starting immediately</span></label>
//               <label style={{ ...style.editorItem, opacity: dp.startMode === "after_days" ? 1 : 0.6, pointerEvents: dp.startMode === "after_days" ? 'auto' : 'none' }}>
//                 <input type="radio" name="prob-start" checked={dp.startMode === "after_days"} onChange={() => setDP({ startMode: "after_days" })} style={toggleCheckbox} />
//                 <span>Starting after</span>
//                 <input type="number" min={1} style={smallInput} disabled={dp.startMode !== "after_days"} value={dp.startAfterDays} onChange={(e) => setDP({ startAfterDays: Math.max(1, Number(e.target.value || 1)) })} />
//                 <span>days of date of joining</span>
//               </label>

//               <label style={{ ...style.editorItem, opacity: dp.accrueEveryMonthEnabled ? 1 : 0.6, pointerEvents: dp.accrueEveryMonthEnabled ? 'auto' : 'none' }}>
//                 <input type="checkbox" checked={dp.accrueEveryMonthEnabled} onChange={(e) => setDP({ accrueEveryMonthEnabled: e.target.checked })} style={toggleCheckbox} />
//                 <span>During probation, accrue</span>
//                 <input type="number" min={0} style={smallInput} disabled={!dp.accrueEveryMonthEnabled} value={dp.accrueDaysEveryMonth} onChange={(e) => setDP({ accrueDaysEveryMonth: Math.max(0, Number(e.target.value || 0)) })} />
//                 <span>days of leave every Month</span>
//               </label>
//             </div>
//           </div>

//           <div style={{ border: '1px solid #ccc', borderRadius: '5px' }}>
//             <div style={{ padding: '10px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', fontSize: '14px' }}>Leave Application During Probation</div>
//             <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
//               <label style={{ ...style.editorItem, opacity: ap.canRequestAfterEnabled ? 1 : 0.6, pointerEvents: ap.canRequestAfterEnabled ? 'auto' : 'none' }}>
//                 <input type="checkbox" checked={ap.canRequestAfterEnabled} onChange={(e) => setAp({ canRequestAfterEnabled: e.target.checked })} style={toggleCheckbox} />
//                 <span>New joiners can request leave after</span>
//                 <input type="number" min={0} style={smallInput} disabled={!ap.canRequestAfterEnabled} value={ap.canRequestAfterDays} onChange={(e) => setAp({ canRequestAfterDays: Math.max(0, Number(e.target.value || 0)) })} />
//                 <span>days of their</span>
//                 <select style={style.select} disabled={!ap.canRequestAfterEnabled} value={ap.canRequestAfterBasis} onChange={(e) => setAp({ canRequestAfterBasis: e.target.value })}>
//                   <option value="joining_date">Joining Date</option>
//                 </select>
//               </label>

//               <label style={{ ...style.editorItem, opacity: ap.maxDaysDuringProbationEnabled ? 1 : 0.6, pointerEvents: ap.maxDaysDuringProbationEnabled ? 'auto' : 'none' }}>
//                 <input type="checkbox" checked={ap.maxDaysDuringProbationEnabled} onChange={(e) => setAp({ maxDaysDuringProbationEnabled: e.target.checked })} style={toggleCheckbox} />
//                 <span>Maximum</span>
//                 <input type="number" min={0} style={smallInput} disabled={!ap.maxDaysDuringProbationEnabled} value={ap.maxDaysDuringProbation} onChange={(e) => setAp({ maxDaysDuringProbation: Math.max(0, Number(e.target.value || 0)) })} />
//                 <span>days of leave is allowed during probation</span>
//               </label>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function TypesPicker({ label, items, selected, onChange }) {
//   const [q, setQ] = useState("");
//   const selectedSet = new Set(selected);
//   const filtered = items.filter(
//     (t) =>
//       (t.name || "").toLowerCase().includes(q.toLowerCase()) ||
//       (t.code || "").toLowerCase().includes(q.toLowerCase())
//   );
//   const toggle = (name) => {
//     const next = new Set(selectedSet);
//     next.has(name) ? next.delete(name) : next.add(name);
//     onChange(Array.from(next));
//   };
//   return (
//     <div>
//       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
//         <div style={{ fontWeight: 'bold' }}>{label}</div>
//         <button style={{ background: 'none', border: 'none', color: '#4f46e5', cursor: 'pointer', fontSize: '12px' }} onClick={() => onChange(items.map((i) => i.name))}>
//           Select all
//         </button>
//       </div>
//       <div style={{ border: '1px solid #ccc', borderRadius: '8px' }}>
//         <div style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
//           <div style={{ position: 'relative' }}>
//             <Search size={14} color="#aaa" style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)' }} />
//             <input style={{ ...style.input, paddingLeft: '28px', padding: '5px' }} placeholder="Search types..." value={q} onChange={(e) => setQ(e.target.value)} />
//           </div>
//         </div>
//         <div style={{ maxHeight: '180px', overflow: 'auto', padding: '10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
//           {filtered.map((t) => (
//             <label key={t.code || t.name} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px', padding: '5px', borderRadius: '5px', cursor: 'pointer' }}>
//               <input type="checkbox" checked={selectedSet.has(t.name)} onChange={() => toggle(t.name)} style={{ width: '16px', height: '16px' }} />
//               <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name} {t.shortCode ? `(${t.shortCode})` : ""}</span>
//             </label>
//           ))}
//           {!filtered.length && <div style={{ fontSize: '12px', color: '#777', padding: '10px', textAlign: 'center' }}>No types</div>}
//         </div>
//       </div>
//       {!!selected.length && (
//         <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
//           {selected.map((n) => (<span key={n} style={{ fontSize: '12px', backgroundColor: '#eef2ff', color: '#4f46e5', border: '1px solid #c7d2fe', borderRadius: '5px', padding: '2px 5px' }}>{n}</span>))}
//         </div>
//       )}
//     </div>
//   );
// }


// /* ---------- Main component ---------- */
// export default function LeavePlans() {
//   const [plans, setPlans] = useState([]);
//   const [selectedId, setSelectedId] = useState("default");
//   const [tab, setTab] = useState("config");
//   const [showCreate, setShowCreate] = useState(false);
//   const [createForm, setCreateForm] = useState({ name: "", employees: 0, makeDefault: false });
//   const [createTypes, setCreateTypes] = useState({ regular: [], statutory: [] }); // from catalog
//   const [catalog, setCatalog] = useState({ regular: [], statutory: [] });
//   const [searchQuery, setSearchQuery] = useState("");
//   const [employees, setEmployees] = useState([]); // from DB
//   const [loading, setLoading] = useState(true);

//   const [editLT, setEditLT] = useState(null); // { type, settings, idx, section }
//   const [drawerPage, setDrawerPage] = useState("accrual");

//   const PAGE_LABELS = { accrual: "Accrual", application: "Leave Application", approval: "Approval", yearend: "Year End Processing", probation: "Probation" };
//   const isCompOff = useMemo(() => !!editLT?.type && /comp\s*offs?/i.test(editLT.type), [editLT]);
//   const allowedPages = useMemo(() => (isCompOff ? ["accrual", "application", "approval", "yearend"] : ["accrual", "application", "approval", "yearend", "probation"]), [isCompOff]);

//   useEffect(() => { if (editLT && !allowedPages.includes(drawerPage)) setDrawerPage("accrual"); }, [editLT, allowedPages, drawerPage]);

//   // Initial load from API, fallback to cache, seed default if empty
//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       try {
//         // NOTE: The original code had a dependency on the commented-out `leavePlansApi`, which is now included at the top.
//         // It relies on the existence of `leavePlansApi` to fetch data.
//         const [plansRes, empsRes] = await Promise.allSettled([leavePlansApi.listPlans(), leavePlansApi.listEmployees()]);
//         const serverPlans = plansRes.status === "fulfilled" ? (plansRes.value || []) : null;
//         const serverEmps = empsRes.status === "fulfilled" ? (empsRes.value || []) : [];

//         if (serverPlans && serverPlans.length > 0) {
//           if (!cancelled) {
//             setPlans(serverPlans);
//             setSelectedId(serverPlans.find((p) => p.isDefault)?.id ?? serverPlans[0]?.id ?? "default");
//             localStorage.setItem(STORAGE_KEY, JSON.stringify(serverPlans)); // cache
//           }
//         } else if (!serverPlans) {
//           // API failed: fallback to cache
//           const cached = localStorage.getItem(STORAGE_KEY);
//           if (cached && !cancelled) {
//             const parsed = JSON.parse(cached);
//             setPlans(parsed);
//             setSelectedId(parsed.find((p) => p.isDefault)?.id ?? parsed[0]?.id ?? "default");
//           }
//         } else if (serverPlans && serverPlans.length === 0) {
//           // No plans in DB: seed a default to preserve original UX
//           const seed = {
//             name: "Leave Plan",
//             isDefault: true,
//             period: { startMonth: "Jan", endMonth: "Dec" },
//             assignments: { employeeIds: [] },
//             config: [],
//             statutory: [],
//           };
//           const created = await leavePlansApi.createPlan(seed);
//           if (!cancelled) {
//             const next = [created];
//             setPlans(next);
//             setSelectedId(created.id);
//             localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
//           }
//         }

//         if (!cancelled) setEmployees(serverEmps.map((e) => ({ id: String(e.id ?? e.Emp_id ?? e.emp_id ?? e.empId), name: e.name ?? e.Emp_name ?? e.Full_Name ?? e.fullName ?? "Unknown", dept: e.dept ?? e.Department ?? e.department ?? "", email: e.email ?? e.Work_email ?? e.workEmail ?? "" })));
//       } catch {
//         // Fallback to cache on any fatal error
//         const cached = localStorage.getItem(STORAGE_KEY);
//         if (cached && !cancelled) {
//           const parsed = JSON.parse(cached);
//           setPlans(parsed);
//           setSelectedId(parsed.find((p) => p.isDefault)?.id ?? parsed[0]?.id ?? "default");
//         }
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     })();
//     setCatalog(readCatalogTypes());
//     return () => { cancelled = true; };
//   }, []);

//   const persistCache = (next) => localStorage.setItem(STORAGE_KEY, JSON.stringify(next));

//   const selectedPlan = useMemo(() => plans.find((p) => p.id === selectedId), [plans, selectedId]);

//   const filteredPlans = useMemo(() => {
//     if (!searchQuery.trim()) return plans;
//     const q = searchQuery.toLowerCase();
//     return plans.filter((p) => p.name.toLowerCase().includes(q));
//   }, [plans, searchQuery]);

//   // Optimistic update with server sync
//   const updatePlanServer = async (planId, patcher) => {
//     const current = plans.find((p) => p.id === planId);
//     if (!current) return;
//     const nextPlan = patcher(current);
//     const nextPlans = plans.map((p) => (p.id === planId ? nextPlan : p));
//     setPlans(nextPlans);
//     persistCache(nextPlans);
//     try {
//       const saved = await leavePlansApi.updatePlan(planId, nextPlan);
//       // Merge server response to avoid drift (e.g., timestamps)
//       const merged = plans.map((p) => (p.id === planId ? { ...nextPlan, ...saved } : p));
//       setPlans(merged);
//       persistCache(merged);
//     } catch (e) {
//       // Rollback on error (why: keep UI consistent if server rejects)
//       const rolledBack = plans.map((p) => (p.id === planId ? current : p));
//       setPlans(rolledBack);
//       persistCache(rolledBack);
//       console.error("Failed to update plan:", e);
//       alert("Failed to save changes. Please try again.");
//     }
//   };

//   const updateSelected = (patch) => {
//     if (!selectedPlan) return;
//     updatePlanServer(selectedPlan.id, (cur) => ({ ...cur, ...patch }));
//   };

//   const buildConfigFromSelections = (regularNames) =>
//     regularNames.map((name) => {
//       let quota = "12 Days";
//       let eoy = "Reset to zero";
//       if (/earned/i.test(name)) eoy = "Carry forward all";
//       if (/comp\s*off/i.test(name)) quota = "0";
//       return { type: name, quota, eoy };
//     });

//   const buildStatFromSelections = (names) =>
//     names.map((name) => {
//       let quota = "0 Days";
//       if (/maternity/i.test(name)) quota = "182 Days";
//       else if (/paternity/i.test(name)) quota = "5 Days";
//       else if (/floater/i.test(name)) quota = "2 Days";
//       return { type: name, quota };
//     });

//   const onViewRow = (row, section = "config") => {
//     const plan = selectedPlan;
//     const list = section === "statutory" ? plan.statutory : plan.config;
//     const idx = list.findIndex((c) => c.type === row.type);
//     const item = list[idx];
//     const settings = item?.settings ? { ...defaultSettings, ...item.settings } : { ...defaultSettings };
//     setEditLT({ type: row.type, settings, idx, section });
//     setDrawerPage("accrual");
//   };

//   const saveTypeSettings = () => {
//     if (!selectedPlan || !editLT) return;
//     const patcher = (cur) => {
//       if (editLT.section === "statutory") {
//         const newStat = cur.statutory.map((c, i) => (i === editLT.idx ? { ...c, settings: editLT.settings } : c));
//         return { ...cur, statutory: newStat };
//       }
//       const newConfig = cur.config.map((c, i) => (i === editLT.idx ? { ...c, settings: editLT.settings } : c));
//       return { ...cur, config: newConfig };
//     };
//     updatePlanServer(selectedPlan.id, patcher);
//     setEditLT(null);
//   };

//   const allLeaveTypes = useMemo(() => {
//     if (!selectedPlan) return [];
//     const a = selectedPlan.config.map((c) => c.type);
//     const b = selectedPlan.statutory.map((s) => s.type);
//     return Array.from(new Set([...a, ...b]));
//   }, [selectedPlan]);

//   const createPlan = async () => {
//     const name = createForm.name.trim();
//     if (!name) return;
//     const payload = {
//       name,
//       isDefault: !!createForm.makeDefault,
//       period: { startMonth: "Jan", endMonth: "Dec" },
//       assignments: { employeeIds: [] },
//       config: buildConfigFromSelections(createTypes.regular),
//       statutory: buildStatFromSelections(createTypes.statutory),
//     };
//     try {
//       const created = await leavePlansApi.createPlan(payload);
//       // If making default, ensure others flip to false locally (why: UX parity)
//       const updated = (plans || []).map((p) => (payload.isDefault ? { ...p, isDefault: false } : p));
//       const next = [...updated, created];
//       setPlans(next);
//       setSelectedId(created.id);
//       persistCache(next);
//       setShowCreate(false);
//       setCreateForm({ name: "", employees: 0, makeDefault: false });
//       setCreateTypes({ regular: [], statutory: [] });
//     } catch (e) {
//       console.error(e);
//       alert("Failed to create plan. Please try again.");
//     }
//   };

//   const setDefault = (id) => {
//     updatePlanServer(id, (cur) => ({ ...cur, isDefault: true }));
//     // Locally unset others for immediate feedback
//     const next = plans.map((p) => ({ ...p, isDefault: p.id === id }));
//     setPlans(next);
//     persistCache(next);
//   };

//   if (loading) {
//     return (
//       <div style={style.container}>
//         <div style={style.mainContent}>
//           <div style={{ padding: '20px', textAlign: 'center', color: '#555' }}>Loading leave plans…</div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div style={style.container}>
//       <div style={style.mainContent}>
//         {/* Header */}
//         <div style={style.header}>
//           <div>
//             <h1 style={{ margin: 0, fontSize: '24px' }}>Leave Plans</h1>
//             <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#555' }}>Configure leave policies/plans for various groups of employees</p>
//           </div>
//           <button
//             style={style.buttonPrimary}
//             onClick={() => { setCatalog(readCatalogTypes()); setShowCreate(true); }}
//           >
//             <Plus size={16} style={{ marginRight: '5px' }} />
//             Create Leave Plan
//           </button>
//         </div>

//         <div style={{ display: 'flex', gap: '20px' }}>
//           {/* Sidebar */}
//           <aside style={{ width: '25%' }}>
//             <div style={style.card}>
//               <div style={style.cardHeader}>
//                 <Settings size={16} style={{ marginRight: '5px' }} />
//                 Leave Plans
//               </div>
//               <div style={{ padding: '15px' }}>
//                 <div style={{ position: 'relative', marginBottom: '15px' }}>
//                   <Search size={16} color="#aaa" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
//                   <input
//                     style={{ ...style.input, paddingLeft: '30px' }}
//                     placeholder="Search plans..."
//                     value={searchQuery}
//                     onChange={(e) => setSearchQuery(e.target.value)}
//                   />
//                 </div>
//                 <div style={{ maxHeight: '580px', overflowY: 'auto', paddingRight: '5px' }}>
//                   {filteredPlans.map((p) => (
//                     <button
//                       key={p.id}
//                       onClick={() => setSelectedId(p.id)}
//                       style={style.planItem(selectedId === p.id)}
//                     >
//                       <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
//                         <div style={{ flex: 1, minWidth: 0 }}>
//                           <div style={{ fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '5px' }}>
//                             {p.isDefault && (
//                               <Star size={14} fill={selectedId === p.id ? "yellow" : "#facc15"} color={selectedId === p.id ? "yellow" : "#facc15"} />
//                             )}
//                             {p.name}
//                           </div>
//                           <div style={{ fontSize: '12px', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '5px', color: selectedId === p.id ? '#eee' : '#777' }}>
//                             <Users size={12} />
//                             {(p.employeesCount ?? p.assignments?.employeeIds?.length ?? 0)} Employees
//                           </div>
//                         </div>
//                       </div>
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </aside>

//           {/* Main Content */}
//           <section style={{ flex: 1 }}>
//             {selectedPlan && (
//               <div style={style.card}>
//                 {/* Plan Header */}
//                 <div style={{ padding: '20px', borderBottom: '1px solid #e0e0e0', backgroundColor: '#f0f4ff' }}>
//                   <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '15px' }}>
//                     <div style={{ flex: 1 }}>
//                       <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px' }}>
//                         {selectedPlan.name}
//                         {selectedPlan.isDefault && (
//                           <span style={{ fontSize: '12px', padding: '3px 8px', backgroundColor: '#fef3c7', color: '#b45309', borderRadius: '15px', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
//                             <Star size={12} fill="currentColor" />
//                             DEFAULT
//                           </span>
//                         )}
//                       </h2>
//                       <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px', fontSize: '14px', color: '#555' }}>
//                         <Calendar size={16} />
//                         <span style={{ fontWeight: 'bold' }}>Plan Period:</span>
//                         <select
//                           style={style.select}
//                           value={selectedPlan.period.startMonth}
//                           onChange={(e) => updateSelected({ period: { ...selectedPlan.period, startMonth: e.target.value } })}
//                         >
//                           {months.map((m) => (<option key={m}>{m}</option>))}
//                         </select>
//                         <span style={{ color: '#aaa', fontWeight: 'bold' }}>—</span>
//                         <select
//                           style={style.select}
//                           value={selectedPlan.period.endMonth}
//                           onChange={(e) => updateSelected({ period: { ...selectedPlan.period, endMonth: e.target.value } })}
//                         >
//                           {months.map((m) => (<option key={m}>{m}</option>))}
//                         </select>
//                         <button
//                           style={{ ...style.buttonSecondary, fontSize: '14px', border: selectedPlan.isDefault ? '2px solid #facc15' : '2px solid #ccc', color: selectedPlan.isDefault ? '#b45309' : '#555', backgroundColor: selectedPlan.isDefault ? '#fef3c7' : 'white' }}
//                           onClick={() => setDefault(selectedPlan.id)}
//                         >
//                           <Star size={16} fill={selectedPlan.isDefault ? "currentColor" : "none"} style={{ marginRight: '5px' }} />
//                           {selectedPlan.isDefault ? "Default Plan" : "Make Default"}
//                         </button>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Tabs */}
//                   <div style={{ marginTop: '20px', display: 'inline-flex', border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#eee' }}>
//                     <button style={style.tabButton(tab === "config")} onClick={() => setTab("config")}>Configuration</button>
//                     <button style={style.tabButton(tab === "employees")} onClick={() => setTab("employees")}>Employees</button>
//                   </div>
//                 </div>

//                 {/* Content */}
//                 <div style={{ padding: '20px' }}>
//                   {tab === "config" && (
//                     <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
//                       <div>
//                         <h3 style={{ fontSize: '16px', marginBottom: '15px' }}>Leave Configuration</h3>
//                         <div style={{ border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden' }}>
//                           <div style={{ overflowX: 'auto' }}>
//                             <table style={style.table}>
//                               <thead>
//                                 <tr>
//                                   <th style={style.th}>Leave Type</th>
//                                   <th style={style.th}>Quota</th>
//                                   <th style={style.th}>End of Year Processing</th>
//                                   <th style={{ ...style.th, textAlign: 'right' }}>Action</th>
//                                 </tr>
//                               </thead>
//                               <tbody>
//                                 {selectedPlan.config.length === 0 && (
//                                   <tr><td colSpan={4} style={{ ...style.td, textAlign: 'center', color: '#777' }}>No leave types added to this plan yet.</td></tr>
//                                 )}
//                                 {selectedPlan.config.map((r, idx) => (
//                                   <tr key={`${r.type}-${idx}`} style={{ transition: 'background-color 0.2s' }}>
//                                     <td style={{ ...style.td, fontWeight: 'bold' }}>{r.type}</td>
//                                     <td style={style.td}>{r.quota}</td>
//                                     <td style={style.td}>{r.eoy}</td>
//                                     <td style={{ ...style.td, textAlign: 'right' }}>
//                                       <button style={{ background: 'none', border: 'none', color: '#4f46e5', cursor: 'pointer', fontSize: '14px' }} onClick={() => onViewRow(r, "config")}>View Details</button>
//                                     </td>
//                                   </tr>
//                                 ))}
//                               </tbody>
//                             </table>
//                           </div>
//                         </div>
//                       </div>

//                       <div>
//                         <h3 style={{ fontSize: '16px', marginBottom: '15px' }}>Statutory/Incidental Leave</h3>
//                         <div style={{ border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden' }}>
//                           <div style={{ overflowX: 'auto' }}>
//                             <table style={style.table}>
//                               <thead>
//                                 <tr>
//                                   <th style={style.th}>Leave Type</th>
//                                   <th style={style.th}>Quota</th>
//                                   <th style={{ ...style.th, textAlign: 'right' }}>Actions</th>
//                                 </tr>
//                               </thead>
//                               <tbody>
//                                 {selectedPlan.statutory.length === 0 && (
//                                   <tr><td colSpan={3} style={{ ...style.td, textAlign: 'center', color: '#777' }}>No statutory/incident-based types added to this plan yet.</td></tr>
//                                 )}
//                                 {selectedPlan.statutory.map((s, idx) => (
//                                   <tr key={`${s.type}-${idx}`} style={{ transition: 'background-color 0.2s' }}>
//                                     <td style={{ ...style.td, fontWeight: 'bold' }}>{s.type}</td>
//                                     <td style={style.td}>{s.quota}</td>
//                                     <td style={{ ...style.td, textAlign: 'right' }}>
//                                       <button style={{ background: 'none', border: 'none', color: '#4f46e5', cursor: 'pointer', fontSize: '14px' }} onClick={() => onViewRow(s, "statutory")}>View Details</button>
//                                     </td>
//                                   </tr>
//                                 ))}
//                               </tbody>
//                             </table>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   )}

//                   {tab === "employees" && (
//                     <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
//                       <div>
//                         <h3 style={{ fontSize: '16px', marginBottom: '5px' }}>Assign Employees</h3>
//                         <p style={{ fontSize: '14px', color: '#555' }}>
//                           Select employees to assign to <span style={{ fontWeight: 'bold' }}>{selectedPlan.name}</span>
//                         </p>
//                       </div>
//                       <EmployeeMultiSelect
//                         value={selectedPlan.assignments?.employeeIds || []}
//                         employees={employees}
//                         onChange={async (ids) => {
//                           // Optimistic local update
//                           const nextPlans = plans.map((p) =>
//                             p.id === selectedId
//                               ? { ...p, assignments: { employeeIds: ids }, employeesCount: ids.length }
//                               : p
//                           );
//                           setPlans(nextPlans);
//                           persistCache(nextPlans);
//                           try {
//                             await leavePlansApi.updateAssignments(selectedId, ids);
//                           } catch (e) {
//                             console.error(e);
//                             alert("Failed to update assignments. Reverting.");
//                             // Revert to server truth by refetching plan list
//                             try {
//                               const fresh = await leavePlansApi.listPlans();
//                               setPlans(fresh);
//                               persistCache(fresh);
//                             } catch { /* keep local */ }
//                           }
//                         }}
//                       />
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )}

//             {/* Upgrade Card */}
//             <div style={{ padding: '20px', backgroundColor: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: '10px' }}>
//               <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
//                 <div style={{ padding: '10px', backgroundColor: '#e0e7ff', borderRadius: '5px' }}><Settings size={24} color="#4f46e5" /></div>
//                 <div style={{ flex: 1 }}>
//                   <h3 style={{ fontWeight: 'bold', margin: '0 0 5px 0' }}>Rule-Based Assignment</h3>
//                   <p style={{ fontSize: '14px', color: '#555', margin: '0 0 10px 0' }}>Upgrade to automatically assign policies based on custom rules like department, location, and job role.</p>
//                   <button style={style.buttonPrimary}>
//                     Contact Support
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </section>
//         </div>
//       </div>

//       {/* Create Modal */}
//       {showCreate && (
//         <Modal
//           title="Create Leave Plan"
//           onClose={() => { setShowCreate(false); setCreateTypes({ regular: [], statutory: [] }); }}
//           footer={
//             <>
//               <button style={{ padding: '10px 15px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }} onClick={() => setShowCreate(false)}>Cancel</button>
//               <button style={{ ...style.buttonPrimary, padding: '10px 15px', fontSize: '14px' }} onClick={createPlan}>Create Plan</button>
//             </>
//           }
//           wide
//         >
//           <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
//             <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '15px' }}>
//               <div>
//                 <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Plan Name</label>
//                 <input value={createForm.name} onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))} style={style.input} placeholder="e.g., Leave Plan (EU)" />
//               </div>
//               <div>
//                 <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Initial Employee Count</label>
//                 <input type="number" min={0} value={createForm.employees} onChange={(e) => setCreateForm((f) => ({ ...f, employees: e.target.value }))} style={style.input} placeholder="0" />
//               </div>
//             </div>

//             <label style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '10px', border: '1px solid #ccc', borderRadius: '8px', cursor: 'pointer' }}>
//               <input type="checkbox" checked={createForm.makeDefault} onChange={(e) => setCreateForm((f) => ({ ...f, makeDefault: e.target.checked }))} style={{ width: '16px', height: '16px' }} />
//               <div style={{ flex: 1 }}>
//                 <div style={{ fontWeight: 'bold' }}>Set as default plan</div>
//                 <div style={{ fontSize: '12px', color: '#777' }}>This will be applied to all new employees</div>
//               </div>
//             </label>

//             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
//               <TypesPicker label="Regular Leave Types (from catalog)" items={catalog.regular} selected={createTypes.regular} onChange={(v) => setCreateTypes((s) => ({ ...s, regular: v }))} />
//               <TypesPicker label="Statutory/Incidental Leave Types (from catalog)" items={catalog.statutory} selected={createTypes.statutory} onChange={(v) => setCreateTypes((s) => ({ ...s, statutory: v }))} />
//             </div>

//             <div style={{ padding: '10px', backgroundColor: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: '5px', fontSize: '12px', color: '#4f46e5' }}>
//               Tip: If you don’t pick any leave types here, the plan will be created empty. You can add types later.
//             </div>
//           </div>
//         </Modal>
//       )}

//       {/* Drawer */}
//       <Drawer
//         title={editLT ? `Configure • ${editLT.type}` : ""}
//         open={!!editLT}
//         onClose={() => setEditLT(null)}
//         footer={
//           <>
//             <button style={{ padding: '10px 15px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }} onClick={() => setEditLT(null)}>Cancel</button>
//             <button style={{ ...style.buttonPrimary, padding: '10px 15px', fontSize: '14px' }} onClick={saveTypeSettings}>Save</button>
//           </>
//         }
//       >
//         {editLT && (
//           <div style={{ height: '100%', display: 'flex' }}>
//             <div style={{ width: '180px', borderRight: '1px solid #e0e0e0', padding: '15px', display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: '#f9f9f9' }}>
//               <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#777', textTransform: 'uppercase', marginBottom: '10px' }}>Settings</div>
//               {allowedPages.map((p) => (
//                 <button key={p} style={{ width: '100%', textAlign: 'left', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', backgroundColor: drawerPage === p ? 'white' : 'transparent', color: drawerPage === p ? 'black' : '#555' }} onClick={() => setDrawerPage(p)}>
//                   {PAGE_LABELS[p]}
//                 </button>
//               ))}
//               {!isCompOff && (<button style={{ width: '100%', textAlign: 'left', padding: '10px', borderRadius: '5px', border: '1px solid #eee', fontSize: '14px', color: '#ccc' }} disabled>Notice Period</button>)}
//             </div>

//             <div style={{ flex: 1, overflowY: 'auto' }}>
//               {drawerPage === "accrual" && (<AccrualEditor settings={editLT.settings} onChange={(s) => setEditLT((prev) => ({ ...prev, settings: s }))} />)}
//               {drawerPage === "application" && (<LeaveApplicationEditor settings={editLT.settings} onChange={(s) => setEditLT((prev) => ({ ...prev, settings: s }))} allLeaveTypes={allLeaveTypes.filter((t) => t !== editLT.type)} />)}
//               {drawerPage === "approval" && (<ApprovalEditor settings={editLT.settings} onChange={(s) => setEditLT((prev) => ({ ...prev, settings: s }))} />)}
//               {drawerPage === "yearend" && (<YearEndProcessingEditor settings={editLT.settings} onChange={(s) => setEditLT((prev) => ({ ...prev, settings: s }))} />)}
//               {drawerPage === "probation" && !isCompOff && (<ProbationEditor settings={editLT.settings} onChange={(s) => setEditLT((prev) => ({ ...prev, settings: s }))} />)}
//             </div>
//           </div>
//         )}
//       </Drawer>
//     </div>
//   );
// }





// File: src/api/leavePlansApi.js
/* Minimal client for Leave Plans API. Only "why" comments preserved. */

const API_BASE = "/api/leave/plans";

async function jsonFetch(url, options = {}) {
  const res = await fetch(url, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText} ${text ? `- ${text}` : ""}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const leavePlansApi = {
  async listPlans() {
    return jsonFetch(`${API_BASE}`);
  },
  async createPlan(payload) {
    return jsonFetch(`${API_BASE}`, { method: "POST", body: JSON.stringify(payload) });
  },
  async updatePlan(id, payload) {
    return jsonFetch(`${API_BASE}/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
  },
  async updateAssignments(id, employeeIds) {
    return jsonFetch(`${API_BASE}/${encodeURIComponent(id)}/assignments`, {
      method: "PUT",
      body: JSON.stringify({ employeeIds }),
    });
  },
  async listEmployees() {
    return jsonFetch(`${API_BASE}/employees`);
  },
};



// File: src/components/TimeAttend/Leave/LeavePlans.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Search, Plus, X, ChevronDown, Users, Calendar, Settings, Star } from "lucide-react";
// import { leavePlansApi } from "../../../api/leavePlansApi";

const STORAGE_KEY = "ta_leave_plans_v1";
const TYPES_KEY = "ta_leave_types_v1"; // catalog stays local-only for now

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

/* ---------- helpers ---------- */
function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }

function readCatalogTypes() {
  try {
    const raw = localStorage.getItem(TYPES_KEY);
    if (!raw) return { regular: [], statutory: [] };
    const items = JSON.parse(raw) || [];
    const regular = []; const statutory = [];
    items.forEach((t) => {
      const section = (t.section || "").toLowerCase();
      if (section.includes("statutory") || section.includes("incidental") || /maternity|paternity|floater/i.test(t.name || "")) {
        statutory.push(t);
      } else {
        regular.push(t);
      }
    });
    return { regular, statutory };
  } catch { return { regular: [], statutory: [] }; }
}

/* ---------- UI bits (Simplified non-Tailwind) ---------- */

// Inline styles for simplicity
const style = {
  container: { padding: '20px', backgroundColor: '#f4f7fa', minHeight: '100vh' },
  mainContent: { maxWidth: '1200px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
  buttonPrimary: { padding: '10px 20px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  buttonSecondary: { padding: '10px 15px', backgroundColor: 'white', color: '#4f46e5', border: '1px solid #4f46e5', borderRadius: '8px', cursor: 'pointer' },
  sidebar: { width: '25%', float: 'left', paddingRight: '20px' },
  contentArea: { width: '75%', float: 'left' },
  card: { backgroundColor: 'white', border: '1px solid #e0e0e0', borderRadius: '10px', overflow: 'hidden', marginBottom: '20px' },
  cardHeader: { padding: '15px', borderBottom: '1px solid #e0e0e0', backgroundColor: '#f0f4ff', fontWeight: 'bold' },
  tabButton: (isActive) => ({ padding: '10px 15px', border: 'none', cursor: 'pointer', backgroundColor: isActive ? 'white' : 'transparent', borderBottom: isActive ? '2px solid #4f46e5' : 'none' }),
  input: { padding: '8px 10px', border: '1px solid #ccc', borderRadius: '5px', width: '100%' },
  select: { padding: '8px 10px', border: '1px solid #ccc', borderRadius: '5px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 15px', textAlign: 'left', borderBottom: '1px solid #e0e0e0', backgroundColor: '#f9f9f9', fontSize: '12px', color: '#555' },
  td: { padding: '12px 15px', borderBottom: '1px solid #e0e0e0', fontSize: '14px' },
  planItem: (isSelected) => ({ display: 'block', width: '100%', padding: '12px', marginBottom: '8px', borderRadius: '8px', border: '1px solid #ccc', backgroundColor: isSelected ? '#4f46e5' : '#f9f9f9', color: isSelected ? 'white' : 'black', textAlign: 'left', cursor: 'pointer' }),
  modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 50 },
  modalContent: (wide) => ({ position: 'relative', backgroundColor: 'white', borderRadius: '10px', width: wide ? '90%' : '500px', maxHeight: '90vh', overflow: 'hidden' }),
  drawerOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 50 },
  drawerContent: { position: 'fixed', right: 0, top: 0, height: '100%', width: '800px', backgroundColor: 'white', boxShadow: '-5px 0 15px rgba(0,0,0,0.1)' },
  editorSection: { border: '1px solid #e0e0e0', borderRadius: '8px', marginBottom: '20px' },
  editorHeader: { padding: '12px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', cursor: 'pointer' },
  editorBody: { padding: '15px', fontSize: '14px' },
  editorItem: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' },
};

function Modal({ title, onClose, children, footer, wide = false }) {
  return (
    <div style={style.modalOverlay}>
      <div style={{ ...style.modalContent(wide), maxWidth: wide ? '1000px' : '500px' }}>
        <div style={{ padding: '15px', borderBottom: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f7f7f7' }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={20} color="#555" />
          </button>
        </div>
        <div style={{ padding: '20px', maxHeight: 'calc(90vh - 120px)', overflowY: 'auto' }}>{children}</div>
        {footer && <div style={{ padding: '15px', borderTop: '1px solid #e0e0e0', backgroundColor: '#f7f7f7', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>{footer}</div>}
      </div>
    </div>
  );
}

function Drawer({ title, open, onClose, footer, children }) {
  if (!open) return null;
  return (
    <div style={style.drawerOverlay}>
      <div style={style.drawerContent}>
        <div style={{ padding: '15px', borderBottom: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={20} color="#555" />
          </button>
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>{children}</div>
        {footer && <div style={{ padding: '15px', borderTop: '1px solid #e0e0e0', backgroundColor: '#f7f7f7', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>{footer}</div>}
      </div>
    </div>
  );
}

function EmployeeMultiSelect({ value, onChange, employees }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const selected = new Set(value);
  const filtered = (employees || []).filter(
    (e) =>
      (e.name || "").toLowerCase().includes(q.toLowerCase()) ||
      (e.dept || "").toLowerCase().includes(q.toLowerCase())
  );
  const toggle = (id) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    onChange(Array.from(next));
  };

  const selectedNames = useMemo(() => {
    return value.map(id => (employees || []).find(e => e.id === id)?.name).filter(Boolean);
  }, [value, employees]);

  return (
    <div style={{ position: 'relative' }}>
      <button
        style={{ ...style.input, textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        onClick={() => setOpen((v) => !v)}
      >
        <span style={{ color: '#555' }}>
          {value.length ? `${value.length} employee${value.length > 1 ? "s" : ""} selected` : "Select employees"}
        </span>
        <ChevronDown size={16} style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
      </button>
      {open && (
        <div style={{ position: 'absolute', zIndex: 20, marginTop: '5px', width: '100%', border: '1px solid #ccc', borderRadius: '10px', backgroundColor: 'white', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <div style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>
            <div style={{ position: 'relative' }}>
              <Search size={16} color="#aaa" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                style={{ ...style.input, paddingLeft: '30px' }}
                placeholder="Search employees..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>
          <div style={{ maxHeight: '256px', overflow: 'auto' }}>
            {filtered.map((e) => (
              <label key={e.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 15px', fontSize: '14px', cursor: 'pointer', borderBottom: '1px solid #eee' }}>
                <input
                  type="checkbox"
                  checked={selected.has(e.id)}
                  onChange={() => toggle(e.id)}
                  style={{ width: '16px', height: '16px' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.name}</div>
                  <div style={{ fontSize: '12px', color: '#777' }}>{e.dept || e.email || ""}</div>
                </div>
              </label>
            ))}
            {!filtered.length && <div style={{ padding: '15px', textAlign: 'center', color: '#777', fontSize: '14px' }}>No employees found</div>}
          </div>
          <div style={{ padding: '10px', borderTop: '1px solid #e0e0e0', backgroundColor: '#f9f9f9' }}>
            <button style={{ ...style.buttonPrimary, width: '100%' }} onClick={() => setOpen(false)}>
              Done
            </button>
          </div>
        </div>
      )}
      {!!selectedNames.length && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '10px' }}>
          {selectedNames.map((name, index) => {
            const id = value[index]; // Use index to get ID
            return (
              <span key={id} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 8px', fontSize: '12px', backgroundColor: '#eef2ff', color: '#4f46e5', borderRadius: '5px', border: '1px solid #c7d2fe' }}>
                {name}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggle(id);
                  }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  <X size={12} color="#4f46e5" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}


/* ---------- Leave-type settings defaults - NO CHANGE ---------- */
const defaultSettings = {
  quota: { mode: "yearly", days: 12 },
  accrual: { mode: "periodic", frequency: "monthly", onWhen: "last", day: 1, variesEachMonth: false },
  restrictions: {
    expiresEnabled: false, expiresUnit: "day", expiresAfter: 0, restrictOnAttendance: false,
    noAccrualIfOnLeaveEnabled: false, noAccrualIfOnLeaveDays: 30,
    noAccrualIfBalanceExceedsEnabled: false, maxBalanceDays: 20,
    noAwardIfJoinAfterEnabled: false, joinAfterDay: 6,
  },
  extra: {
    allowManagersGrant: false, canTakeMoreEnabled: false, canTakeMoreDays: 0,
    scope: "within", negBalanceRule: "adjust_pay",
  },
  leaveApplication: {
    rules: {
      allowHalfDay: true, allowQuarterDay: false, priorNoticeNeeded: false,
      limitBackdatedEnabled: true, withinDays: 28, beforeNthEnabled: false, beforeNthDay: 1,
      roundEnabled: false, roundFrom: "days", roundTo: "full-day", commentMandatory: true,
    },
    restrictions: {
      preventSelfApply: false, attachmentsEnabled: true, attachmentsIfMoreThanDays: 3,
      notAllowedEarlierEnabled: false, notAllowedEarlierDays: 0, cannotUseSameYearAccrued: false,
      unavailableWhenBalanceEnabled: false, unavailableTypes: [],
      cannotAvailWithEnabled: false, cannotAvailWithTypes: [],
      noFutureBasedOnExpectedAccrual: false, minRequestWhenBalanceMoreEnabled: false,
      balanceMoreThanDays: 0, minRequestDays: 0, managerCannotOverride: false,
    },
    usageLimits: { maxConsecutiveEnabled: false, maxConsecutiveDays: 5 },
  },
  approval: { requiresApproval: true, level1: "Reporting Manager", autoApproveIfMissing: false, muteEmails: false },
  yearEnd: {
    encashmentAllowed: false,
    carryForward: {
      mode: "reset_to_zero", carryUptoDays: 0, carriedForwardExpireEnabled: false,
      carriedForwardExpireInDays: 1, expiryUnchangedRegardlessOfPrevCF: false,
      canApplyNextCalendarYear: false,
    },
  },
  probation: {
    prorate: { basedOn: "range", range1From: 1, range1To: 15, range1Days: 1, range2From: 16, range2To: 31, range2Days: 0 },
    duringProbation: { startMode: "immediately", startAfterDays: 1, accrueEveryMonthEnabled: false, accrueDaysEveryMonth: 1 },
    application: { canRequestAfterEnabled: true, canRequestAfterDays: 0, canRequestAfterBasis: "joining_date", maxDaysDuringProbationEnabled: false, maxDaysDuringProbation: 0 },
  },
};


function AccrualEditor({ settings, onChange }) {
  const set = (patch) => onChange({ ...settings, ...patch });
  const setQ = (patch) => set({ quota: { ...settings.quota, ...patch } });
  const setA = (patch) => set({ accrual: { ...settings.accrual, ...patch } });
  const setE = (patch) => set({ extra: { ...settings.extra, ...patch } });
  const setR = (patch) => set({ restrictions: { ...settings.restrictions, ...patch } });
  
  const smallInput = { ...style.input, width: '80px', display: 'inline-block', padding: '5px' };
  const toggleCheckbox = { width: '16px', height: '16px' };

  return (
    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      <div style={style.editorSection}>
        <div style={style.editorHeader}>Quota</div>
        <div style={style.editorBody}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <label style={style.editorItem}>
              <input type="radio" name="quota-mode" checked={settings.quota.mode === "yearly"} onChange={() => setQ({ mode: "yearly" })} style={toggleCheckbox} />
              <span>Yearly quota:</span>
              <input type="number" min={0} style={{ ...smallInput, width: '60px' }} disabled={settings.quota.mode !== "yearly"} value={settings.quota.days} onChange={(e) => setQ({ days: Math.max(0, Number(e.target.value || 0)) })} />
              <span>days</span>
            </label>
            <label style={style.editorItem}>
              <input type="radio" name="quota-mode" checked={settings.quota.mode === "unlimited"} onChange={() => setQ({ mode: "unlimited" })} style={toggleCheckbox} />
              <span>Unlimited</span>
            </label>
          </div>
        </div>
      </div>

      <div style={style.editorSection}>
        <div style={style.editorHeader}>Allocation & Accrual Rate</div>
        <div style={style.editorBody}>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '15px' }}>
            <input type="radio" name="acc-mode" checked={settings.accrual.mode === "periodic"} onChange={() => setA({ mode: "periodic" })} style={{ ...toggleCheckbox, marginTop: '5px' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold' }}>Leave accrued periodically</div>
              {settings.accrual.mode === "periodic" && (
                <div style={{ marginTop: '10px', border: '1px solid #ccc', borderRadius: '5px', padding: '10px', backgroundColor: '#f9f9f9' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', fontSize: '14px' }}>
                    <span>Accrue leave</span>
                    <select style={style.select} value={settings.accrual.frequency} onChange={(e) => setA({ frequency: e.target.value })}>
                      <option value="monthly">Once every month</option>
                      <option value="quarterly">Every quarter</option>
                    </select>
                    <span>on</span>
                    <select style={style.select} value={settings.accrual.onWhen} onChange={(e) => setA({ onWhen: e.target.value })}>
                      <option value="last">Last day</option>
                      <option value="day">Nth day</option>
                    </select>
                    {settings.accrual.onWhen === "day" && (
                      <>
                        <input type="number" min={1} max={28} style={{ ...smallInput, width: '50px' }} value={settings.accrual.day} onChange={(e) => setA({ day: clamp(Number(e.target.value || 1), 1, 28) })} />
                        <span>of the month</span>
                      </>
                    )}
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px', marginTop: '10px' }}>
                    <input type="checkbox" checked={settings.accrual.variesEachMonth} onChange={(e) => setA({ variesEachMonth: e.target.checked })} style={toggleCheckbox} />
                    <span>Leave accrual varies each month</span>
                  </label>
                </div>
              )}
            </div>
          </label>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '15px' }}>
            <input type="radio" name="acc-mode" checked={settings.accrual.mode === "attendance"} onChange={() => setA({ mode: "attendance" })} style={{ ...toggleCheckbox, marginTop: '5px' }} />
            <div>
              <div style={{ fontWeight: 'bold' }}>Leave accrues based on attendance</div>
              {settings.accrual.mode === "attendance" && (
                <div style={{ fontSize: '12px', color: '#777', marginTop: '5px' }}>Accrual will be computed from attendance rules.</div>
              )}
            </div>
          </label>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <input type="radio" name="acc-mode" checked={settings.accrual.mode === "immediate"} onChange={() => setA({ mode: "immediate" })} style={{ ...toggleCheckbox, marginTop: '5px' }} />
            <div><div style={{ fontWeight: 'bold' }}>Leave quota available immediately</div></div>
          </label>
        </div>
      </div>

      <div style={style.editorSection}>
        <details open>
          <summary style={style.editorHeader}>Accrual Restrictions</summary>
          <div style={style.editorBody}>
            <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: settings.restrictions.expiresEnabled ? 1 : 0.6 }}>
              <input type="checkbox" checked={settings.restrictions.expiresEnabled} onChange={(e) => setR({ expiresEnabled: e.target.checked })} style={toggleCheckbox} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 'bold' }}>Leave expires</div>
                <div style={{ marginTop: '5px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '5px' }}>
                  <select style={style.select} disabled={!settings.restrictions.expiresEnabled} value={settings.restrictions.expiresUnit} onChange={(e) => setR({ expiresUnit: e.target.value })}>
                    <option value="day">Day</option><option value="month">Month</option><option value="year">Year</option>
                  </select>
                  <span>after</span>
                  <input type="number" min={0} style={{ ...smallInput, width: '50px' }} disabled={!settings.restrictions.expiresEnabled} value={settings.restrictions.expiresAfter} onChange={(e) => setR({ expiresAfter: Math.max(0, Number(e.target.value || 0)) })} />
                  <span>from the date of credit</span>
                </div>
              </div>
            </label>

            <label style={style.editorItem}>
              <input type="checkbox" checked={settings.restrictions.restrictOnAttendance} onChange={(e) => setR({ restrictOnAttendance: e.target.checked })} style={toggleCheckbox} />
              <span>Restrict accrual based on attendance</span>
            </label>

            <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: settings.restrictions.noAccrualIfOnLeaveEnabled ? 1 : 0.6 }}>
              <input type="checkbox" checked={settings.restrictions.noAccrualIfOnLeaveEnabled} onChange={(e) => setR({ noAccrualIfOnLeaveEnabled: e.target.checked })} style={toggleCheckbox} />
              <div style={{ flex: 1 }}>
                No leave is accrued if an employee is on leave for more than{" "}
                <input type="number" min={0} style={{ ...smallInput, width: '50px' }} disabled={!settings.restrictions.noAccrualIfOnLeaveEnabled}
                       value={settings.restrictions.noAccrualIfOnLeaveDays} onChange={(e) => setR({ noAccrualIfOnLeaveDays: Math.max(0, Number(e.target.value || 0)) })} />
                days in previous accrual period
              </div>
            </label>

            <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: settings.restrictions.noAccrualIfBalanceExceedsEnabled ? 1 : 0.6 }}>
              <input type="checkbox" checked={settings.restrictions.noAccrualIfBalanceExceedsEnabled} onChange={(e) => setR({ noAccrualIfBalanceExceedsEnabled: e.target.checked })} style={toggleCheckbox} />
              <div style={{ flex: 1 }}>
                No leave is accrued when the total leave balance exceeds{" "}
                <input type="number" min={0} style={{ ...smallInput, width: '50px' }} disabled={!settings.restrictions.noAccrualIfBalanceExceedsEnabled}
                       value={settings.restrictions.maxBalanceDays} onChange={(e) => setR({ maxBalanceDays: Math.max(0, Number(e.target.value || 0)) })} />
                days
              </div>
            </label>

            <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: settings.restrictions.noAwardIfJoinAfterEnabled ? 1 : 0.6 }}>
              <input type="checkbox" checked={settings.restrictions.noAwardIfJoinAfterEnabled} onChange={(e) => setR({ noAwardIfJoinAfterEnabled: e.target.checked })} style={toggleCheckbox} />
              <div style={{ flex: 1 }}>
                No leave is awarded to employees if the joining date is after{" "}
                <input type="number" min={1} max={31} style={{ ...smallInput, width: '40px' }} disabled={!settings.restrictions.noAwardIfJoinAfterEnabled}
                       value={settings.restrictions.joinAfterDay} onChange={(e) => setR({ joinAfterDay: clamp(Number(e.target.value || 1), 1, 31) })} />
                th day of the month.
              </div>
            </label>
          </div>
        </details>
      </div>
      
      <div style={style.editorSection}>
        <div style={style.editorHeader}>Extra Leave</div>
        <div style={style.editorBody}>
          <label style={{ ...style.editorItem, alignItems: 'flex-start', marginBottom: '15px' }}>
            <input type="checkbox" checked={settings.extra.allowManagersGrant} onChange={(e) => setE({ allowManagersGrant: e.target.checked })} style={toggleCheckbox} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold' }}>Allow Reporting Managers to grant more leave than accrued balance</div>
              <div style={{ color: '#777', fontSize: '12px' }}>Global admins, HR managers, etc., retain the authority to do so regardless.</div>
            </div>
          </label>

          <div style={{ border: '1px solid #ccc', borderRadius: '5px', padding: '10px' }}>
            <label style={{ ...style.editorItem, opacity: settings.extra.canTakeMoreEnabled ? 1 : 0.6 }}>
              <input type="checkbox" checked={settings.extra.canTakeMoreEnabled} onChange={(e) => setE({ canTakeMoreEnabled: e.target.checked })} style={toggleCheckbox} />
              <span>Employee can take</span>
              <input type="number" min={0} style={{ ...smallInput, width: '50px' }} disabled={!settings.extra.canTakeMoreEnabled}
                     value={settings.extra.canTakeMoreDays} onChange={(e) => setE({ canTakeMoreDays: Math.max(0, Number(e.target.value || 0)) })} />
              <span>leave more than their balance</span>
            </label>

            <div style={{ marginTop: '10px', paddingLeft: '15px', borderLeft: '3px solid #ccc', opacity: settings.extra.canTakeMoreEnabled ? 1 : 0.5, pointerEvents: settings.extra.canTakeMoreEnabled ? 'auto' : 'none' }}>
              <label style={style.editorItem}>
                <input type="radio" name="scope" checked={settings.extra.scope === "within"} onChange={() => setE({ scope: "within" })} style={toggleCheckbox} />
                <span>Within yearly quota</span>
              </label>
              <label style={style.editorItem}>
                <input type="radio" name="scope" checked={settings.extra.scope === "beyond"} onChange={() => setE({ scope: "beyond" })} style={toggleCheckbox} />
                <span>Beyond yearly quota</span>
              </label>

              {settings.extra.scope === "beyond" && (
                <div style={{ marginTop: '10px', border: '1px solid #ddd', borderRadius: '5px', padding: '10px', backgroundColor: '#f9f9f9' }}>
                  <div style={{ marginBottom: '5px' }}>Negative balance at the end of the year will be</div>
                  <select style={style.select} value={settings.extra.negBalanceRule} onChange={(e) => setE({ negBalanceRule: e.target.value })}>
                    <option value="adjust_pay">Adjusted against pay</option>
                    <option value="lapse">Lapse (reset to zero)</option>
                    <option value="carry_forward_neg">Carry forward negative</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LeaveTypePicker({ allTypes, value, onChange, disabled }) {
  const setVal = (type) => {
    const has = value.includes(type);
    const next = has ? value.filter((t) => t !== type) : [...value, type];
    onChange(next);
  };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', opacity: disabled ? 0.5 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
      {allTypes.map((t) => (
        <label key={t} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px', padding: '5px', border: '1px solid #ccc', borderRadius: '5px', cursor: 'pointer' }}>
          <input type="checkbox" checked={value.includes(t)} onChange={() => setVal(t)} style={{ width: '16px', height: '16px' }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t}</span>
        </label>
      ))}
    </div>
  );
}

function LeaveApplicationEditor({ settings, onChange, allLeaveTypes }) {
  const set = (patch) => onChange({ ...settings, leaveApplication: { ...settings.leaveApplication, ...patch } });
  const setRules = (patch) => set({ rules: { ...settings.leaveApplication.rules, ...patch } });
  const setRes = (patch) => set({ restrictions: { ...settings.leaveApplication.restrictions, ...patch } });
  const setUse = (patch) => set({ usageLimits: { ...settings.leaveApplication.usageLimits, ...patch } });
  const rules = settings.leaveApplication.rules; const res = settings.leaveApplication.restrictions; const use = settings.leaveApplication.usageLimits;

  const smallInput = { ...style.input, width: '50px', display: 'inline-block', padding: '5px' };
  const toggleCheckbox = { width: '16px', height: '16px' };

  return (
    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={style.editorSection}>
        <details open>
          <summary style={style.editorHeader}>Leave Application Rules</summary>
          <div style={style.editorBody}>
            <label style={style.editorItem}><input type="checkbox" checked={rules.allowHalfDay} onChange={(e) => setRules({ allowHalfDay: e.target.checked })} style={toggleCheckbox} /><span>Allow half day leave</span></label>
            <label style={style.editorItem}><input type="checkbox" checked={rules.allowQuarterDay} onChange={(e) => setRules({ allowQuarterDay: e.target.checked })} style={toggleCheckbox} /><span>Allow quarter day leave</span></label>
            <label style={style.editorItem}><input type="checkbox" checked={rules.priorNoticeNeeded} onChange={(e) => setRules({ priorNoticeNeeded: e.target.checked })} style={toggleCheckbox} /><span>Prior notice needed</span></label>
            
            <div style={{ border: '1px solid #ccc', borderRadius: '5px', padding: '10px', marginTop: '10px' }}>
              <label style={style.editorItem}>
                <input type="checkbox" checked={rules.limitBackdatedEnabled} onChange={(e) => setRules({ limitBackdatedEnabled: e.target.checked })} style={toggleCheckbox} />
                <span style={{ fontWeight: 'bold' }}>Limit backdated leave applications</span>
              </label>
              <div style={{ marginTop: '10px', marginLeft: '20px', opacity: rules.limitBackdatedEnabled ? 1 : 0.6, pointerEvents: rules.limitBackdatedEnabled ? 'auto' : 'none' }}>
                <label style={style.editorItem}>
                  <span>Within</span>
                  <input type="number" min={0} style={smallInput} value={rules.withinDays} onChange={(e) => setRules({ withinDays: Math.max(0, Number(e.target.value || 0)) })} />
                  <span>days of leave</span>
                </label>
                <label style={style.editorItem}>
                  <input type="checkbox" checked={rules.beforeNthEnabled} onChange={(e) => setRules({ beforeNthEnabled: e.target.checked })} style={toggleCheckbox} />
                  <span>Before</span>
                  <input type="number" min={1} max={31} style={smallInput} disabled={!rules.beforeNthEnabled} value={rules.beforeNthDay} onChange={(e) => setRules({ beforeNthDay: clamp(Number(e.target.value || 1), 1, 31) })} />
                  <span>th day of the month for past-dated leave</span>
                </label>
              </div>
            </div>
            
            <div style={style.editorItem}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <input type="checkbox" checked={rules.roundEnabled} onChange={(e) => setRules({ roundEnabled: e.target.checked })} style={toggleCheckbox} />
                <span>Round leave balances</span>
              </label>
              <select style={style.select} disabled={!rules.roundEnabled} value={rules.roundFrom} onChange={(e) => setRules({ roundFrom: e.target.value })}>
                <option value="hours">hours</option><option value="0.25-day">0.25 day</option><option value="0.5-day">0.5 day</option><option value="days">days</option>
              </select>
              <span style={{ opacity: rules.roundEnabled ? 1 : 0.6 }}>to the</span>
              <select style={style.select} disabled={!rules.roundEnabled} value={rules.roundTo} onChange={(e) => setRules({ roundTo: e.target.value })}>
                <option value="nearest-0.25">nearest 0.25 day</option><option value="nearest-0.5">nearest 0.5 day</option><option value="full-day">full day</option>
              </select>
            </div>
            <label style={style.editorItem}><input type="checkbox" checked={rules.commentMandatory} onChange={(e) => setRules({ commentMandatory: e.target.checked })} style={toggleCheckbox} /><span>Comment is mandatory when requesting</span></label>
          </div>
        </details>
      </div>

      <div style={style.editorSection}>
        <details open>
          <summary style={style.editorHeader}>Leave Application Restrictions</summary>
          <div style={style.editorBody}>
            <label style={style.editorItem}><input type="checkbox" checked={res.preventSelfApply} onChange={(e) => setRes({ preventSelfApply: e.target.checked })} style={toggleCheckbox} /><span>Prevent employees to view and apply for this leave on their own</span></label>
            
            <label style={{ ...style.editorItem, opacity: res.attachmentsEnabled ? 1 : 0.6, pointerEvents: res.attachmentsEnabled ? 'auto' : 'none' }}>
              <input type="checkbox" checked={res.attachmentsEnabled} onChange={(e) => setRes({ attachmentsEnabled: e.target.checked })} style={toggleCheckbox} />
              <span>Attachments are mandatory if the leave request exceeds</span>
              <input type="number" min={0} style={smallInput} disabled={!res.attachmentsEnabled} value={res.attachmentsIfMoreThanDays} onChange={(e) => setRes({ attachmentsIfMoreThanDays: Math.max(0, Number(e.target.value || 0)) })} />
              <span>days</span>
            </label>
            
            <label style={{ ...style.editorItem, opacity: res.notAllowedEarlierEnabled ? 1 : 0.6, pointerEvents: res.notAllowedEarlierEnabled ? 'auto' : 'none' }}>
              <input type="checkbox" checked={res.notAllowedEarlierEnabled} onChange={(e) => setRes({ notAllowedEarlierEnabled: e.target.checked })} style={toggleCheckbox} />
              <span>Leave applications are not allowed earlier than</span>
              <input type="number" min={0} style={smallInput} disabled={!res.notAllowedEarlierEnabled} value={res.notAllowedEarlierDays} onChange={(e) => setRes({ notAllowedEarlierDays: Math.max(0, Number(e.target.value || 0)) })} />
              <span>days before the leave start date</span>
            </label>
            
            <label style={style.editorItem}><input type="checkbox" checked={res.cannotUseSameYearAccrued} onChange={(e) => setRes({ cannotUseSameYearAccrued: e.target.checked })} style={toggleCheckbox} /><span>Leave cannot be used by employees in the same year they are accrued</span></label>

            <div style={{ marginTop: '10px' }}>
              <label style={style.editorItem}>
                <input type="checkbox" checked={res.unavailableWhenBalanceEnabled} onChange={(e) => setRes({ unavailableWhenBalanceEnabled: e.target.checked })} style={toggleCheckbox} />
                <span>This leave is unavailable when there is balance in</span>
              </label>
              <LeaveTypePicker allTypes={allLeaveTypes} value={res.unavailableTypes} onChange={(v) => setRes({ unavailableTypes: v })} disabled={!res.unavailableWhenBalanceEnabled} />
            </div>

            <div style={{ marginTop: '10px' }}>
              <label style={style.editorItem}>
                <input type="checkbox" checked={res.cannotAvailWithEnabled} onChange={(e) => setRes({ cannotAvailWithEnabled: e.target.checked })} style={toggleCheckbox} />
                <span>Cannot be availed along with</span>
              </label>
              <LeaveTypePicker allTypes={allLeaveTypes} value={res.cannotAvailWithTypes} onChange={(v) => setRes({ cannotAvailWithTypes: v })} disabled={!res.cannotAvailWithEnabled} />
            </div>

            <label style={style.editorItem}><input type="checkbox" checked={res.noFutureBasedOnExpectedAccrual} onChange={(e) => setRes({ noFutureBasedOnExpectedAccrual: e.target.checked })} style={toggleCheckbox} /><span>Employees cannot request leave with future dates based on expected accrual</span></label>

            <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: res.minRequestWhenBalanceMoreEnabled ? 1 : 0.6, pointerEvents: res.minRequestWhenBalanceMoreEnabled ? 'auto' : 'none' }}>
              <input type="checkbox" checked={res.minRequestWhenBalanceMoreEnabled} onChange={(e) => setRes({ minRequestWhenBalanceMoreEnabled: e.target.checked })} style={toggleCheckbox} />
              <span style={{ flex: 1 }}>
                If the leave balance is more than{" "}
                <input type="number" min={0} style={smallInput} disabled={!res.minRequestWhenBalanceMoreEnabled} value={res.balanceMoreThanDays} onChange={(e) => setRes({ balanceMoreThanDays: Math.max(0, Number(e.target.value || 0)) })} />
                days, a minimum{" "}
                <input type="number" min={0} style={smallInput} disabled={!res.minRequestWhenBalanceMoreEnabled} value={res.minRequestDays} onChange={(e) => setRes({ minRequestDays: Math.max(0, Number(e.target.value || 0)) })} />
                days of leave must be requested at a time
              </span>
            </label>

            <label style={style.editorItem}><input type="checkbox" checked={res.managerCannotOverride} onChange={(e) => setRes({ managerCannotOverride: e.target.checked })} style={toggleCheckbox} /><span>Manager cannot override restrictions when requesting on behalf of the employee</span></label>
          </div>
        </details>
      </div>

      <div style={style.editorSection}>
        <details>
          <summary style={style.editorHeader}>Leave Usage Limits</summary>
          <div style={style.editorBody}>
            <label style={{ ...style.editorItem, alignItems: 'flex-start', opacity: use.maxConsecutiveEnabled ? 1 : 0.6, pointerEvents: use.maxConsecutiveEnabled ? 'auto' : 'none' }}>
              <input type="checkbox" checked={use.maxConsecutiveEnabled} onChange={(e) => setUse({ maxConsecutiveEnabled: e.target.checked })} style={toggleCheckbox} />
              <span style={{ flex: 1 }}>
                Employee cannot avail more than{" "}
                <input type="number" min={1} style={smallInput} disabled={!use.maxConsecutiveEnabled} value={use.maxConsecutiveDays} onChange={(e) => setUse({ maxConsecutiveDays: Math.max(1, Number(e.target.value || 1)) })} />
                consecutive working day of leave
              </span>
            </label>
          </div>
        </details>
      </div>
    </div>
  );
}

function ApprovalEditor({ settings, onChange }) {
  const set = (patch) => onChange({ ...settings, approval: { ...settings.approval, ...patch } });
  const a = settings.approval;
  const toggleCheckbox = { width: '16px', height: '16px' };

  return (
    <div style={{ padding: '20px' }}>
      <div style={style.editorSection}>
        <div style={style.editorHeader}>Approval</div>
        <div style={style.editorBody}>
          <label style={style.editorItem}><input type="checkbox" checked={a.requiresApproval} onChange={(e) => set({ requiresApproval: e.target.checked })} style={toggleCheckbox} /><span>Leave request requires an approval</span></label>
          <div style={{ border: '1px solid #ccc', borderRadius: '5px', marginTop: '15px', opacity: a.requiresApproval ? 1 : 0.5, pointerEvents: a.requiresApproval ? 'auto' : 'none' }}>
            <div style={{ padding: '10px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', fontSize: '14px' }}>Approval Chain</div>
            <div style={{ padding: '15px' }}>
              <div style={{ fontSize: '12px', color: '#777', marginBottom: '8px' }}>LEVEL 1 • Approval</div>
              <div style={{ border: '1px solid #ddd', borderRadius: '5px', padding: '10px', backgroundColor: '#f9f9f9' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Assignees</div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 10px', borderRadius: '5px', border: '1px solid #c7d2fe', backgroundColor: '#eef2ff', fontSize: '14px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#ccc', color: '#555', fontSize: '12px', fontWeight: 'bold' }}>RM</span>
                  Reporting Manager
                </div>
              </div>
            </div>
            <div style={{ padding: '15px', borderTop: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <label style={style.editorItem}><input type="checkbox" checked={a.autoApproveIfMissing} onChange={(e) => set({ autoApproveIfMissing: e.target.checked })} style={toggleCheckbox} /><span>Auto-approve if approver is missing</span></label>
              <label style={style.editorItem}><input type="checkbox" checked={a.muteEmails} onChange={(e) => set({ muteEmails: e.target.checked })} style={toggleCheckbox} /><span>Do not email approvers for every request</span></label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function YearEndProcessingEditor({ settings, onChange }) {
  const set = (patch) => onChange({ ...settings, yearEnd: { ...settings.yearEnd, ...patch } });
  const setCF = (patch) => set({ carryForward: { ...settings.yearEnd.carryForward, ...patch } });
  const y = settings.yearEnd;
  const smallInput = { ...style.input, width: '50px', display: 'inline-block', padding: '5px' };
  const toggleCheckbox = { width: '16px', height: '16px' };

  return (
    <div style={{ padding: '20px' }}>
      <div style={style.editorSection}>
        <div style={style.editorHeader}>Year End Processing</div>
        <div style={style.editorBody}>
          <div style={{ border: '1px solid #ccc', borderRadius: '5px', marginBottom: '20px' }}>
            <div style={{ padding: '10px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', fontSize: '14px' }}>Encashment</div>
            <div style={{ padding: '15px' }}><label style={style.editorItem}><input type="checkbox" checked={y.encashmentAllowed} onChange={(e) => set({ encashmentAllowed: e.target.checked })} style={toggleCheckbox} /><span>Leave encashment is allowed</span></label></div>
          </div>
          <div style={{ border: '1px solid #ccc', borderRadius: '5px' }}>
            <div style={{ padding: '10px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', fontSize: '14px' }}>Carry Forward</div>
            <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <label style={style.editorItem}>
                <span>What happens to the remaining leave balances (if any) at the end of the year?</span>
                <select style={style.select} value={y.carryForward.mode} onChange={(e) => setCF({ mode: e.target.value })}>
                  <option value="reset_to_zero">Reset to zero</option>
                  <option value="carry_all">Carry forward all</option>
                  <option value="carry_upto">Carry forward up to</option>
                </select>
                {y.carryForward.mode === "carry_upto" && (
                  <>
                    <input type="number" min={0} style={smallInput} value={y.carryForward.carryUptoDays} onChange={(e) => setCF({ carryUptoDays: Math.max(0, Number(e.target.value || 0)) })} />
                    <span>days</span>
                  </>
                )}
              </label>
              <label style={{ ...style.editorItem, opacity: y.carryForward.carriedForwardExpireEnabled ? 1 : 0.6, pointerEvents: y.carryForward.carriedForwardExpireEnabled ? 'auto' : 'none' }}>
                <input type="checkbox" checked={y.carryForward.carriedForwardExpireEnabled} onChange={(e) => setCF({ carriedForwardExpireEnabled: e.target.checked })} style={toggleCheckbox} />
                <span>Carried forward leave expire in</span>
                <input type="number" min={1} style={smallInput} disabled={!y.carryForward.carriedForwardExpireEnabled} value={y.carryForward.carriedForwardExpireInDays} onChange={(e) => setCF({ carriedForwardExpireInDays: Math.max(1, Number(e.target.value || 1)) })} />
                <span>days</span>
              </label>
              <label style={style.editorItem}>
                <input type="checkbox" checked={y.carryForward.expiryUnchangedRegardlessOfPrevCF} onChange={(e) => setCF({ expiryUnchangedRegardlessOfPrevCF: e.target.checked })} style={toggleCheckbox} />
                <span>Expiry date of any leave remains unchanged whether through previous carry forward or the expiry settings.</span>
              </label>
              <label style={style.editorItem}>
                <input type="checkbox" checked={y.carryForward.canApplyNextCalendarYear} onChange={(e) => setCF({ canApplyNextCalendarYear: e.target.checked })} style={toggleCheckbox} />
                <span>Employees can apply leave for next calendar year</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProbationEditor({ settings, onChange }) {
  const set = (patch) => onChange({ ...settings, probation: { ...settings.probation, ...patch } });
  const setPr = (patch) => set({ prorate: { ...settings.probation.prorate, ...patch } });
  const setDP = (patch) => set({ duringProbation: { ...settings.probation.duringProbation, ...patch } });
  const setAp = (patch) => set({ application: { ...settings.probation.application, ...patch } });
  const pr = settings.probation.prorate; const dp = settings.probation.duringProbation; const ap = settings.probation.application;

  const smallInput = { ...style.input, width: '50px', display: 'inline-block', padding: '5px' };
  const toggleCheckbox = { width: '16px', height: '16px' };

  return (
    <div style={{ padding: '20px' }}>
      <div style={style.editorSection}>
        <div style={style.editorHeader}>Probation</div>
        <div style={style.editorBody}>
          <div style={{ border: '1px solid #ccc', borderRadius: '5px', marginBottom: '20px' }}>
            <div style={{ padding: '10px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', fontSize: '14px' }}>Accrual for Probation</div>
            <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div style={{ fontWeight: 'bold' }}>Prorate leave in the 1st month of joining based on</div>
              <label style={style.editorItem}><input type="radio" name="probate-base" checked={pr.basedOn === "date"} onChange={() => setPr({ basedOn: "date" })} style={toggleCheckbox} /><span>Date of joining</span></label>
              <label style={style.editorItem}><input type="radio" name="probate-base" checked={pr.basedOn === "range"} onChange={() => setPr({ basedOn: "range" })} style={toggleCheckbox} /><span>Range of date of joining</span></label>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', opacity: pr.basedOn === "range" ? 1 : 0.5, pointerEvents: pr.basedOn === "range" ? 'auto' : 'none' }}>
                <div style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '5px' }}>
                  <div>If joining date is between</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '5px' }}>
                    <input type="number" min={1} max={31} style={{ ...smallInput, width: '40px' }} value={pr.range1From} onChange={(e) => setPr({ range1From: clamp(Number(e.target.value || 1), 1, 31) })} />
                    <span>to</span>
                    <input type="number" min={1} max={31} style={{ ...smallInput, width: '40px' }} value={pr.range1To} onChange={(e) => setPr({ range1To: clamp(Number(e.target.value || 31), 1, 31) })} />
                    <span>of the month, allocate</span>
                    <input type="number" min={0} style={{ ...smallInput, width: '40px' }} value={pr.range1Days} onChange={(e) => setPr({ range1Days: Math.max(0, Number(e.target.value || 0)) })} />
                    <span>days</span>
                  </div>
                </div>
                <div style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '5px' }}>
                  <div>If joining date is between</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '5px' }}>
                    <input type="number" min={1} max={31} style={{ ...smallInput, width: '40px' }} value={pr.range2From} onChange={(e) => setPr({ range2From: clamp(Number(e.target.value || 16), 1, 31) })} />
                    <span>to</span>
                    <input type="number" min={1} max={31} style={{ ...smallInput, width: '40px' }} value={pr.range2To} onChange={(e) => setPr({ range2To: clamp(Number(e.target.value || 31), 1, 31) })} />
                    <span>of the month, allocate</span>
                    <input type="number" min={0} style={{ ...smallInput, width: '40px' }} value={pr.range2Days} onChange={(e) => setPr({ range2Days: Math.max(0, Number(e.target.value || 0)) })} />
                    <span>days</span>
                  </div>
                </div>
              </div>

              <div style={{ fontWeight: 'bold', marginTop: '10px' }}>During probation accrue leave</div>
              <label style={style.editorItem}><input type="radio" name="prob-start" checked={dp.startMode === "immediately"} onChange={() => setDP({ startMode: "immediately" })} style={toggleCheckbox} /><span>Starting immediately</span></label>
              <label style={{ ...style.editorItem, opacity: dp.startMode === "after_days" ? 1 : 0.6, pointerEvents: dp.startMode === "after_days" ? 'auto' : 'none' }}>
                <input type="radio" name="prob-start" checked={dp.startMode === "after_days"} onChange={() => setDP({ startMode: "after_days" })} style={toggleCheckbox} />
                <span>Starting after</span>
                <input type="number" min={1} style={smallInput} disabled={dp.startMode !== "after_days"} value={dp.startAfterDays} onChange={(e) => setDP({ startAfterDays: Math.max(1, Number(e.target.value || 1)) })} />
                <span>days of date of joining</span>
              </label>

              <label style={{ ...style.editorItem, opacity: dp.accrueEveryMonthEnabled ? 1 : 0.6, pointerEvents: dp.accrueEveryMonthEnabled ? 'auto' : 'none' }}>
                <input type="checkbox" checked={dp.accrueEveryMonthEnabled} onChange={(e) => setDP({ accrueEveryMonthEnabled: e.target.checked })} style={toggleCheckbox} />
                <span>During probation, accrue</span>
                <input type="number" min={0} style={smallInput} disabled={!dp.accrueEveryMonthEnabled} value={dp.accrueDaysEveryMonth} onChange={(e) => setDP({ accrueDaysEveryMonth: Math.max(0, Number(e.target.value || 0)) })} />
                <span>days of leave every Month</span>
              </label>
            </div>
          </div>

          <div style={{ border: '1px solid #ccc', borderRadius: '5px' }}>
            <div style={{ padding: '10px 15px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', fontSize: '14px' }}>Leave Application During Probation</div>
            <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <label style={{ ...style.editorItem, opacity: ap.canRequestAfterEnabled ? 1 : 0.6, pointerEvents: ap.canRequestAfterEnabled ? 'auto' : 'none' }}>
                <input type="checkbox" checked={ap.canRequestAfterEnabled} onChange={(e) => setAp({ canRequestAfterEnabled: e.target.checked })} style={toggleCheckbox} />
                <span>New joiners can request leave after</span>
                <input type="number" min={0} style={smallInput} disabled={!ap.canRequestAfterEnabled} value={ap.canRequestAfterDays} onChange={(e) => setAp({ canRequestAfterDays: Math.max(0, Number(e.target.value || 0)) })} />
                <span>days of their</span>
                <select style={style.select} disabled={!ap.canRequestAfterEnabled} value={ap.canRequestAfterBasis} onChange={(e) => setAp({ canRequestAfterBasis: e.target.value })}>
                  <option value="joining_date">Joining Date</option>
                </select>
              </label>

              <label style={{ ...style.editorItem, opacity: ap.maxDaysDuringProbationEnabled ? 1 : 0.6, pointerEvents: ap.maxDaysDuringProbationEnabled ? 'auto' : 'none' }}>
                <input type="checkbox" checked={ap.maxDaysDuringProbationEnabled} onChange={(e) => setAp({ maxDaysDuringProbationEnabled: e.target.checked })} style={toggleCheckbox} />
                <span>Maximum</span>
                <input type="number" min={0} style={smallInput} disabled={!ap.maxDaysDuringProbationEnabled} value={ap.maxDaysDuringProbation} onChange={(e) => setAp({ maxDaysDuringProbation: Math.max(0, Number(e.target.value || 0)) })} />
                <span>days of leave is allowed during probation</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TypesPicker({ label, items, selected, onChange }) {
  const [q, setQ] = useState("");
  const selectedSet = new Set(selected);
  const filtered = items.filter(
    (t) =>
      (t.name || "").toLowerCase().includes(q.toLowerCase()) ||
      (t.code || "").toLowerCase().includes(q.toLowerCase())
  );
  const toggle = (name) => {
    const next = new Set(selectedSet);
    next.has(name) ? next.delete(name) : next.add(name);
    onChange(Array.from(next));
  };
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ fontWeight: 'bold' }}>{label}</div>
        <button style={{ background: 'none', border: 'none', color: '#4f46e5', cursor: 'pointer', fontSize: '12px' }} onClick={() => onChange(items.map((i) => i.name))}>
          Select all
        </button>
      </div>
      <div style={{ border: '1px solid #ccc', borderRadius: '8px' }}>
        <div style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} color="#aaa" style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)' }} />
            <input style={{ ...style.input, paddingLeft: '28px', padding: '5px' }} placeholder="Search types..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div style={{ maxHeight: '180px', overflow: 'auto', padding: '10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {filtered.map((t) => (
            <label key={t.code || t.name} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px', padding: '5px', borderRadius: '5px', cursor: 'pointer' }}>
              <input type="checkbox" checked={selectedSet.has(t.name)} onChange={() => toggle(t.name)} style={{ width: '16px', height: '16px' }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name} {t.shortCode ? `(${t.shortCode})` : ""}</span>
            </label>
          ))}
          {!filtered.length && <div style={{ fontSize: '12px', color: '#777', padding: '10px', textAlign: 'center' }}>No types</div>}
        </div>
      </div>
      {!!selected.length && (
        <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
          {selected.map((n) => (<span key={n} style={{ fontSize: '12px', backgroundColor: '#eef2ff', color: '#4f46e5', border: '1px solid #c7d2fe', borderRadius: '5px', padding: '2px 5px' }}>{n}</span>))}
        </div>
      )}
    </div>
  );
}


/* ---------- Main component ---------- */
export default function LeavePlans() {
  const [plans, setPlans] = useState([]);
  const [selectedId, setSelectedId] = useState("default");
  const [tab, setTab] = useState("config");
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", employees: 0, makeDefault: false });
  const [createTypes, setCreateTypes] = useState({ regular: [], statutory: [] }); // from catalog
  const [catalog, setCatalog] = useState({ regular: [], statutory: [] });
  const [searchQuery, setSearchQuery] = useState("");
  const [employees, setEmployees] = useState([]); // from DB
  const [loading, setLoading] = useState(true);

  const [editLT, setEditLT] = useState(null); // { type, settings, idx, section }
  const [drawerPage, setDrawerPage] = useState("accrual");

  const PAGE_LABELS = { accrual: "Accrual", application: "Leave Application", approval: "Approval", yearend: "Year End Processing", probation: "Probation" };
  const isCompOff = useMemo(() => !!editLT?.type && /comp\s*offs?/i.test(editLT.type), [editLT]);
  const allowedPages = useMemo(() => (isCompOff ? ["accrual", "application", "approval", "yearend"] : ["accrual", "application", "approval", "yearend", "probation"]), [isCompOff]);

  useEffect(() => { if (editLT && !allowedPages.includes(drawerPage)) setDrawerPage("accrual"); }, [editLT, allowedPages, drawerPage]);

  // Initial load from API, fallback to cache, seed default if empty
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // NOTE: The original code had a dependency on the commented-out `leavePlansApi`, which is now included at the top.
        // It relies on the existence of `leavePlansApi` to fetch data.
        const [plansRes, empsRes] = await Promise.allSettled([leavePlansApi.listPlans(), leavePlansApi.listEmployees()]);
        const serverPlans = plansRes.status === "fulfilled" ? (plansRes.value || []) : null;
        const serverEmps = empsRes.status === "fulfilled" ? (empsRes.value || []) : [];

        if (serverPlans && serverPlans.length > 0) {
          if (!cancelled) {
            setPlans(serverPlans);
            setSelectedId(serverPlans.find((p) => p.isDefault)?.id ?? serverPlans[0]?.id ?? "default");
            localStorage.setItem(STORAGE_KEY, JSON.stringify(serverPlans)); // cache
          }
        } else if (!serverPlans) {
          // API failed: fallback to cache
          const cached = localStorage.getItem(STORAGE_KEY);
          if (cached && !cancelled) {
            const parsed = JSON.parse(cached);
            setPlans(parsed);
            setSelectedId(parsed.find((p) => p.isDefault)?.id ?? parsed[0]?.id ?? "default");
          }
        } else if (serverPlans && serverPlans.length === 0) {
          // No plans in DB: seed a default to preserve original UX
          const seed = {
            name: "Leave Plan",
            isDefault: true,
            period: { startMonth: "Jan", endMonth: "Dec" },
            assignments: { employeeIds: [] },
            config: [],
            statutory: [],
          };
          const created = await leavePlansApi.createPlan(seed);
          if (!cancelled) {
            const next = [created];
            setPlans(next);
            setSelectedId(created.id);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          }
        }

        if (!cancelled) setEmployees(serverEmps.map((e) => ({ id: String(e.id ?? e.Emp_id ?? e.emp_id ?? e.empId), name: e.name ?? e.Emp_name ?? e.Full_Name ?? e.fullName ?? "Unknown", dept: e.dept ?? e.Department ?? e.department ?? "", email: e.email ?? e.Work_email ?? e.workEmail ?? "" })));
      } catch {
        // Fallback to cache on any fatal error
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached && !cancelled) {
          const parsed = JSON.parse(cached);
          setPlans(parsed);
          setSelectedId(parsed.find((p) => p.isDefault)?.id ?? parsed[0]?.id ?? "default");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    setCatalog(readCatalogTypes());
    return () => { cancelled = true; };
  }, []);

  const persistCache = (next) => localStorage.setItem(STORAGE_KEY, JSON.stringify(next));

  const selectedPlan = useMemo(() => plans.find((p) => p.id === selectedId), [plans, selectedId]);

  const filteredPlans = useMemo(() => {
    if (!searchQuery.trim()) return plans;
    const q = searchQuery.toLowerCase();
    return plans.filter((p) => p.name.toLowerCase().includes(q));
  }, [plans, searchQuery]);

  // Optimistic update with server sync
  const updatePlanServer = async (planId, patcher) => {
    const current = plans.find((p) => p.id === planId);
    if (!current) return;
    const nextPlan = patcher(current);
    const nextPlans = plans.map((p) => (p.id === planId ? nextPlan : p));
    setPlans(nextPlans);
    persistCache(nextPlans);
    try {
      const saved = await leavePlansApi.updatePlan(planId, nextPlan);
      // Merge server response to avoid drift (e.g., timestamps)
      const merged = plans.map((p) => (p.id === planId ? { ...nextPlan, ...saved } : p));
      setPlans(merged);
      persistCache(merged);
    } catch (e) {
      // Rollback on error (why: keep UI consistent if server rejects)
      const rolledBack = plans.map((p) => (p.id === planId ? current : p));
      setPlans(rolledBack);
      persistCache(rolledBack);
      console.error("Failed to update plan:", e);
      alert("Failed to save changes. Please try again.");
    }
  };

  const updateSelected = (patch) => {
    if (!selectedPlan) return;
    updatePlanServer(selectedPlan.id, (cur) => ({ ...cur, ...patch }));
  };

  const buildConfigFromSelections = (regularNames) =>
    regularNames.map((name) => {
      let quota = "12 Days";
      let eoy = "Reset to zero";
      if (/earned/i.test(name)) eoy = "Carry forward all";
      if (/comp\s*off/i.test(name)) quota = "0";
      return { type: name, quota, eoy };
    });

  const buildStatFromSelections = (names) =>
    names.map((name) => {
      let quota = "0 Days";
      if (/maternity/i.test(name)) quota = "182 Days";
      else if (/paternity/i.test(name)) quota = "5 Days";
      else if (/floater/i.test(name)) quota = "2 Days";
      return { type: name, quota };
    });

  const onViewRow = (row, section = "config") => {
    const plan = selectedPlan;
    const list = section === "statutory" ? plan.statutory : plan.config;
    const idx = list.findIndex((c) => c.type === row.type);
    const item = list[idx];
    const settings = item?.settings ? { ...defaultSettings, ...item.settings } : { ...defaultSettings };
    setEditLT({ type: row.type, settings, idx, section });
    setDrawerPage("accrual");
  };

  const saveTypeSettings = () => {
    if (!selectedPlan || !editLT) return;
    const patcher = (cur) => {
      if (editLT.section === "statutory") {
        const newStat = cur.statutory.map((c, i) => (i === editLT.idx ? { ...c, settings: editLT.settings } : c));
        return { ...cur, statutory: newStat };
      }
      const newConfig = cur.config.map((c, i) => (i === editLT.idx ? { ...c, settings: editLT.settings } : c));
      return { ...cur, config: newConfig };
    };
    updatePlanServer(selectedPlan.id, patcher);
    setEditLT(null);
  };

  const allLeaveTypes = useMemo(() => {
    if (!selectedPlan) return [];
    const a = selectedPlan.config.map((c) => c.type);
    const b = selectedPlan.statutory.map((s) => s.type);
    return Array.from(new Set([...a, ...b]));
  }, [selectedPlan]);

  const createPlan = async () => {
    const name = createForm.name.trim();
    if (!name) return;
    const payload = {
      name,
      isDefault: !!createForm.makeDefault,
      period: { startMonth: "Jan", endMonth: "Dec" },
      assignments: { employeeIds: [] },
      config: buildConfigFromSelections(createTypes.regular),
      statutory: buildStatFromSelections(createTypes.statutory),
    };
    try {
      const created = await leavePlansApi.createPlan(payload);
      // If making default, ensure others flip to false locally (why: UX parity)
      const updated = (plans || []).map((p) => (payload.isDefault ? { ...p, isDefault: false } : p));
      const next = [...updated, created];
      setPlans(next);
      setSelectedId(created.id);
      persistCache(next);
      setShowCreate(false);
      setCreateForm({ name: "", employees: 0, makeDefault: false });
      setCreateTypes({ regular: [], statutory: [] });
    } catch (e) {
      console.error(e);
      alert("Failed to create plan. Please try again.");
    }
  };

  const setDefault = (id) => {
    updatePlanServer(id, (cur) => ({ ...cur, isDefault: true }));
    // Locally unset others for immediate feedback
    const next = plans.map((p) => ({ ...p, isDefault: p.id === id }));
    setPlans(next);
    persistCache(next);
  };

  if (loading) {
    return (
      <div style={style.container}>
        <div style={style.mainContent}>
          <div style={{ padding: '20px', textAlign: 'center', color: '#555' }}>Loading leave plans…</div>
        </div>
      </div>
    );
  }

  return (
    <div style={style.container}>
      <div style={style.mainContent}>
        {/* Header */}
        <div style={style.header}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px' }}>Leave Plans</h1>
            <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#555' }}>Configure leave policies/plans for various groups of employees</p>
          </div>
          <button
            style={style.buttonPrimary}
            onClick={() => { setCatalog(readCatalogTypes()); setShowCreate(true); }}
          >
            <Plus size={16} style={{ marginRight: '5px' }} />
            Create Leave Plan
          </button>
        </div>

        <div style={{ display: 'flex', gap: '20px' }}>
          {/* Sidebar */}
          <aside style={{ width: '25%' }}>
            <div style={style.card}>
              <div style={style.cardHeader}>
                <Settings size={16} style={{ marginRight: '5px' }} />
                Leave Plans
              </div>
              <div style={{ padding: '15px' }}>
                <div style={{ position: 'relative', marginBottom: '15px' }}>
                  <Search size={16} color="#aaa" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    style={{ ...style.input, paddingLeft: '30px' }}
                    placeholder="Search plans..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div style={{ maxHeight: '580px', overflowY: 'auto', paddingRight: '5px' }}>
                  {filteredPlans.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedId(p.id)}
                      style={style.planItem(selectedId === p.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            {p.isDefault && (
                              <Star size={14} fill={selectedId === p.id ? "yellow" : "#facc15"} color={selectedId === p.id ? "yellow" : "#facc15"} />
                            )}
                            {p.name}
                          </div>
                          <div style={{ fontSize: '12px', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '5px', color: selectedId === p.id ? '#eee' : '#777' }}>
                            <Users size={12} />
                            {(p.employeesCount ?? p.assignments?.employeeIds?.length ?? 0)} Employees
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <section style={{ flex: 1 }}>
            {selectedPlan && (
              <div style={style.card}>
                {/* Plan Header */}
                <div style={{ padding: '20px', borderBottom: '1px solid #e0e0e0', backgroundColor: '#f0f4ff' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '15px' }}>
                    <div style={{ flex: 1 }}>
                      <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {selectedPlan.name}
                        {selectedPlan.isDefault && (
                          <span style={{ fontSize: '12px', padding: '3px 8px', backgroundColor: '#fef3c7', color: '#b45309', borderRadius: '15px', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <Star size={12} fill="currentColor" />
                            DEFAULT
                          </span>
                        )}
                      </h2>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px', fontSize: '14px', color: '#555' }}>
                        <Calendar size={16} />
                        <span style={{ fontWeight: 'bold' }}>Plan Period:</span>
                        <select
                          style={style.select}
                          value={selectedPlan.period.startMonth}
                          onChange={(e) => updateSelected({ period: { ...selectedPlan.period, startMonth: e.target.value } })}
                        >
                          {months.map((m) => (<option key={m}>{m}</option>))}
                        </select>
                        <span style={{ color: '#aaa', fontWeight: 'bold' }}>—</span>
                        <select
                          style={style.select}
                          value={selectedPlan.period.endMonth}
                          onChange={(e) => updateSelected({ period: { ...selectedPlan.period, endMonth: e.target.value } })}
                        >
                          {months.map((m) => (<option key={m}>{m}</option>))}
                        </select>
                        <button
                          style={{ ...style.buttonSecondary, fontSize: '14px', border: selectedPlan.isDefault ? '2px solid #facc15' : '2px solid #ccc', color: selectedPlan.isDefault ? '#b45309' : '#555', backgroundColor: selectedPlan.isDefault ? '#fef3c7' : 'white' }}
                          onClick={() => setDefault(selectedPlan.id)}
                        >
                          <Star size={16} fill={selectedPlan.isDefault ? "currentColor" : "none"} style={{ marginRight: '5px' }} />
                          {selectedPlan.isDefault ? "Default Plan" : "Make Default"}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Tabs */}
                  <div style={{ marginTop: '20px', display: 'inline-flex', border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#eee' }}>
                    <button style={style.tabButton(tab === "config")} onClick={() => setTab("config")}>Configuration</button>
                    <button style={style.tabButton(tab === "employees")} onClick={() => setTab("employees")}>Employees</button>
                  </div>
                </div>

               {/* Content */}
<div style={{ padding: '20px' }}>
  {tab === "config" && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                      <div>
                        <h3 style={{ fontSize: '16px', marginBottom: '15px' }}>Leave Configuration</h3>
                        <div style={{ border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden' }}>
                          <div style={{ overflowX: 'auto' }}>
                            <table style={style.table}>
                              <thead>
                                <tr>
                                  <th style={style.th}>Leave Type</th>
                                  <th style={style.th}>Quota</th>
                                  <th style={style.th}>End of Year Processing</th>
                                  <th style={{ ...style.th, textAlign: 'right' }}>Action</th>
                                </tr>
                              </thead>
                              <tbody>
                                {selectedPlan.config.length === 0 && (
                                  <tr><td colSpan={4} style={{ ...style.td, textAlign: 'center', color: '#777' }}>No leave types added to this plan yet.</td></tr>
                                )}
                                {selectedPlan.config.map((r, idx) => (
                                  <tr key={`${r.type}-${idx}`} style={{ transition: 'background-color 0.2s' }}>
                                    <td style={{ ...style.td, fontWeight: 'bold' }}>{r.type}</td>
                                    <td style={style.td}>{r.quota}</td>
                                    <td style={style.td}>{r.eoy}</td>
                                    <td style={{ ...style.td, textAlign: 'right' }}>
                                      <button style={{ background: 'none', border: 'none', color: '#4f46e5', cursor: 'pointer', fontSize: '14px' }} onClick={() => onViewRow(r, "config")}>View Details</button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 style={{ fontSize: '16px', marginBottom: '15px' }}>Statutory/Incidental Leave</h3>
                        <div style={{ border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden' }}>
                          <div style={{ overflowX: 'auto' }}>
                            <table style={style.table}>
                              <thead>
                                <tr>
                                  <th style={style.th}>Leave Type</th>
                                  <th style={style.th}>Quota</th>
                                  <th style={{ ...style.th, textAlign: 'right' }}>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {selectedPlan.statutory.length === 0 && (
                                  <tr><td colSpan={3} style={{ ...style.td, textAlign: 'center', color: '#777' }}>No statutory/incident-based types added to this plan yet.</td></tr>
                                )}
                                {selectedPlan.statutory.map((s, idx) => (
                                  <tr key={`${s.type}-${idx}`} style={{ transition: 'background-color 0.2s' }}>
                                    <td style={{ ...style.td, fontWeight: 'bold' }}>{s.type}</td>
                                    <td style={style.td}>{s.quota}</td>
                                    <td style={{ ...style.td, textAlign: 'right' }}>
                                      <button style={{ background: 'none', border: 'none', color: '#4f46e5', cursor: 'pointer', fontSize: '14px' }} onClick={() => onViewRow(s, "statutory")}>View Details</button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {tab === "employees" && (
                    <div style={{ maxHeight: '256px', overflow: 'auto' }}>
                      <div>
                        <h3 style={{ fontSize: '16px', marginBottom: '5px' }}>Assign Employees</h3>
                        <p style={{ fontSize: '14px', color: '#555' }}>
                          Select employees to assign to <span style={{ fontWeight: 'bold' }}>{selectedPlan.name}</span>
                        </p>
                      </div>
                      <EmployeeMultiSelect
                        value={selectedPlan.assignments?.employeeIds || []}
                        employees={employees}
                        onChange={async (ids) => {
                          // Optimistic local update
                          const nextPlans = plans.map((p) =>
                            p.id === selectedId
                              ? { ...p, assignments: { employeeIds: ids }, employeesCount: ids.length }
                              : p
                          );
                          setPlans(nextPlans);
                          persistCache(nextPlans);
                          try {
                            await leavePlansApi.updateAssignments(selectedId, ids);
                          } catch (e) {
                            console.error(e);
                            alert("Failed to update assignments. Reverting.");
                            // Revert to server truth by refetching plan list
                            try {
                              const fresh = await leavePlansApi.listPlans();
                              setPlans(fresh);
                              persistCache(fresh);
                            } catch { /* keep local */ }
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Upgrade Card */}
            <div style={{ padding: '20px', backgroundColor: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
                <div style={{ padding: '10px', backgroundColor: '#e0e7ff', borderRadius: '5px' }}><Settings size={24} color="#4f46e5" /></div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontWeight: 'bold', margin: '0 0 5px 0' }}>Rule-Based Assignment</h3>
                  <p style={{ fontSize: '14px', color: '#555', margin: '0 0 10px 0' }}>Upgrade to automatically assign policies based on custom rules like department, location, and job role.</p>
                  <button style={style.buttonPrimary}>
                    Contact Support
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <Modal
          title="Create Leave Plan"
          onClose={() => { setShowCreate(false); setCreateTypes({ regular: [], statutory: [] }); }}
          footer={
            <>
              <button style={{ padding: '10px 15px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }} onClick={() => setShowCreate(false)}>Cancel</button>
              <button style={{ ...style.buttonPrimary, padding: '10px 15px', fontSize: '14px' }} onClick={createPlan}>Create Plan</button>
            </>
          }
          wide
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Plan Name</label>
                <input value={createForm.name} onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))} style={style.input} placeholder="e.g., Leave Plan (EU)" />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Initial Employee Count</label>
                <input type="number" min={0} value={createForm.employees} onChange={(e) => setCreateForm((f) => ({ ...f, employees: e.target.value }))} style={style.input} placeholder="0" />
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '10px', border: '1px solid #ccc', borderRadius: '8px', cursor: 'pointer' }}>
              <input type="checkbox" checked={createForm.makeDefault} onChange={(e) => setCreateForm((f) => ({ ...f, makeDefault: e.target.checked }))} style={{ width: '16px', height: '16px' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 'bold' }}>Set as default plan</div>
                <div style={{ fontSize: '12px', color: '#777' }}>This will be applied to all new employees</div>
              </div>
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <TypesPicker label="Regular Leave Types (from catalog)" items={catalog.regular} selected={createTypes.regular} onChange={(v) => setCreateTypes((s) => ({ ...s, regular: v }))} />
              <TypesPicker label="Statutory/Incidental Leave Types (from catalog)" items={catalog.statutory} selected={createTypes.statutory} onChange={(v) => setCreateTypes((s) => ({ ...s, statutory: v }))} />
            </div>

            <div style={{ padding: '10px', backgroundColor: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: '5px', fontSize: '12px', color: '#4f46e5' }}>
              Tip: If you don’t pick any leave types here, the plan will be created empty. You can add types later.
            </div>
          </div>
        </Modal>
      )}

      {/* Drawer */}
      <Drawer
        title={editLT ? `Configure • ${editLT.type}` : ""}
        open={!!editLT}
        onClose={() => setEditLT(null)}
        footer={
          <>
            <button style={{ padding: '10px 15px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }} onClick={() => setEditLT(null)}>Cancel</button>
            <button style={{ ...style.buttonPrimary, padding: '10px 15px', fontSize: '14px' }} onClick={saveTypeSettings}>Save</button>
          </>
        }
      >
        {editLT && (
          <div style={{ height: '100%', display: 'flex' }}>
            <div style={{ width: '180px', borderRight: '1px solid #e0e0e0', padding: '15px', display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: '#f9f9f9' }}>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#777', textTransform: 'uppercase', marginBottom: '10px' }}>Settings</div>
              {allowedPages.map((p) => (
                <button key={p} style={{ width: '100%', textAlign: 'left', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', backgroundColor: drawerPage === p ? 'white' : 'transparent', color: drawerPage === p ? 'black' : '#555' }} onClick={() => setDrawerPage(p)}>
                  {PAGE_LABELS[p]}
                </button>
              ))}
              {!isCompOff && (<button style={{ width: '100%', textAlign: 'left', padding: '10px', borderRadius: '5px', border: '1px solid #eee', fontSize: '14px', color: '#ccc' }} disabled>Notice Period</button>)}
            </div>

            <div style={{ flex: 1, overflowY: 'auto' }}>
              {drawerPage === "accrual" && (<AccrualEditor settings={editLT.settings} onChange={(s) => setEditLT((prev) => ({ ...prev, settings: s }))} />)}
              {drawerPage === "application" && (<LeaveApplicationEditor settings={editLT.settings} onChange={(s) => setEditLT((prev) => ({ ...prev, settings: s }))} allLeaveTypes={allLeaveTypes.filter((t) => t !== editLT.type)} />)}
              {drawerPage === "approval" && (<ApprovalEditor settings={editLT.settings} onChange={(s) => setEditLT((prev) => ({ ...prev, settings: s }))} />)}
              {drawerPage === "yearend" && (<YearEndProcessingEditor settings={editLT.settings} onChange={(s) => setEditLT((prev) => ({ ...prev, settings: s }))} />)}
              {drawerPage === "probation" && !isCompOff && (<ProbationEditor settings={editLT.settings} onChange={(s) => setEditLT((prev) => ({ ...prev, settings: s }))} />)}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}