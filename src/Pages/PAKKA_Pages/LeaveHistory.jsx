
// // // LeaveHistory.jsx
// // import React, { useEffect, useState, forwardRef, useImperativeHandle } from "react";
// // import axios from "axios";
// // import { useAuth } from "../../context/AuthContext";
// // import { resolveEmpIdFromAuthOrStorage } from "../../utils/getEmpId";

// // const API_URL = "http://localhost:5550/api/leave";

// // const LeaveHistory = forwardRef(({ overrideEmpId, onLeaveUpdated, onBalancesUpdated }, props, ref) => {
// //   const { user } = useAuth();
// //   const [history, setHistory] = useState([]);
// //   const [loading, setLoading] = useState(true);
// //   const [processingId, setProcessingId] = useState(null);
// //   const [message, setMessage] = useState(null);
// //   const [empId, setEmpId] = useState(null);

// //   // ✅ FIX: Determine the correct empId to use
// //   const currentEmpId = overrideEmpId || resolveEmpIdFromAuthOrStorage(user);

// //   const formatDate = (dateString) => {
// //     if (!dateString) return "N/A";
// //     return new Date(dateString).toLocaleDateString("en-GB", {
// //       day: "2-digit",
// //       month: "short",
// //       year: "numeric",
// //     });
// //   };

// //   const fetchHistory = (id) => {
// //     if (!id) return;
// //     setLoading(true);
// //     console.log(`📋 Fetching leave history for employee: ${id}`); // Debug log
    
// //     axios
// //       .get(`${API_URL}/history/${id}`)
// //       .then((res) => {
// //         console.log(`✅ Leave history received for ${id}:`, res.data); // Debug log
// //         const mapped = (res.data || []).map((row) => ({
// //           _id: row.id,
// //           fromDate: row.fromDate,
// //           toDate: row.toDate,
// //           leaveType: row.leaveType,
// //           status: row.status,
// //           note: row.note,
// //           createdAt: row.createdAt,
// //           actionOn: row.actionOn || null,
// //           managerEmpId: row.managerEmpId,
// //           requestedBy: { name: row.requestedByName || "N/A" },
// //           statusBy: { name: row.managerName || "Manager" },
// //         }));
// //         setHistory(mapped);
// //       })
// //       .catch((err) => {
// //         console.error("❌ Error fetching leave history:", err);
// //         setMessage({ type: "error", text: "Failed to fetch leave history." });
// //         setHistory([]);
// //       })
// //       .finally(() => setLoading(false));
// //   };

// //   useImperativeHandle(ref, () => ({
// //     fetchHistory: () => empId && fetchHistory(empId),
// //   }));

// //   // ✅ FIX: Update useEffect to watch currentEmpId changes
// //   useEffect(() => {
// //     const id = currentEmpId;
// //     console.log(`🔄 LeaveHistory useEffect triggered with empId: ${id}`); // Debug log
// //     setEmpId(id);
// //     if (!id) {
// //       setLoading(false);
// //       setMessage({ type: "error", text: "No employee id found (login/session)." });
// //       return;
// //     }
// //     fetchHistory(id);
// //   }, [currentEmpId]); // ✅ Watch currentEmpId instead of just user

// //   const handleLeaveAction = async (leaveId, action) => {
// //     setProcessingId(leaveId);
// //     try {
// //       const resp = await axios.get(`${API_URL}/${action}/${leaveId}`);
// //       setMessage({
// //         type: "success",
// //         text: `✅ Leave ${action === "approve" ? "approved" : "rejected"} successfully`,
// //       });

// //       const snap = resp?.data?.updatedBalances;
// //       if (snap && typeof onBalancesUpdated === "function") {
// //         try {
// //           onBalancesUpdated(snap);
// //         } catch (e) {
// //           console.warn("applyBalancesSnapshot failed:", e);
// //         }
// //       }

// //       empId && fetchHistory(empId);
// //       onLeaveUpdated?.();
// //     } catch (err) {
// //       console.error(`❌ Error ${action} leave:`, err);
// //       setMessage({
// //         type: "error",
// //         text: err.response?.data?.message || `Failed to ${action} leave. Please try again.`,
// //       });
// //     } finally {
// //       setProcessingId(null);
// //     }
// //   };

// //   if (loading) return <div>Loading...</div>;

// //   return (
// //     <div className="bg-white p-6 rounded-lg shadow-sm">
// //       <h2 className="text-xl font-semibold text-gray-800 mb-4">Leave History</h2>

