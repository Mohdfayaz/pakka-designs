const API_BASE_URL = "http://localhost:5550";

// Helper function to handle API responses
// const handleResponse = async (response) => {
//   if (!response.ok) {
//     const error = await response
//       .json()
//       .catch(() => ({ error: "Network error" }));
//     throw new Error(error.error || `HTTP error! status: ${response.status}`);
//   }
//   return response.json();
// };

// const handleResponse = async (response) => {
//   if (!response.ok) {
//     const error = await response
//       .json()
//       .catch(() => ({ error: "Network error" }));

//     // ✅ FIX: Include additional error details for better UI handling
//     const errorMessage = error.error || error.message || `HTTP error! status: ${response.status}`;
//     const err = new Error(errorMessage);
//     err.alreadyActioned = error.alreadyActioned || false;
//     err.actionBy = error.actionBy || null;
//     throw err;
//   }
//   return response.json();
// };

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Network error" }));

    // ✅ FIX: Extract userMessage if available
    const errorMessage =
      error.userMessage ||
      error.error ||
      error.message ||
      `HTTP error! status: ${response.status}`;
    const err = new Error(errorMessage);

    // ✅ Attach additional error metadata
    err.alreadyActioned = error.alreadyActioned || false;
    err.actionBy = error.actionBy || null;
    err.currentStatus = error.currentStatus || null;

    throw err;
  }
  return response.json();
};

const getStoredToken = () => {
  return (
    localStorage.getItem("token") || localStorage.getItem("authToken") || null
  );
};

const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    credentials: "include",
    ...options,
  };

  const token = getStoredToken();
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }

  const response = await fetch(url, config);
  return handleResponse(response);
};

