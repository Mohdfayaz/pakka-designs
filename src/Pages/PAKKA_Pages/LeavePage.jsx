// // LeavePage.jsx
// import React, { useState, useRef } from "react";
// import axios from "axios";
// import LeaveStats from "./LeaveStats.jsx";
// import LeaveBalances from "./LeaveBalances.jsx";
// import LeaveHistory from "./LeaveHistory.jsx";
// import RequestLeaveModal from "./RequestLeaveModal.jsx";
// import PolicyAdminDashboard from "./PolicyAdminDashboard.jsx";
// import CompOffCreditModal from "../comp-off/CompOffCreditModal.jsx"; // ✅ simpler path

// const API_URL = "http://localhost:5550/api";

// // small inline policy section (collapsible)
// const PolicyCard = () => (
//   <div className="bg-white p-5 rounded-lg border shadow-sm">
//     <h3 className="font-semibold text-gray-800 mb-3">Leave Policy (Summary)</h3>
//     <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
//       <li>Earned / Casual / Sick accrue monthly for eligible employees.</li>
//       <li>Unpaid leave has no quota limit.</li>
//       <li>
//         <strong>Comp Off</strong> must be credited first (by Manager → HR) before it can be used.
//       </li>
//       <li>Manager approval is required for most requests.</li>
//     </ul>
//   </div>
// );

// // PendingRequests component
// const PendingRequests = ({
//   onOpenModal,
//   onOpenAdminModal,
//   isUserHR,
//   onOpenCompOff,
//   onTogglePolicy,
// }) => (
//   <div className="bg-white p-6 rounded-lg shadow-sm">
//     <div className="flex justify-between items-start">
//       <div>
//         <h2 className="text-xl font-semibold text-gray-800">
//           Pending leave requests
//         </h2>
//         <div className="flex items-center gap-4 mt-4 bg-gray-50 p-4 rounded-lg">
//           <img
//             src="https://i.imgur.com/8YsAccs.png"
//             alt="No requests"
//             className="h-12 w-12"
//           />
//           <div>
//             <p className="font-semibold text-gray-700">
//               Hurray! No pending leave requests
//             </p>
//             <p className="text-sm text-gray-500">Request leave on the right!</p>
//           </div>
//         </div>
//       </div>

//       <div className="text-right space-y-2">
//         <button
//           onClick={onOpenModal}
//           className="bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700 transition-colors w-full"
//         >
//           Request Leave
//         </button>

//         {/* ✅ separate button for Comp Off credit modal */}
//         <button
//           type="button"
//           onClick={onOpenCompOff}
//           className="bg-purple-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-purple-700 transition-colors w-full"
//         >
//           Request Comp Off
//         </button>

//         {/* Toggle a small inline policy card (no longer opens Comp Off) */}
//         <button
//           type="button"
//           onClick={onTogglePolicy}
//           className="block text-sm text-green-700 hover:underline w-full text-right"
//         >
//           Leave Policy Explanation
//         </button>

//         {isUserHR && (
//           <button
//             onClick={onOpenAdminModal}
//             className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-blue-700 w-full"
//           >
//             Manage Leave Policies (HR)
//           </button>
//         )}
//       </div>
//     </div>
//   </div>
// );

// export default function LeavePage() {
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
//   const [isCompOffModalOpen, setIsCompOffModalOpen] = useState(false);
//   const [showPolicy, setShowPolicy] = useState(false);

//   const leaveBalancesRef = useRef(null);
//   const leaveHistoryRef = useRef(null);

//   // Replace with your real HR logic
//   const isUserHR = true;

//   const handleOpenModal = () => setIsModalOpen(true);
//   const handleCloseModal = () => setIsModalOpen(false);

//   // single point to refresh both
//   const handleLeaveUpdated = () => {
//     leaveBalancesRef.current?.refreshBalances();
//     leaveHistoryRef.current?.fetchHistory();
//   };

//   const handleSubmitRequest = async (formData) => {
//     try {
//       const response = await axios.post(`${API_URL}/leave`, formData, {
//         withCredentials: true,
//       });
//       alert(response.data.message || "Leave request submitted successfully!");
//       handleCloseModal();
//       handleLeaveUpdated();
//     } catch (err) {
//       const errorMsg =
//         err.response?.data?.message || "Failed to submit request.";
//       alert(`Error: ${errorMsg}`);
//       console.error(err);
//     }
//   };

//   return (
//     <div className="bg-gray-50 min-h-screen p-8">
//       <div className="max-w-7xl mx-auto space-y-8">
//         <div className="flex justify-between items-center">
//           <h1 className="text-2xl font-bold text-gray-900">Leave Management</h1>
//           <div className="p-2 bg-white border rounded-md text-sm">
//             20 Nov 2024 - 19 Nov 2025
//           </div>
//         </div>

//         <main className="space-y-8">
//           <PendingRequests
//             onOpenModal={handleOpenModal}
//             onOpenAdminModal={() => setIsAdminModalOpen(true)}
//             onOpenCompOff={() => setIsCompOffModalOpen(true)}
//             onTogglePolicy={() => setShowPolicy((s) => !s)}
//             isUserHR={isUserHR}
//           />

//           {showPolicy && <PolicyCard />}

//           <LeaveStats />
//           <LeaveBalances ref={leaveBalancesRef} />

//           {/* LeaveHistory now fetches its own data */}
//           <LeaveHistory ref={leaveHistoryRef} onLeaveUpdated={handleLeaveUpdated} />
//         </main>
//       </div>