// //       {message && (
// //         <div
// //           className={`mb-4 p-3 rounded ${
// //             message.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
// //           }`}
// //         >
// //           {message.text}
// //         </div>
// //       )}

// //       <div className="flex items-center justify-between mb-4">
// //         <div></div>
// //         <div className="text-sm font-semibold">Total: {history.length}</div>
// //       </div>

// //       <div className="overflow-x-auto">
// //         <table className="min-w-full text-sm text-left">
// //           <thead className="bg-gray-50 text-gray-600">
// //             <tr>
// //               {[
// //                 "LEAVE DATES",
// //                 "LEAVE TYPE",
// //                 "STATUS",
// //                 "REQUESTED BY",
// //                 "ACTION TAKEN ON",
// //                 "LEAVE NOTE",
// //                 "MANAGER",
// //                 "ACTIONS",
// //               ].map((head) => (
// //                 <th key={head} className="p-3 font-semibold">{head}</th>
// //               ))}
// //             </tr>
// //           </thead>

// //           <tbody>
// //             {history.length > 0 ? (
// //               history.map((item) => {
// //                 const canAct =
// //                   item.status === "Pending" &&
// //                   currentEmpId &&
// //                   item.managerEmpId &&
// //                   String(currentEmpId) === String(item.managerEmpId);

// //                 return (
// //                   <tr key={item._id} className="border-b">
// //                     <td className="p-3">{`${formatDate(item.fromDate)} - ${formatDate(item.toDate)}`}</td>
// //                     <td className="p-3">
// //                       {item.leaveType}
// //                       <br />
// //                       <span className="text-gray-500">
// //                         Requested on {formatDate(item.createdAt)}
// //                       </span>
// //                     </td>
// //                     <td
// //                       className="p-3 font-semibold"
// //                       style={{
// //                         color:
// //                           item.status === "Approved"
// //                             ? "green"
// //                             : item.status === "Rejected"
// //                             ? "red"
// //                             : "orange",
// //                       }}
// //                     >
// //                       {item.status}
// //                     </td>
// //                     <td className="p-3">{item.requestedBy?.name || "N/A"}</td>
// //                     <td className="p-3">{item.actionOn ? formatDate(item.actionOn) : "N/A"}</td>
// //                     <td className="p-3">{item.note || "-"}</td>
// //                     <td className="p-3">{item.statusBy?.name || "Manager"}</td>
// //                     <td className="p-3">
// //                       {canAct ? (
// //                         <div className="flex gap-2">
// //                           <button
// //                             disabled={processingId === item._id}
// //                             onClick={() => handleLeaveAction(item._id, "approve")}
// //                             className={`px-3 py-1 rounded text-white ${
// //                               processingId === item._id ? "bg-gray-400 cursor-not-allowed" : "bg-green-500"
// //                             }`}
// //                           >
// //                             Approve
// //                           </button>
// //                           <button
// //                             disabled={processingId === item._id}
// //                             onClick={() => handleLeaveAction(item._id, "reject")}
// //                             className={`px-3 py-1 rounded text-white ${
// //                               processingId === item._id ? "bg-gray-400 cursor-not-allowed" : "bg-red-500"
// //                             }`}
// //                           >
// //                             Reject
// //                           </button>
// //                         </div>
// //                       ) : (
// //                         <span>N/A</span>
// //                       )}
// //                     </td>
// //                   </tr>
// //                 );
// //               })
// //             ) : (
// //               <tr>
// //                 <td colSpan="8" className="text-center p-4 text-gray-500">
// //                   No leave history found.
// //                 </td>
// //               </tr>
// //             )}
// //           </tbody>
// //         </table>
// //       </div>
// //     </div>
// //   );
// // });

// // export default LeaveHistory;





// // ---------------------------------------------------------------------------
// // File: src/components/leave/LeaveHistory.jsx
// // ---------------------------------------------------------------------------
// import React, { useEffect, useState, forwardRef, useImperativeHandle } from "react";
// import axios from "axios";
// import { useAuth } from "../../context/AuthContext";
// import { resolveEmpIdFromAuthOrStorage } from "../../utils/getEmpId";

// const API_URL = "http://localhost:5550/api/leave";

// const LeaveHistory = forwardRef((props, ref) => {
//   const { user } = useAuth();
//   const [history, setHistory] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [processingId, setProcessingId] = useState(null);
//   const [message, setMessage] = useState(null);
//   const [empId, setEmpId] = useState(null);

//   const currentEmpId = resolveEmpIdFromAuthOrStorage(user);