// ✅ All API helpers grouped in one exported object
export const timesheetAPI = {
  // Existing functions...
  getEmployeeProjects: async (empId) =>
    apiRequest(`/api/timesheet/projects/${empId}`),
  getMyProjects: async () => apiRequest("/api/timesheet/projects"),

  getProjectManagers: async (projectId, empId = null) => {
    const url = empId
      ? `/api/timesheet/managers/${projectId}?empId=${empId}`
      : `/api/timesheet/managers/${projectId}`;

    return apiRequest(url);
  },
  getEmployeeTimesheets: async (empId, status = null, page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit });
    if (status && status !== "all") params.append("status", status);
    return apiRequest(`/api/timesheet/employee/${empId}?${params.toString()}`);
  },
  saveTimesheet: async (timesheetData) =>
    apiRequest("/api/timesheet/save", {
      method: "POST",
      body: JSON.stringify(timesheetData),
    }),
  // submitTimesheet: async (timesheetId) =>
  //   apiRequest(`/api/timesheet/submit/${timesheetId}`, {
  //     method: "PUT",
  //   }),

  // ✅ UPDATED: Accept submitted_by parameter
  submitTimesheet: async (timesheetId, submittedBy = null) => {
    const body = submittedBy
      ? JSON.stringify({ submitted_by: submittedBy })
      : JSON.stringify({});

    return apiRequest(`/api/timesheet/submit/${timesheetId}`, {
      method: "PUT",
      body: body,
    });
  },

  unsubmitTimesheet: async (timesheetId) =>
    apiRequest(`/api/timesheet/unsubmit/${timesheetId}`, {
      method: "PUT",
    }),

  updateTimesheetStatus: async (timesheetId, status, comments = "") =>
    apiRequest(`/api/timesheet/status/${timesheetId}`, {
      method: "PUT",
      body: JSON.stringify({ status, comments }),
    }),
  getTimesheetById: async (timesheetId) =>
    apiRequest(`/api/timesheet/${timesheetId}`),
  deleteTimesheet: async (timesheetId) =>
    apiRequest(`/api/timesheet/${timesheetId}`, { method: "DELETE" }),

  // getTimesheetForWeek: async (empId, start, end) =>
  //   apiRequest(
  //     `/api/timesheet/timesheets/${empId}?start=${encodeURIComponent(
  //       start
  //     )}&end=${encodeURIComponent(end)}`
  //   ),

  // ✅ FIXED: Add optional projectId parameter
  getTimesheetForWeek: async (empId, start, end, projectId = null) => {
    let url = `/api/timesheet/timesheets/${empId}?start=${encodeURIComponent(
      start
    )}&end=${encodeURIComponent(end)}`;

    // ✅ ADD: Include projectId if provided
    if (projectId) {
      url += `&projectId=${encodeURIComponent(projectId)}`;
    }

    return apiRequest(url);
  },

  getInbox: async (empId = null) =>
    apiRequest(
      `/api/timesheet/inbox${
        empId ? `?emp_id=${encodeURIComponent(empId)}` : ""
      }`
    ),

  getInboxCount: async (empId = null) =>
    apiRequest(
      `/api/timesheet/inbox/count${
        empId ? `?emp_id=${encodeURIComponent(empId)}` : ""
      }`
    ),

  markNotificationRead: async (notificationId) =>
    apiRequest(`/api/timesheet/inbox/${notificationId}/read`, {
      method: "PUT",
    }),

  actionInbox: async (notificationId, action, comments = "") =>
    apiRequest(`/api/timesheet/inbox/${notificationId}/action`, {
      method: "PUT",
      body: JSON.stringify({ action, comments }),
    }),

  // Add these new functions
  getPastDueTimesheets: async (empId) =>
    apiRequest(`/api/timesheet/past-due/${empId}`),

  checkOverdueNow: async (testDate = null) => {
    const params = testDate ? `?date=${testDate}` : "";
    return apiRequest(`/api/timesheet/check-overdue${params}`, {
      method: "POST",
    });
  },

  // ✅ NEW: Check missing timesheets
  checkMissingTimesheets: async (testDate = null) => {
    const params = testDate ? `?date=${testDate}` : "";
    return apiRequest(`/api/timesheet/check-missing${params}`);
  },

  // ✅ NEW: Check pending approvals
  checkPendingApprovals: async (testDate = null) => {
    const params = testDate ? `?date=${testDate}` : "";
    return apiRequest(`/api/timesheet/check-pending-approvals${params}`);
  },

  getProjectAllocatedHours: async (empId, projectId) =>
    apiRequest(`/api/timesheet/allocated-hours/${empId}/${projectId}`),

  getEmployeeJoiningDate: async (empId) =>
    apiRequest(`/api/timesheet/joining-date/${empId}`),

  getProjectAllocatedHoursWithLeave: async (
    empId,
    projectId,
    weekStart,
    weekEnd
  ) =>
    apiRequest(
      `/api/timesheet/allocated-hours-with-leave/${empId}/${projectId}/${weekStart}/${weekEnd}`
    ),

  refreshPastDue: async (empId) => {
    // This will trigger a refresh of past due data
    return apiRequest(`/api/timesheet/past-due/${empId}`);
  },

  saveMultipleTimesheets: async (timesheetsData) =>
    apiRequest("/api/timesheet/save-multiple", {
      method: "POST",
      body: JSON.stringify({ timesheets: timesheetsData }),
    }),

  submitMultipleTimesheets: async (timesheetIds) =>
    apiRequest("/api/timesheet/submit-multiple", {
      method: "POST",
      body: JSON.stringify({ timesheet_ids: timesheetIds }),
    }),

  // 🔥 NEW: Timesheet settings
  getTimesheetSettings: async (projectId) =>
    apiRequest(`/api/timesheet/settings/${projectId}`),

  saveTimesheetSettings: async (projectId, settings) =>
    apiRequest(`/api/timesheet/settings/${projectId}`, {
      method: "POST",
      body: JSON.stringify(settings),
    }),

  getTimesheetStatusForWeek: async (empId, projectId, weekStart, weekEnd) =>
    apiRequest(
      `/api/timesheet/status/${empId}/${projectId}?start=${encodeURIComponent(
        weekStart
      )}&end=${encodeURIComponent(weekEnd)}`
    ),

  getInboxByType: async (empId = null, type = "all") => {
    const params = new URLSearchParams();
    if (empId) params.append("emp_id", empId);
    if (type) params.append("type", type);

    return apiRequest(`/api/timesheet/inbox-by-type?${params.toString()}`);
  },

  // ✅ NEW: My Team APIs
  getTeamPendingByEmployee: async () =>
    apiRequest("/api/timesheet/team/pending-by-employee"),

  getTeamPendingByProject: async () =>
    apiRequest("/api/timesheet/team/pending-by-project"),

  getProjectTimeReport: async (projectId, weekStart, weekEnd) =>
    apiRequest(
      `/api/timesheet/team/project-time/${projectId}?weekStart=${weekStart}&weekEnd=${weekEnd}`
    ),

  bulkApproveReject: async (timesheetIds, action, comments = "") =>
    apiRequest("/api/timesheet/bulk-action", {
      method: "POST",
      body: JSON.stringify({ timesheet_ids: timesheetIds, action, comments }),
    }),

  // ✅ ADD THIS NEW FUNCTION
  getAllProjects: async () => apiRequest("/api/timesheet/all-projects"),

  // ✅ NEW: Get employee's timesheet policy
  getEmployeeTimesheetPolicy: async (empId) =>
    apiRequest(`/api/timesheet/policy/${empId}`),

  // ✅ NEW: Employee Time APIs
  getAllEmployees: async () => apiRequest("/api/timesheet/team/all-employees"),

  getEmployeeProjectsForTime: async (empId) =>
    apiRequest(`/api/timesheet/team/employee-projects/${empId}`),

  getEmployeeTimeReport: async (empId, projectIds, weekStart, weekEnd) =>
    apiRequest(
      `/api/timesheet/team/employee-time/${empId}?projectIds=${projectIds}&weekStart=${weekStart}&weekEnd=${weekEnd}`
    ),

  // ✅ NEW: Bulk action for pending weeks from popup
  bulkActionPendingWeeks: async (timesheetIds, action, comments = "", approverId = null) =>
  apiRequest("/api/timesheet/bulk-action-pending", {
    method: "POST",
    body: JSON.stringify({ 
      timesheet_ids: timesheetIds, 
      action, 
      comments,
      approver_id: approverId // ✅ ADD THIS
    }),
  }),
};
