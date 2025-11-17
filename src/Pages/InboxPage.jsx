import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { timesheetAPI } from "../api/timesheetApi";
import { resignationAPI } from "../api/resignationService";
import { leaveAPI } from "../api/leaveApi";
import Sidebar from "../components/Siderbar";
import Header from "../components/Header";

// Add this AFTER your imports, BEFORE the InboxPage component


// ✅ UPDATED: FIFO Alert Modal with Action Buttons
// ✅ UPDATED: FIFO Alert Modal with Action Buttons
const FIFOAlertModal = ({
  isOpen,
  onClose,
  pendingWeeks,
  errorMsg,
  onActionComplete,
  currentUser, // ✅ RECEIVE currentUser as prop
}) => {
  const [actionLoading, setActionLoading] = useState(null);
  const [selectedWeeks, setSelectedWeeks] = useState(new Set());
  const [actionResults, setActionResults] = useState(null);

  // ✅ FIX: Extract emp_id from currentUser prop
  const loggedInUserId = currentUser?.emp_id;

  console.log("🔍 FIFOAlertModal - Logged in user:", {
    currentUser,
    emp_id: loggedInUserId,
  });

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedWeeks(new Set());
      setActionResults(null);
      setActionLoading(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const weeks = Array.isArray(pendingWeeks)
    ? pendingWeeks
    : [pendingWeeks].filter(Boolean);

  const handleSelectWeek = (timesheetId) => {
    setSelectedWeeks((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(timesheetId)) {
        newSet.delete(timesheetId);
      } else {
        newSet.add(timesheetId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedWeeks.size === weeks.length) {
      setSelectedWeeks(new Set());
    } else {
      setSelectedWeeks(new Set(weeks.map((w) => w.timesheet_id)));
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedWeeks.size === 0) {
      alert("⚠️ Please select at least one week");
      return;
    }

    // ✅ CRITICAL: Validate logged-in user exists
    if (!loggedInUserId) {
      alert("❌ Error: Cannot determine logged-in user. Please refresh and try again.");
      console.error("❌ loggedInUserId is undefined:", { currentUser, loggedInUserId });
      return;
    }

    const confirmMsg = `Are you sure you want to ${action} ${selectedWeeks.size} week(s)?`;
    if (!window.confirm(confirmMsg)) return;

    setActionLoading(action);

    try {
      console.log("🔄 Sending bulk action request:", {
        timesheet_ids: Array.from(selectedWeeks),
        action,
        approver_id: loggedInUserId, // ✅ CRITICAL: Send logged-in user's emp_id
        count: selectedWeeks.size,
      });

      // ✅ FIX: Pass approver_id as 4th parameter
      const response = await timesheetAPI.bulkActionPendingWeeks(
        Array.from(selectedWeeks),
        action,
        `Bulk ${action}d from FIFO popup`,
        loggedInUserId // ✅ CRITICAL: Pass logged-in user's emp_id
      );

      console.log("✅ Bulk action response:", response);

      // ✅ Show detailed results
      const successCount =
        response.results?.filter((r) => r.status === "success").length || 0;
      const errorCount = response.errors?.length || 0;

      setActionResults({
        success: successCount > 0,
        message:
          `${successCount} timesheet(s) ${action}ed successfully` +
          (errorCount > 0 ? `, ${errorCount} failed` : ""),
        results: response.results,
        errors: response.errors,
      });

      // Wait 2 seconds then refresh and close
      setTimeout(() => {
        onActionComplete(); // This will refresh the inbox
        onClose();
      }, 2000);
    } catch (error) {
      console.error("❌ Bulk action error:", error);
      setActionResults({
        success: false,
        message: error.message || "Failed to process timesheets",
      });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full mx-4 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <div className="ml-3">
                <h3 className="text-lg font-bold text-white">
                  ⚠️ FIFO Policy Violation
                </h3>
                <p className="text-sm text-amber-50">
                  Earlier Weeks Pending Action
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Body - Scrollable */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <p className="text-gray-700 mb-4 leading-relaxed">{errorMsg}</p>

          {/* Success/Error Results */}
          {actionResults && (
            <div
              className={`mb-4 p-4 rounded-lg ${
                actionResults.success
                  ? "bg-green-50 border border-green-200"
                  : "bg-red-50 border border-red-200"
              }`}
            >
              <p
                className={`font-semibold ${
                  actionResults.success ? "text-green-800" : "text-red-800"
                }`}
              >
                {actionResults.success ? "✅" : "❌"} {actionResults.message}
              </p>
              {actionResults.results && actionResults.results.length > 0 && (
                <ul className="mt-2 text-sm space-y-1">
                  {actionResults.results.map((r, i) => (
                    <li key={i} className="text-green-700">
                      ✓ {r.week}: {r.action}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Instructions */}
          <div className="bg-blue-50 rounded-lg p-4 mb-4">
            <div className="flex items-start">
              <svg
                className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="ml-3">
                <p className="text-sm text-blue-800 font-medium mb-1">
                  📋 Quick Action:
                </p>
                <p className="text-xs text-blue-700">
                  Select weeks below and click Approve/Reject to process them
                  immediately.
                </p>
              </div>
            </div>
          </div>

          {/* Pending Weeks Table */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg overflow-hidden">
            <div className="bg-amber-100 px-4 py-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-amber-800">
                ⏰ Pending Weeks ({weeks.length})
              </span>
              <button
                onClick={handleSelectAll}
                className="text-xs text-amber-700 hover:text-amber-900 font-medium"
              >
                {selectedWeeks.size === weeks.length
                  ? "☑ Deselect All"
                  : "☐ Select All"}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-white border-b border-amber-200">
                  <tr>
                    <th className="px-4 py-2 text-left">
                      <input
                        type="checkbox"
                        checked={
                          selectedWeeks.size === weeks.length &&
                          weeks.length > 0
                        }
                        onChange={handleSelectAll}
                        className="rounded border-gray-300"
                      />
                    </th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700">
                      Week Period
                    </th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700">
                      Project
                    </th>
                    <th className="px-4 py-2 text-center font-semibold text-gray-700">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-amber-100">
                  {weeks.map((week, index) => (
                    <tr
                      key={week.timesheet_id || index}
                      className="hover:bg-amber-50"
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedWeeks.has(week.timesheet_id)}
                          onChange={() => handleSelectWeek(week.timesheet_id)}
                          className="rounded border-gray-300"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                          {week.week_start_date} → {week.week_end_date}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {week.project_name || "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          ⏳ Pending
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected Count */}
          {selectedWeeks.size > 0 && (
            <div className="mt-3 text-sm text-gray-600">
              ✓ {selectedWeeks.size} week(s) selected
            </div>
          )}
        </div>

        {/* Footer - Action Buttons */}
        <div className="bg-gray-50 px-6 py-4 border-t flex items-center justify-between">
          <button
            onClick={onClose}
            disabled={actionLoading}
            className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
          >
            {actionResults ? "Close" : "Cancel"}
          </button>

          {!actionResults && (
            <div className="flex space-x-3">
              <button
                onClick={() => handleBulkAction("reject")}
                disabled={actionLoading || selectedWeeks.size === 0}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {actionLoading === "reject" ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 mr-2"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Rejecting...
                  </>
                ) : (
                  <>❌ Reject Selected ({selectedWeeks.size})</>
                )}
              </button>

              <button
                onClick={() => handleBulkAction("approve")}
                disabled={actionLoading || selectedWeeks.size === 0}
                className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {actionLoading === "approve" ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 mr-2"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Approving...
                  </>
                ) : (
                  <>✅ Approve Selected ({selectedWeeks.size})</>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const InboxPage = () => {
  const { user } = useAuth();
  const [inbox, setInbox] = useState([]);
  const [allInbox, setAllInbox] = useState([]); // ✅ Store unfiltered data for counts
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [activeTab, setActiveTab] = useState("pending");
  const [selectedCategory, setSelectedCategory] = useState("all"); // ✅ NEW: Category filter
  // ✅ ADD THESE TWO LINES:
  const [fifoModalOpen, setFifoModalOpen] = useState(false);
  const [fifoModalData, setFifoModalData] = useState(null);

  // ✅ Fetch inbox when category changes
  useEffect(() => {
    if (user) fetchInbox();
  }, [user, selectedCategory]);

  const fetchInbox = async () => {
    setLoading(true);
    try {
      if (!user?.emp_id) {
        console.error("❌ Error: Employee id not provided");
        setInbox([]);
        setAllInbox([]);
        setLoading(false);
        return;
      }

      console.log(
        `📥 Fetching ${selectedCategory} inbox for employee:`,
        user.emp_id
      );

      // ✅ Fetch filtered data for display
      const resp = await timesheetAPI.getInboxByType(
        user.emp_id,
        selectedCategory
      );
      setInbox(resp.inbox || []);

      // ✅ Fetch ALL data for accurate counts (only if viewing filtered category)
      if (selectedCategory !== "all") {
        const allResp = await timesheetAPI.getInboxByType(user.emp_id, "all");
        setAllInbox(allResp.inbox || []);
      } else {
        setAllInbox(resp.inbox || []);
      }
    } catch (err) {
      console.error("❌ Error fetching Inbox:", err);
      setInbox([]);
      setAllInbox([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (notification, action) => {
    const isResignation =
      notification.attribute_type === "resignation" ||
      notification.message.toLowerCase().includes("resignation");
    const isLeave = notification.attribute_type === "leave_request";

    const type = isResignation
      ? "resignation"
      : isLeave
      ? "leave request"
      : "timesheet";

    const confirmMessage = `Are you sure you want to ${action} this ${type}?`;
    if (!window.confirm(confirmMessage)) return;

    setActionLoading(notification.id);

    try {
      if (isResignation) {
        let resignationId =
          notification.resignation_id || notification.attribute_id;

        if (!resignationId && notification.data) {
          try {
            const parsedData =
              typeof notification.data === "string"
                ? JSON.parse(notification.data)
                : notification.data;
            resignationId = parsedData.resignationId;
          } catch (e) {
            console.error("❌ Failed to parse notification data:", e);
          }
        }

        if (!resignationId) {
          throw new Error("Could not determine resignation ID");
        }

        await resignationAPI.actionResignation(resignationId, action);
      } else if (isLeave) {
        await leaveAPI.actionInbox(notification.id, action, "");
      } else {
        // Timesheet logic
        await timesheetAPI.actionInbox(notification.id, action, "");
      }

      await fetchInbox();
      alert(
        `${
          type.charAt(0).toUpperCase() + type.slice(1)
        } ${action}d successfully.`
      );
    } catch (err) {
      console.error("❌ Action error:", err);
      console.log("🔍 Full error response:", err.response?.data);

      // ✅ FIX: Check for FIFO violation in MULTIPLE places
      const errorData = err.response?.data;
      const errorMsg =
        errorData?.userMessage ||
        errorData?.error ||
        errorData?.message ||
        err.message;

      // ✅ CRITICAL: Check if error message contains FIFO-related text
      const isFifoError =
        errorData?.fifoViolation === true ||
        errorMsg?.toLowerCase().includes("earlier week") ||
        errorMsg?.toLowerCase().includes("chronological order") ||
        errorMsg?.toLowerCase().includes("fifo");

      if (isFifoError) {
        console.log("🚨 FIFO violation detected!");
        // ✅ FIX: Get pending weeks from notification's timesheet
        const getPendingWeeksForEmployee = async () => {
          try {
            // Extract employee_id from notification data
            let empId = notification.from_emp_id;

            if (notification.data) {
              try {
                const parsedData =
                  typeof notification.data === "string"
                    ? JSON.parse(notification.data)
                    : notification.data;
                empId = parsedData.employee_id || empId;
              } catch (e) {
                console.error("Failed to parse notification data:", e);
              }
            }

            console.log(`🔍 Fetching pending weeks for employee: ${empId}`);

            // Query for ALL pending weeks for this employee
            const pendingQuery = `
        SELECT 
          t.id as timesheet_id,
          t.emp_id,
          DATE_FORMAT(t.week_start_date, '%Y-%m-%d') as week_start_date,
          DATE_FORMAT(t.week_end_date, '%Y-%m-%d') as week_end_date,
          p.name as project_name,
          t.total_hrs
        FROM timesheets t
        LEFT JOIN projects p ON t.project_id = p.id
        WHERE t.emp_id = ?
          AND t.status = 'pending'
          AND (t.l1_approver = ? OR t.l2_approver = ?)
        ORDER BY t.week_start_date ASC
      `;

            const response = await fetch(
              "http://localhost:5550/api/timesheet/pending-weeks",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  emp_id: empId,
                  approver_id: user.emp_id,
                }),
              }
            );

            if (response.ok) {
              const data = await response.json();
              return data.pendingWeeks || [];
            }

            return [];
          } catch (error) {
            console.error("Error fetching pending weeks:", error);
            return [];
          }
        };

        // Fetch pending weeks and show modal
        getPendingWeeksForEmployee().then((pendingWeeks) => {
          setFifoModalData({
            pendingWeeks: pendingWeeks,
            errorMsg: errorMsg,
          });
          setFifoModalOpen(true);
        });

        // Try to extract week info from error message if earlierWeek not provided
        let earlierWeek = errorData?.earlierWeek;

        if (!earlierWeek && errorMsg) {
          // Try to parse week dates from error message
          const weekMatch =
            errorMsg.match(
              /Week (\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})/i
            ) || errorMsg.match(/(\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})/i);

          if (weekMatch) {
            earlierWeek = {
              week_start_date: weekMatch[1],
              week_end_date: weekMatch[2],
            };
          }
        }

        // Show custom FIFO modal
        setFifoModalData({
          earlierWeek: earlierWeek || {
            week_start_date: "Unknown",
            week_end_date: "Unknown",
          },
          errorMsg: errorMsg,
        });
        setFifoModalOpen(true);

        console.log("📌 Earlier timesheet needs action:", earlierWeek);
      } else if (errorData?.alreadyActioned) {
        // Handle already actioned error
        const actionBy = errorData.actionBy || "another approver";
        alert(
          `⚠️ ${
            errorMsg || `This timesheet was already actioned by ${actionBy}`
          }`
        );
      } else {
        // Generic error - DO NOT show as alert, use modal instead
        alert(`Failed to ${action} ${type}: ${errorMsg}`);
      }

      // Refresh inbox to show updated state
      await fetchInbox();
    } finally {
      setActionLoading(null);
    }
  };

  // ✅ Calculate counts from allInbox (unfiltered data)
  const getCategoryCounts = () => {
    const dataSource = allInbox.length > 0 ? allInbox : inbox;

    const pending = dataSource.filter(
      (n) => !n.action_status || n.action_status === "pending"
    );

    const archive = dataSource.filter(
      (n) =>
        n.action_status &&
        n.action_status !== "pending" &&
        (n.action_status === "approve" ||
          n.action_status === "approved" ||
          n.action_status === "accept" ||
          n.action_status === "Accepted" ||
          n.action_status === "reject" ||
          n.action_status === "rejected" ||
          n.action_status === "Rejected")
    );

    const counts = {
      all: dataSource.length,
      timesheet: dataSource.filter(
        (n) => n.attribute_type === "timesheet_submission"
      ).length,
      leave: dataSource.filter((n) => n.attribute_type === "leave_request")
        .length,
      resignation: dataSource.filter((n) => n.attribute_type === "resignation")
        .length,
    };

    const pendingCounts = {
      all: pending.length,
      timesheet: pending.filter(
        (n) => n.attribute_type === "timesheet_submission"
      ).length,
      leave: pending.filter((n) => n.attribute_type === "leave_request").length,
      resignation: pending.filter((n) => n.attribute_type === "resignation")
        .length,
    };

    const archivedCounts = {
      all: archive.length,
      timesheet: archive.filter(
        (n) => n.attribute_type === "timesheet_submission"
      ).length,
      leave: archive.filter((n) => n.attribute_type === "leave_request").length,
      resignation: archive.filter((n) => n.attribute_type === "resignation")
        .length,
    };

    return { counts, pendingCounts, archivedCounts };
  };

  // Filter displayed inbox based on activeTab
  const pending = inbox.filter(
    (n) => !n.action_status || n.action_status === "pending"
  );

  const archive = inbox.filter(
    (n) =>
      n.action_status &&
      n.action_status !== "pending" &&
      (n.action_status === "approve" ||
        n.action_status === "approved" ||
        n.action_status === "accept" ||
        n.action_status === "Accepted" ||
        n.action_status === "reject" ||
        n.action_status === "rejected" ||
        n.action_status === "Rejected")
  );

  const { counts, pendingCounts, archivedCounts } = getCategoryCounts();

  const renderNotification = (n) => {
    const isProcessing = actionLoading === n.id;
    const isResignation =
      n.attribute_type === "resignation" ||
      n.message.toLowerCase().includes("resignation");
    const isTimesheet =
      n.attribute_type === "timesheet_submission" || n.timesheet_id;
    const isLeave = n.attribute_type === "leave_request"; // ✅ NEW

    // ✅ Parse leave request data
    let parsedData = {};
    if (n.data) {
      try {
        parsedData = typeof n.data === "string" ? JSON.parse(n.data) : n.data;
      } catch (e) {
        console.error("Failed to parse notification data:", e);
      }
    }

    // Handle approved/accepted status
    if (
      n.action_status === "approve" ||
      n.action_status === "approved" ||
      n.action_status === "accept" ||
      n.action_status === "Accepted"
    ) {
      return (
        <div className="flex justify-between items-center w-full">
          <div>
            <div className="text-sm font-medium">{n.message}</div>
            <div className="text-xs text-gray-500">
              Employee: {n.employee_name}
            </div>
            {isResignation && n.resignation_reason && (
              <div className="text-xs text-gray-500">
                Reason: {n.resignation_reason}
              </div>
            )}
            {isTimesheet && (
              <>
                <div className="text-xs text-gray-500">
                  Project: {n.project_name}
                </div>
                <div className="text-xs text-gray-500">
                  Week: {n.week_start_date} → {n.week_end_date}
                </div>
                <div className="text-xs text-gray-500">
                  Total hours: {n.total_hrs || 0}
                </div>
              </>
            )}
            {isLeave && (
              <>
                <div className="text-xs text-gray-500">
                  Leave Type: {parsedData.leaveType}
                </div>
                <div className="text-xs text-gray-500">
                  From:{" "}
                  {parsedData.fromDate
                    ? new Date(parsedData.fromDate).toLocaleDateString("en-GB")
                    : "N/A"}{" "}
                  → To:{" "}
                  {parsedData.toDate
                    ? new Date(parsedData.toDate).toLocaleDateString("en-GB")
                    : "N/A"}
                </div>
              </>
            )}
          </div>
          <span className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm font-medium">
            Approved
          </span>
        </div>
      );
    }

    // Handle rejected status
    if (
      n.action_status === "reject" ||
      n.action_status === "rejected" ||
      n.action_status === "Rejected"
    ) {
      return (
        <div className="flex justify-between items-center w-full">
          <div>
            <div className="text-sm font-medium">{n.message}</div>
            <div className="text-xs text-gray-500">
              Employee: {n.employee_name}
            </div>
            {isResignation && n.resignation_reason && (
              <div className="text-xs text-gray-500">
                Reason: {n.resignation_reason}
              </div>
            )}
            {isTimesheet && (
              <>
                <div className="text-xs text-gray-500">
                  Project: {n.project_name}
                </div>
                <div className="text-xs text-gray-500">
                  Week: {n.week_start_date} → {n.week_end_date}
                </div>
              </>
            )}
            {isLeave && (
              <>
                <div className="text-xs text-gray-500">
                  Leave Type: {parsedData.leaveType}
                </div>
                <div className="text-xs text-gray-500">
                  From:{" "}
                  {parsedData.fromDate
                    ? new Date(parsedData.fromDate).toLocaleDateString("en-GB")
                    : "N/A"}{" "}
                  → To:{" "}
                  {parsedData.toDate
                    ? new Date(parsedData.toDate).toLocaleDateString("en-GB")
                    : "N/A"}
                </div>
              </>
            )}
          </div>
          <span className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm font-medium">
            Rejected
          </span>
        </div>
      );
    }

    // Handle pending resignation
    if (isResignation) {
      return (
        <>
          <div>
            <div className="text-sm font-medium">{n.message}</div>
            <div className="text-xs text-gray-500">
              Employee: {n.employee_name}
            </div>
            {n.resignation_reason && (
              <div className="text-xs text-gray-500">
                Reason: {n.resignation_reason}
              </div>
            )}
            {n.notice_period_end_date && (
              <div className="text-xs text-gray-500">
                Last Working Day:{" "}
                {new Date(n.notice_period_end_date).toLocaleDateString()}
              </div>
            )}
          </div>
          <div className="space-x-2">
            <button
              disabled={isProcessing}
              onClick={() => handleAction(n, "approve")}
              className="px-3 py-1 bg-blue-600 text-white rounded text-sm disabled:bg-gray-400 hover:bg-blue-700"
            >
              {isProcessing ? "Processing..." : "Accept"}
            </button>
            <button
              disabled={isProcessing}
              onClick={() => handleAction(n, "reject")}
              className="px-3 py-1 bg-gray-600 text-white rounded text-sm disabled:bg-gray-400 hover:bg-gray-700"
            >
              {isProcessing ? "Processing..." : "Reject"}
            </button>
          </div>
        </>
      );
    }

    // ✅ NEW: Handle pending leave request
    if (isLeave) {
      return (
        <>
          <div className="flex-1">
            <div className="text-sm font-medium">{n.message}</div>
            <div className="text-xs text-gray-500 mt-1">
              Employee: {n.employee_name}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              <span className="font-semibold">Leave Type:</span>{" "}
              {parsedData.leaveType}
            </div>
            <div className="text-xs text-gray-500">
              <span className="font-semibold">From:</span>{" "}
              {parsedData.fromDate
                ? new Date(parsedData.fromDate).toLocaleDateString("en-GB")
                : "N/A"}
              {" → "}
              <span className="font-semibold">To:</span>{" "}
              {parsedData.toDate
                ? new Date(parsedData.toDate).toLocaleDateString("en-GB")
                : "N/A"}
            </div>
            {parsedData.note && (
              <div className="text-xs text-gray-500 italic mt-1">
                <span className="font-semibold">Note:</span> {parsedData.note}
              </div>
            )}
          </div>
          <div className="flex space-x-2">
            <button
              disabled={isProcessing}
              onClick={() => handleAction(n, "approve")}
              className="px-4 py-2 bg-green-600 text-white rounded text-sm font-medium disabled:bg-gray-400 hover:bg-green-700"
            >
              {isProcessing ? "Processing..." : "Approve"}
            </button>
            <button
              disabled={isProcessing}
              onClick={() => handleAction(n, "reject")}
              className="px-4 py-2 bg-red-600 text-white rounded text-sm font-medium disabled:bg-gray-400 hover:bg-red-700"
            >
              {isProcessing ? "Processing..." : "Reject"}
            </button>
          </div>
        </>
      );
    }

    // Handle pending timesheet
    if (isTimesheet) {
      return (
        <>
          <div>
            <div className="text-sm font-medium">{n.message}</div>
            <div className="text-xs text-gray-500">
              Employee: {n.employee_name} • Project: {n.project_name}
            </div>
            <div className="text-xs text-gray-500">
              Week: {n.week_start_date} → {n.week_end_date}
            </div>
            <div className="text-xs text-gray-500">
              Total hours: {n.total_hrs || 0}
            </div>
          </div>
          <div className="space-x-2">
            <button
              disabled={isProcessing}
              onClick={() => handleAction(n, "approve")}
              className="px-3 py-1 bg-green-600 text-white rounded text-sm disabled:bg-gray-400 hover:bg-green-700"
            >
              {isProcessing ? "Processing..." : "Approve"}
            </button>
            <button
              disabled={isProcessing}
              onClick={() => handleAction(n, "reject")}
              className="px-3 py-1 bg-red-600 text-white rounded text-sm disabled:bg-gray-400 hover:bg-red-700"
            >
              {isProcessing ? "Processing..." : "Reject"}
            </button>
          </div>
        </>
      );
    }

    // Fallback
    return (
      <div className="flex justify-between items-center w-full">
        <div>
          <div className="text-sm font-medium">{n.message}</div>
          <div className="text-xs text-gray-500">
            Employee: {n.employee_name}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-lg">Loading inbox...</div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Inbox</h2>
          </div>

          <div className="grid grid-cols-12 gap-6">
            {/* ✅ NEW: Left Sidebar - Categories */}
            <div className="col-span-3 bg-white rounded-lg shadow p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase">
                Categories
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-colors ${
                    selectedCategory === "all"
                      ? "bg-blue-50 text-blue-700 font-medium"
                      : "hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <span className="flex items-center">
                    <svg
                      className="w-5 h-5 mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                      />
                    </svg>
                    All Items
                  </span>
                  <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs font-semibold">
                    {activeTab === "pending"
                      ? pendingCounts.all
                      : archivedCounts.all}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedCategory("timesheet")}
                  className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-colors ${
                    selectedCategory === "timesheet"
                      ? "bg-blue-50 text-blue-700 font-medium"
                      : "hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <span className="flex items-center">
                    <svg
                      className="w-5 h-5 mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Timesheet Approvals
                  </span>
                  <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs font-semibold">
                    {activeTab === "pending"
                      ? pendingCounts.timesheet
                      : archivedCounts.timesheet}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedCategory("leave")}
                  className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-colors ${
                    selectedCategory === "leave"
                      ? "bg-blue-50 text-blue-700 font-medium"
                      : "hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <span className="flex items-center">
                    <svg
                      className="w-5 h-5 mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    Leave Requests
                  </span>
                  <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs font-semibold">
                    {activeTab === "pending"
                      ? pendingCounts.leave
                      : archivedCounts.leave}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedCategory("resignation")}
                  className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-colors ${
                    selectedCategory === "resignation"
                      ? "bg-blue-50 text-blue-700 font-medium"
                      : "hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <span className="flex items-center">
                    <svg
                      className="w-5 h-5 mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                    Off - Boarding
                  </span>
                  <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs font-semibold">
                    {activeTab === "pending"
                      ? pendingCounts.resignation
                      : archivedCounts.resignation}
                  </span>
                </button>
              </div>
            </div>

            {/* Right Content - Pending/Archive Tabs */}
            <div className="col-span-9">
              {/* Tabs */}
              <div className="flex space-x-4 mb-4">
                <button
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === "pending"
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                  onClick={() => setActiveTab("pending")}
                >
                  Pending ({pending.length})
                </button>
                <button
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === "archive"
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                  onClick={() => setActiveTab("archive")}
                >
                  Archive ({archive.length})
                </button>
              </div>

              {/* Content */}
              {activeTab === "pending" &&
                (pending.length === 0 ? (
                  <div className="text-sm text-gray-500 bg-white p-6 rounded-lg border text-center">
                    <svg
                      className="w-12 h-12 mx-auto mb-3 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                      />
                    </svg>
                    <p className="text-lg font-medium text-gray-700 mb-1">
                      No pending requests
                    </p>
                    <p className="text-sm text-gray-500">
                      All caught up! New requests will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pending.map((n) => (
                      <div
                        key={n.id}
                        className="p-4 border rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="flex justify-between items-start gap-4">
                          {renderNotification(n)}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}

              {activeTab === "archive" &&
                (archive.length === 0 ? (
                  <div className="text-sm text-gray-500 bg-white p-6 rounded-lg border text-center">
                    <svg
                      className="w-12 h-12 mx-auto mb-3 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                      />
                    </svg>
                    <p className="text-lg font-medium text-gray-700 mb-1">
                      No archived items
                    </p>
                    <p className="text-sm text-gray-500">
                      Approved or rejected items will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {archive.map((n) => (
                      <div
                        key={n.id}
                        className="p-4 border rounded-lg bg-white shadow-sm"
                      >
                        <div className="flex justify-between items-start gap-4">
                          {renderNotification(n)}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
            </div>
          </div>
        </main>
      </div>

      {/* ✅ ADD THIS BEFORE CLOSING </div> */}
      {/* <FIFOAlertModal
        isOpen={fifoModalOpen}
        onClose={() => setFifoModalOpen(false)}
        earlierWeek={fifoModalData?.earlierWeek}
        errorMsg={fifoModalData?.errorMsg}
      /> */}

      {/* ✅ UPDATED: Pass pendingWeeks and onActionComplete */}
      <FIFOAlertModal
        isOpen={fifoModalOpen}
        onClose={() => setFifoModalOpen(false)}
        pendingWeeks={fifoModalData?.pendingWeeks}
        errorMsg={fifoModalData?.errorMsg}
        onActionComplete={fetchInbox} // ✅ ADD THIS
        currentUser={user} // ✅ ADD THIS
      />
    </div>
  );
};

export default InboxPage;