//   const formatDate = (dateString) => {
//     if (!dateString) return "N/A";
//     return new Date(dateString).toLocaleDateString("en-GB", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   const fetchHistory = (id) => {
//     if (!id) return;
//     setLoading(true);
//     axios
//       .get(`${API_URL}/history/${id}`)
//       .then((res) => {
//         const mapped = (res.data || []).map((row) => ({
//           _id: row.id,
//           fromDate: row.fromDate,
//           toDate: row.toDate,
//           leaveType: row.leaveType,
//           status: row.status,
//           note: row.note,
//           createdAt: row.createdAt,
//           actionOn: row.actionOn || null,
//           managerEmpId: row.managerEmpId,
//           dayPortion: row.dayPortion || "full",
//           requestedDays: row.requestedDays != null ? Number(row.requestedDays) : null,
//           requestedBy: { name: row.requestedByName || "N/A" },
//           statusBy: { name: row.managerName || "Manager" },
//         }));
//         setHistory(mapped);
//       })
//       .catch((err) => {
//         console.error("❌ Error fetching leave history:", err);
//         setMessage({ type: "error", text: "Failed to fetch leave history." });
//         setHistory([]);
//       })
//       .finally(() => setLoading(false));
//   };

//   useImperativeHandle(ref, () => ({
//     fetchHistory: () => empId && fetchHistory(empId),
//   }));

//   useEffect(() => {
//     const id = currentEmpId;
//     setEmpId(id);
//     if (!id) {
//       setLoading(false);
//       setMessage({ type: "error", text: "No employee id found (login/session)." });
//       return;
//     }
//     fetchHistory(id);
//   }, [currentEmpId]);

//   const handleLeaveAction = async (leaveId, action) => {
//     setProcessingId(leaveId);
//     try {
//       const resp = await axios.get(`${API_URL}/${action}/${leaveId}`);
//       setMessage({
//         type: "success",
//         text: `✅ Leave ${action === "approve" ? "approved" : "rejected"} successfully`,
//       });

//       const snap = resp?.data?.updatedBalances;
//       if (snap && typeof props.onBalancesUpdated === "function") {
//         try { props.onBalancesUpdated(snap); } catch {}
//       }

//       empId && fetchHistory(empId);
//       props.onLeaveUpdated?.();
//     } catch (err) {
//       console.error(`❌ Error ${action} leave:`, err);
//       setMessage({
//         type: "error",
//         text: err.response?.data?.message || `Failed to ${action} leave. Please try again.`,
//       });
//     } finally {
//       setProcessingId(null);
//     }
//   };

//   if (loading) return <div>Loading...</div>;

//   const renderDaysChip = (item) => {
//     const isHalf = item.dayPortion === "half";
//     const days =
//       item.requestedDays != null
//         ? item.requestedDays
//         : isHalf
//           ? 0.5
//           : Math.floor(
//               (new Date(item.toDate).setHours(0,0,0,0) - new Date(item.fromDate).setHours(0,0,0,0))
//               / (1000 * 60 * 60 * 24)
//             ) + 1;
//     return (
//       <span className="inline-flex items-center gap-2 text-xs px-2 py-1 rounded bg-gray-100 border">
//         {days} day{days === 1 ? "" : "s"} {isHalf ? "• Half day" : ""}
//       </span>
//     );
//   };

//   return (
//     <div className="bg-white p-6 rounded-lg shadow-sm">
//       <h2 className="text-xl font-semibold text-gray-800 mb-4">Leave History</h2>

//       {message && (
//         <div
//           className={`mb-4 p-3 rounded ${
//             message.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
//           }`}
//         >
//           {message.text}
//         </div>
//       )}

//       <div className="flex items-center justify-between mb-4">
//         <div></div>
//         <div className="text-sm font-semibold">Total: {history.length}</div>
//       </div>

//       <div className="overflow-x-auto">
//         <table className="min-w-full text-sm text-left">
//           <thead className="bg-gray-50 text-gray-600">
//             <tr>
//               {[
//                 "LEAVE DATES",
//                 "LEAVE TYPE",
//                 "STATUS",
//                 "REQUESTED BY",
//                 "ACTION TAKEN ON",
//                 "LEAVE NOTE",
//                 "MANAGER",
//                 "ACTIONS",
//               ].map((head) => (
//                 <th key={head} className="p-3 font-semibold">{head}</th>
//               ))}
//             </tr>
//           </thead>

