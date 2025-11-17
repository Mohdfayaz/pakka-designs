// frontend/src/api/timesheetPoliciesApi.js
const API_BASE_URL = "http://localhost:5550";

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Network error" }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

const apiRequest = async (endpoint, options = {}) => {
  const config = {
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    ...options,
  };

  const token =
    localStorage.getItem("token") || localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  return handleResponse(response);
};

export const policiesAPI = {
  // GET all policies
  getAllPolicies: async () => apiRequest("/api/timesheet-policies"),

  // GET policy by ID
  getPolicyById: async (id) => apiRequest(`/api/timesheet-policies/${id}`),

  // GET policy periods
  getPolicyPeriods: async (id) =>
    apiRequest(`/api/timesheet-policies/${id}/periods`),

  // CREATE policy
  createPolicy: async (data) =>
    apiRequest("/api/timesheet-policies", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // UPDATE policy basic details
  updatePolicy: async (id, data) =>
    apiRequest(`/api/timesheet-policies/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // UPDATE policy settings
  updatePolicySettings: async (id, settings) =>
    apiRequest(`/api/timesheet-policies/${id}/settings`, {
      method: "PUT",
      body: JSON.stringify(settings),
    }),

  // DELETE policy
  deletePolicy: async (id) =>
    apiRequest(`/api/timesheet-policies/${id}`, { method: "DELETE" }),

  // GET employees assigned to policy
  getPolicyEmployees: async (id, search = "") => {
    const params = search ? `?search=${encodeURIComponent(search)}` : "";
    return apiRequest(`/api/timesheet-policies/${id}/employees${params}`);
  },

  // GET available employees
  getAvailableEmployees: async (id) =>
    apiRequest(`/api/timesheet-policies/${id}/available-employees`),

  // ASSIGN employees to policy
  assignEmployees: async (id, empIds) =>
    apiRequest(`/api/timesheet-policies/${id}/employees`, {
      method: "POST",
      body: JSON.stringify({ emp_ids: empIds }),
    }),

  // REMOVE employee from policy
  removeEmployee: async (id, assignmentId) =>
    apiRequest(`/api/timesheet-policies/${id}/employees/${assignmentId}`, {
      method: "DELETE",
    }),

  // GET policy activity log
  getPolicyActivity: async (id) =>
    apiRequest(`/api/timesheet-policies/${id}/activity`),
};
