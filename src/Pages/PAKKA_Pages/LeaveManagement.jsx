// import React, { useState } from 'react';
// import RequestLeaveModal from './RequestLeaveModal';
// import PolicyAdminDashboard from './PolicyAdminDashboard.jsx';
// import CompOffCreditModal from './comp-off/CompOffCreditModal.jsx'; // ✅

// const LeaveManagement = () => {
//   const [isRequestLeaveOpen, setIsRequestLeaveOpen] = useState(false);
//   const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
//   const [isCompOffModalOpen, setIsCompOffModalOpen] = useState(false);

//   // For demonstration, we assume the user is HR.
//   const isUserHR = true;

//   return (
//     <div className="w-full">
//       <div className="flex flex-col items-end space-y-2 pr-10">
//         {/* Request Leave button */}
//         <button
//           onClick={() => setIsRequestLeaveOpen(true)}
//           className="bg-green-600 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-green-700"
//         >
//           Request Leave
//         </button>

//         {/* Policy link opens Comp Off Credit modal */}
//         <button
//           type="button"
//           onClick={() => setIsCompOffModalOpen(true)}
//           className="text-green-600 underline"
//         >
//           Leave Policy Explanation
//         </button>

//         {/* This button opens the modal instead of changing the page */}
//         {isUserHR && (
//           <button
//             onClick={() => setIsAdminModalOpen(true)}
//             className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-blue-700"
//           >
//             Manage Leave Policies (HR)
//           </button>
//         )}
//       </div>

//       {/* Show RequestLeaveModal */}
//       {isRequestLeaveOpen && (
//         <RequestLeaveModal onClose={() => setIsRequestLeaveOpen(false)} />
//       )}

//       {/* Show the new HR admin modal when its state is true */}
//       {isAdminModalOpen && (
//         <PolicyAdminDashboard onClose={() => setIsAdminModalOpen(false)} />
//       )}

//       {/* Comp Off Credit Modal */}
//       {isCompOffModalOpen && (
//         <CompOffCreditModal
//           onClose={() => setIsCompOffModalOpen(false)}
//           onSuccess={() => setIsCompOffModalOpen(false)}
//         />
//       )}
//     </div>
//   );
// };

// export default LeaveManagement;






import React, { useState } from 'react';
import RequestLeaveModal from './RequestLeaveModal';
import PolicyAdminDashboard from './PolicyAdminDashboard.jsx';
import CompOffCreditModal from './comp-off/CompOffCreditModal.jsx'; // ✅

const LeaveManagement = () => {
  const [isRequestLeaveOpen, setIsRequestLeaveOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isCompOffModalOpen, setIsCompOffModalOpen] = useState(false);

  // For demonstration, we assume the user is HR.
  const isUserHR = true;

  return (
    <div className="w-full">
      <div className="flex flex-col items-end space-y-2 pr-10">
        {/* Request Leave button */}
        <button
          onClick={() => setIsRequestLeaveOpen(true)}
          className="bg-green-600 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-green-700"
        >
          Request Leave
        </button>

        {/* Policy link opens Comp Off Credit modal */}
        <button
          type="button"
          onClick={() => setIsCompOffModalOpen(true)}
          className="text-green-600 underline"
        >
          Leave Policy Explanation
        </button>

        {/* This button opens the modal instead of changing the page */}
        {isUserHR && (
          <button
            onClick={() => setIsAdminModalOpen(true)}
            className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-blue-700"
          >
            Manage Leave Policies (HR)
          </button>
        )}
      </div>

      {/* Show RequestLeaveModal */}
      {isRequestLeaveOpen && (
        <RequestLeaveModal onClose={() => setIsRequestLeaveOpen(false)} />
      )}

      {/* Show the new HR admin modal when its state is true */}
      {isAdminModalOpen && (
        <PolicyAdminDashboard onClose={() => setIsAdminModalOpen(false)} />
      )}

      {/* Comp Off Credit Modal */}
      {isCompOffModalOpen && (
        <CompOffCreditModal
          onClose={() => setIsCompOffModalOpen(false)}
          onSuccess={() => setIsCompOffModalOpen(false)}
        />
      )}
    </div>
  );
};

export default LeaveManagement;