//           <tbody>
//             {history.length > 0 ? (
//               history.map((item) => {
//                 const canAct =
//                   item.status === "Pending" &&
//                   currentEmpId &&
//                   item.managerEmpId &&
//                   String(currentEmpId) === String(item.managerEmpId);

//                 return (
//                   <tr key={item._id} className="border-b">
//                     <td className="p-3">{`${formatDate(item.fromDate)} - ${formatDate(item.toDate)}`}</td>
//                     <td className="p-3">
//                       <div className="flex flex-col gap-1">
//                         <div className="font-medium">{item.leaveType}</div>
//                         <div className="text-gray-500">
//                           Requested on {formatDate(item.createdAt)}
//                         </div>
//                         <div>{renderDaysChip(item)}</div>
//                       </div>
//                     </td>
//                     <td
//                       className="p-3 font-semibold"
//                       style={{
//                         color:
//                           item.status === "Approved"
//                             ? "green"
//                             : item.status === "Rejected"
//                             ? "red"
//                             : "orange",
//                       }}
//                     >
//                       {item.status}
//                     </td>
//                     <td className="p-3">{item.requestedBy?.name || "N/A"}</td>
//                     <td className="p-3">{item.actionOn ? formatDate(item.actionOn) : "N/A"}</td>
//                     <td className="p-3">{item.note || "-"}</td>
//                     <td className="p-3">{item.statusBy?.name || "Manager"}</td>
//                     <td className="p-3">
//                       {canAct ? (
//                         <div className="flex gap-2">
//                           <button
//                             disabled={processingId === item._id}
//                             onClick={() => handleLeaveAction(item._id, "approve")}
//                             className={`px-3 py-1 rounded text-white ${
//                               processingId === item._id ? "bg-gray-400 cursor-not-allowed" : "bg-green-500"
//                             }`}
//                           >
//                             Approve
//                           </button>
//                           <button
//                             disabled={processingId === item._id}
//                             onClick={() => handleLeaveAction(item._id, "reject")}
//                             className={`px-3 py-1 rounded text-white ${
//                               processingId === item._id ? "bg-gray-400 cursor-not-allowed" : "bg-red-500"
//                             }`}
//                           >
//                             Reject
//                           </button>
//                         </div>
//                       ) : (
//                         <span>N/A</span>
//                       )}
//                     </td>
//                   </tr>
//                 );
//               })
//             ) : (
//               <tr>
//                 <td colSpan="8" className="text-center p-4 text-gray-500">
//                   No leave history found.
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// });

// export default LeaveHistory;







// ---------------------------------------------------------------------------
// File: src/components/leave/LeaveHistory.jsx
// ---------------------------------------------------------------------------
import React, { useEffect, useState, forwardRef, useImperativeHandle } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { resolveEmpIdFromAuthOrStorage } from "../../utils/getEmpId";

const API_URL = "http://localhost:5550/api/leave";