//       {/* Request Leave Modal */}
//       {isModalOpen && (
//         <RequestLeaveModal
//           onClose={handleCloseModal}
//           onSubmit={handleSubmitRequest}
//           onRefreshBalances={handleLeaveUpdated}
//         />
//       )}

//       {/* HR Admin Modal */}
//       {isAdminModalOpen && (
//         <PolicyAdminDashboard onClose={() => setIsAdminModalOpen(false)} />
//       )}

//       {/* Comp Off Credit Modal */}
//       {isCompOffModalOpen && (
//         <CompOffCreditModal
//           onClose={() => setIsCompOffModalOpen(false)}
//           onSuccess={() => {
//             setIsCompOffModalOpen(false);
//             handleLeaveUpdated();
//           }}
//         />
//       )}
//     </div>
//   );
// }






// ---------------------------------------------------------------------------
// File: src/components/leave/LeavePage.jsx
// ---------------------------------------------------------------------------
import React, { useState, useRef } from "react";
import axios from "axios";
import LeaveStats from "./LeaveStats.jsx";
import LeaveBalances from "./LeaveBalances.jsx";
import LeaveHistory from "./LeaveHistory.jsx";
import RequestLeaveModal from "./RequestLeaveModal.jsx";
import PolicyAdminDashboard from "./PolicyAdminDashboard.jsx";
import CompOffCreditModal from "../comp-off/CompOffCreditModal.jsx";

const API_URL = "http://localhost:5550/api";

const PolicyCard = () => (
  <div className="bg-white p-5 rounded-lg border shadow-sm">
    <h3 className="font-semibold text-gray-800 mb-3">Leave Policy (Summary)</h3>
    <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
      <li>Paid/Casual/Sick accrue monthly for eligible employees.</li>
      <li>Unpaid leave has no quota limit.</li>
      <li><strong>Comp Off</strong> must be credited before it can be used.</li>
      <li>Manager approval is required for most requests.</li>
    </ul>
  </div>
);

const PendingRequests = ({
  onOpenModal,
  onOpenAdminModal,
  isUserHR,
  onOpenCompOff,
  onTogglePolicy,
}) => (
  <div className="bg-white p-6 rounded-lg shadow-sm">
    <div className="flex justify-between items-start">
      <div>
        <h2 className="text-xl font-semibold text-gray-800">Pending leave requests</h2>
        <div className="flex items-center gap-4 mt-4 bg-gray-50 p-4 rounded-lg">
          <img src="https://i.imgur.com/8YsAccs.png" alt="No requests" className="h-12 w-12" />
          <div>
            <p className="font-semibold text-gray-700">Hurray! No pending leave requests</p>
            <p className="text-sm text-gray-500">Request leave on the right!</p>
          </div>
        </div>
      </div>

      <div className="text-right space-y-2">
        <button
          onClick={onOpenModal}
          className="bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700 transition-colors w-full"
        >
          Request Leave
        </button>

        <button
          type="button"
          onClick={onOpenCompOff}
          className="bg-purple-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-purple-700 transition-colors w-full"
        >
          Request Comp Off
        </button>

        <button
          type="button"
          onClick={onTogglePolicy}
          className="block text-sm text-green-700 hover:underline w-full text-right"
        >
          Leave Policy Explanation
        </button>

        {isUserHR && (
          <button
            onClick={onOpenAdminModal}
            className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-blue-700 w-full"
          >
            Manage Leave Policies (HR)
          </button>
        )}
      </div>
    </div>
  </div>
);

export default function LeavePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isCompOffModalOpen, setIsCompOffModalOpen] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);

  const leaveBalancesRef = useRef(null);
  const leaveHistoryRef = useRef(null);

  const isUserHR = true; // plug real HR check

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const handleLeaveUpdated = () => {
    leaveBalancesRef.current?.refreshBalances();
    leaveHistoryRef.current?.fetchHistory();
  };

  const handleSubmitRequest = async (formData) => {
    try {
      const response = await axios.post(`${API_URL}/leave`, formData, { withCredentials: true });
      alert(response.data.message || "Leave request submitted successfully!");
      handleCloseModal();
      handleLeaveUpdated();
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Failed to submit request.";
      alert(`Error: ${errorMsg}`);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Leave Management</h1>
          <div className="p-2 bg-white border rounded-md text-sm">This Year</div>
        </div>

        <main className="space-y-8">
          <PendingRequests
            onOpenModal={handleOpenModal}
            onOpenAdminModal={() => setIsAdminModalOpen(true)}
            onOpenCompOff={() => setIsCompOffModalOpen(true)}
            onTogglePolicy={() => setShowPolicy((s) => !s)}
            isUserHR={isUserHR}
          />

          {showPolicy && <PolicyCard />}

          <LeaveStats />
          <LeaveBalances ref={leaveBalancesRef} />

          <LeaveHistory
            ref={leaveHistoryRef}
            onLeaveUpdated={handleLeaveUpdated}
            onBalancesUpdated={(snap) => leaveBalancesRef.current?.applyBalancesSnapshot(snap)}
          />
        </main>
      </div>

      {isModalOpen && (
        <RequestLeaveModal
          onClose={handleCloseModal}
          onSubmit={handleSubmitRequest}
          onRefreshBalances={handleLeaveUpdated}
        />
      )}

      {isAdminModalOpen && <PolicyAdminDashboard onClose={() => setIsAdminModalOpen(false)} />}

      {isCompOffModalOpen && (
        <CompOffCreditModal
          onClose={() => setIsCompOffModalOpen(false)}
          onSuccess={() => {
            setIsCompOffModalOpen(false);
            handleLeaveUpdated();
          }}
        />
      )}
    </div>
  );
}