const LeaveHistory = forwardRef((props, ref) => {
  const { overrideEmpId, onLeaveUpdated, onBalancesUpdated } = props || {};
  const { user } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [empId, setEmpId] = useState(null);

  // Determine active employee id (supports override)
  const currentEmpId = overrideEmpId || resolveEmpIdFromAuthOrStorage(user);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const fetchHistory = (id) => {
    if (!id) return;
    setLoading(true);
    console.log(`📋 Fetching leave history for employee: ${id}`);
    axios
      .get(`${API_URL}/history/${id}`)
      .then((res) => {
        console.log(`✅ Leave history received for ${id}:`, res.data);
        const mapped = (res.data || []).map((row) => ({
          _id: row.id,
          fromDate: row.fromDate,
          toDate: row.toDate,
          leaveType: row.leaveType,
          status: row.status,
          note: row.note,
          createdAt: row.createdAt,
          actionOn: row.actionOn || null,
          managerEmpId: row.managerEmpId,
          // keep richer fields
          dayPortion: row.dayPortion || "full",
          requestedDays: row.requestedDays != null ? Number(row.requestedDays) : null,
          requestedBy: { name: row.requestedByName || "N/A" },
          statusBy: { name: row.managerName || "Manager" },
        }));
        setHistory(mapped);
      })
      .catch((err) => {
        console.error("❌ Error fetching leave history:", err);
        setMessage({ type: "error", text: "Failed to fetch leave history." });
        setHistory([]);
      })
      .finally(() => setLoading(false));
  };

  useImperativeHandle(ref, () => ({
    fetchHistory: () => empId && fetchHistory(empId),
  }));

  useEffect(() => {
    const id = currentEmpId;
    console.log(`🔄 LeaveHistory useEffect triggered with empId: ${id}`);
    setEmpId(id);
    if (!id) {
      setLoading(false);
      setMessage({ type: "error", text: "No employee id found (login/session)." });
      return;
    }
    fetchHistory(id);
  }, [currentEmpId]);

  const handleLeaveAction = async (leaveId, action) => {
    setProcessingId(leaveId);
    try {
      const resp = await axios.get(`${API_URL}/${action}/${leaveId}`);
      setMessage({
        type: "success",
        text: `✅ Leave ${action === "approve" ? "approved" : "rejected"} successfully`,
      });

      // propagate updated balances snapshot if provided
      const snap = resp?.data?.updatedBalances;
      if (snap && typeof onBalancesUpdated === "function") {
        try {
          onBalancesUpdated(snap); // Why: keep Balances UI in sync immediately
        } catch (e) {
          console.warn("applyBalancesSnapshot failed:", e);
        }
      }

      if (empId) fetchHistory(empId);
      onLeaveUpdated?.();
    } catch (err) {
      console.error(`❌ Error ${action} leave:`, err);
      setMessage({
        type: "error",
        text: err.response?.data?.message || `Failed to ${action} leave. Please try again.`,
      });
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return <div>Loading...</div>;

  const renderDaysChip = (item) => {
    const isHalf = item.dayPortion === "half";
    const days =
      item.requestedDays != null
        ? item.requestedDays
        : isHalf
          ? 0.5
          : Math.floor(
              (new Date(item.toDate).setHours(0, 0, 0, 0) -
                new Date(item.fromDate).setHours(0, 0, 0, 0)) /
                (1000 * 60 * 60 * 24)
            ) + 1;
    return (
      <span className="inline-flex items-center gap-2 text-xs px-2 py-1 rounded bg-gray-100 border">
        {days} day{days === 1 ? "" : "s"} {isHalf ? "• Half day" : ""}
      </span>
    );
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Leave History</h2>

      {message && (
        <div
          className={`mb-4 p-3 rounded ${
            message.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <div></div>
        <div className="text-sm font-semibold">Total: {history.length}</div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              {[
                "LEAVE DATES",
                "LEAVE TYPE",
                "STATUS",
                "REQUESTED BY",
                "ACTION TAKEN ON",
                "LEAVE NOTE",
                "MANAGER",
                "ACTIONS",
              ].map((head) => (
                <th key={head} className="p-3 font-semibold">
                  {head}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {history.length > 0 ? (
              history.map((item) => {
                const canAct =
                  item.status === "Pending" &&
                  currentEmpId &&
                  item.managerEmpId &&
                  String(currentEmpId) === String(item.managerEmpId);

                return (
                  <tr key={item._id} className="border-b">
                    <td className="p-3">{`${formatDate(item.fromDate)} - ${formatDate(item.toDate)}`}</td>
                    <td className="p-3">
                      <div className="flex flex-col gap-1">
                        <div className="font-medium">{item.leaveType}</div>
                        <div className="text-gray-500">Requested on {formatDate(item.createdAt)}</div>
                        <div>{renderDaysChip(item)}</div>
                      </div>
                    </td>
                    <td
                      className="p-3 font-semibold"
                      style={{
                        color:
                          item.status === "Approved"
                            ? "green"
                            : item.status === "Rejected"
                            ? "red"
                            : "orange",
                      }}
                    >
                      {item.status}
                    </td>
                    <td className="p-3">{item.requestedBy?.name || "N/A"}</td>
                    <td className="p-3">{item.actionOn ? formatDate(item.actionOn) : "N/A"}</td>
                    <td className="p-3">{item.note || "-"}</td>
                    <td className="p-3">{item.statusBy?.name || "Manager"}</td>
                    <td className="p-3">
                      {canAct ? (
                        <div className="flex gap-2">
                          <button
                            disabled={processingId === item._id}
                            onClick={() => handleLeaveAction(item._id, "approve")}
                            className={`px-3 py-1 rounded text-white ${
                              processingId === item._id ? "bg-gray-400 cursor-not-allowed" : "bg-green-500"
                            }`}
                          >
                            Approve
                          </button>
                          <button
                            disabled={processingId === item._id}
                            onClick={() => handleLeaveAction(item._id, "reject")}
                            className={`px-3 py-1 rounded text-white ${
                              processingId === item._id ? "bg-gray-400 cursor-not-allowed" : "bg-red-500"
                            }`}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span>N/A</span>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="text-center p-4 text-gray-500">
                  No leave history found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
});

export default LeaveHistory;
