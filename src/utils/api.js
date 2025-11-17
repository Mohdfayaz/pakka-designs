// export default api;

import axios from "axios";

const API_BASE_URL = "http://localhost:5550";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 10000, // Add timeout to prevent hanging requests
});

export const authAPI = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (userData) => api.post("/auth/register", userData),
  logout: () => api.get("/auth/logout"),
  forgotPassword: (email) => api.post("/auth/forgot", { email }),
  showResetForm: (token) => api.get(`/auth/reset-password/${token}`),
  resetPassword: (token, passwords) =>
    api.post(`/auth/reset-password/${token}`, passwords),
  forcePasswordChange: (passwordData) =>
    api.post("/auth/force-password-change", passwordData), // FIXED: This route now exists
  getSystemStatus: () => api.get("/auth/system-status"),
  createEmployeeUser: (employeeData) =>
    api.post("/auth/create-employee-user", employeeData),
};

export const pagesAPI = {
  home: () => api.get("/api/"), // FIXED: Changed from /api/home to /api/ (root)
  profile: () => api.get("/api/profile"), // This matches the backend route

  // ✅ Profile Completion Functions (Already in your code - verify they exist)
  getProfileCompletion: (empId) => 
    empId 
      ? api.get(`/api/View_Profile/employee/${empId}/profile-completion`)
      : api.get("/api/View_Profile/me/profile-completion"),
      
  updateProfileFields: (empId, data) =>
    empId
      ? api.put(`/api/View_Profile/employee/${empId}/profile-fields`, data)
      : api.put("/api/View_Profile/me/profile-fields", data),
      
  updateLinkedInURL: (empId, url) =>
    empId
      ? api.put(`/api/View_Profile/employee/${empId}/linkedin-url`, { linkedin_url: url })
      : api.put("/api/View_Profile/me/linkedin-url", { linkedin_url: url }),
};

export const employeeAPI = {
  checkEmployeeId: (empId) =>
    api.get(`/api/Add_Employee/check-emp-id/${empId}`),
  saveWorkDetails: (workData) =>
    api.post("/api/Add_Employee/save-work-details", workData),
  getEmployeeProfile: (empId) => api.get(`/api/View_Profile/employee/${empId}`),
  getEmployeesByRole: (role) =>
    api.get(`/api/View_Profile/employees-by-role/${role}`),

  // ✅ ADD THESE:
  getAllLocations: () => api.get("/api/Add_Employee/locations"),
  getBranchesByLocation: (locationName) =>
    api.get(`/api/Add_Employee/branches/${locationName}`),

  // ✅ ADD THESE TWO NEW FUNCTIONS
  getActiveTimeTypes: () => api.get("/api/Add_Employee/time-types"),
  getActiveWorkerTypes: () => api.get("/api/Add_Employee/worker-types"),

  // ✅ ADD THESE TWO NEW METHODS:
  getActiveProbationPolicies: () => api.get("/api/Add_Employee/probation-policies"),
  getActiveNoticePeriods: () => api.get("/api/Add_Employee/notice-periods"),
};

// Shift & Weekly Off API
export const shiftAPI = {
  // Get shift options for dropdown
  getShiftOptions: () => api.get("/api/shifts/options"),

  // Get weekly off policy options for dropdown
  getWeeklyOffOptions: () => api.get("/api/shifts/weekly-off/options"),

  // Get all shifts with details
  getAllShifts: () => api.get("/api/shifts/all"),

  // Get all weekly off policies with details
  getAllWeeklyOffPolicies: () => api.get("/api/shifts/weekly-off/all"),
};

// NEW: Documents API functions

// REPLACE the documentsAPI in utils/api.js
export const documentsAPI = {
  // Get documents for current user
  getMyDocuments: () => api.get("/api/documents/me/documents"),

  // Get documents for specific employee (admin/hr only)
  getEmployeeDocuments: (empId) =>
    api.get(`/api/documents/employee/${empId}/documents`),

  // Upload documents (uses FormData, so no JSON content-type) - FIXED: Use category parameter
  uploadIdentityDoc: (formData) =>
    api.post("/api/documents/me/documents/identity", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  uploadExperienceDoc: (formData) =>
    api.post("/api/documents/me/documents/experience", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  uploadCertificateDoc: (formData) =>
    api.post("/api/documents/me/documents/certificates", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Delete documents
  deleteDocument: (category, documentId) =>
    api.delete(`/api/documents/me/documents/${category}/${documentId}`),

  // For admin/hr managing other employees - FIXED: Use category parameter
  uploadEmployeeIdentityDoc: (empId, formData) =>
    api.post(`/api/documents/employee/${empId}/documents/identity`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  uploadEmployeeExperienceDoc: (empId, formData) =>
    api.post(
      `/api/documents/employee/${empId}/documents/experience`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    ),

  uploadEmployeeCertificateDoc: (empId, formData) =>
    api.post(
      `/api/documents/employee/${empId}/documents/certificates`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    ),

  deleteEmployeeDocument: (empId, category, documentId) =>
    api.delete(
      `/api/documents/employee/${empId}/documents/${category}/${documentId}`
    ),

  // Add these to the existing documentsAPI object
  getDocumentById: (category, documentId) =>
    api.get(`/api/documents/me/documents/${category}/${documentId}`),

  updateMyIdentityDoc: (documentId, formData) =>
    api.put(`/api/documents/me/documents/identity/${documentId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  updateMyExperienceDoc: (documentId, formData) =>
    api.put(`/api/documents/me/documents/experience/${documentId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  updateMyCertificateDoc: (documentId, formData) =>
    api.put(
      `/api/documents/me/documents/certificates/${documentId}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    ),

  getEmployeeDocumentById: (empId, category, documentId) =>
    api.get(
      `/api/documents/employee/${empId}/documents/${category}/${documentId}`
    ),

  updateEmployeeIdentityDoc: (empId, documentId, formData) =>
    api.put(
      `/api/documents/employee/${empId}/documents/identity/${documentId}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    ),

  updateEmployeeExperienceDoc: (empId, documentId, formData) =>
    api.put(
      `/api/documents/employee/${empId}/documents/experience/${documentId}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    ),

  updateEmployeeCertificateDoc: (empId, documentId, formData) =>
    api.put(
      `/api/documents/employee/${empId}/documents/certificates/${documentId}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    ),
};

// NEW: Assets API functions
export const assetsAPI = {
  // Get assets for current user
  getMyAssets: () => api.get("/api/assets/me/assets"),

  // Get assets for specific employee (admin/hr only)
  getEmployeeAssets: (empId) => api.get(`/api/assets/employee/${empId}/assets`),

  // Add asset assignment
  assignAsset: (formData) => api.post("/api/assets/assign", formData),

  // Return asset
  returnAsset: (assetId) => api.put(`/api/assets/return/${assetId}`),

  // For admin/hr managing other employees' assets
  assignEmployeeAsset: (empId, formData) =>
    api.post(`/api/assets/employee/${empId}/assign`, formData),
};

// ✅ Insurance API
export const insuranceAPI = {
  // Get insurance for current user
  getMyInsurance: () => api.get("/api/insurance/me/insurance"),

  // Get insurance for specific employee (admin/hr only)
  getEmployeeInsurance: (empId) =>
    api.get(`/api/insurance/employee/${empId}/insurance`),

  // Create insurance for current user
  createMyInsurance: (formData) =>
    api.post("/api/insurance/me/insurance", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Create insurance for specific employee (admin/hr)
  createEmployeeInsurance: (empId, formData) =>
    api.post(`/api/insurance/employee/${empId}/insurance`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Update insurance for current user
  updateMyInsurance: (insuranceId, formData) =>
    api.put(`/api/insurance/me/insurance/${insuranceId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Update insurance for specific employee (admin/hr)
  updateEmployeeInsurance: (empId, insuranceId, formData) =>
    api.put(
      `/api/insurance/employee/${empId}/insurance/${insuranceId}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    ),

  // Delete insurance for current user
  deleteMyInsurance: (insuranceId) =>
    api.delete(`/api/insurance/me/insurance/${insuranceId}`),

  // Delete insurance for specific employee (admin/hr)
  deleteEmployeeInsurance: (empId, insuranceId) =>
    api.delete(`/api/insurance/employee/${empId}/insurance/${insuranceId}`),
};

// HR Allocation API
export const hrAllocationAPI = {
  // Locations
  getAllLocations: () => api.get("/api/hr-allocation/locations"),
  createLocation: (data) => api.post("/api/hr-allocation/locations", data),
  updateLocation: (id, data) =>
    api.put(`/api/hr-allocation/locations/${id}`, data),
  deleteLocation: (id) => api.delete(`/api/hr-allocation/locations/${id}`),

  // Branches
  getAllBranches: (locationId = null) =>
    api.get("/api/hr-allocation/branches", {
      params: locationId ? { location_id: locationId } : {},
    }),
  createBranch: (data) => api.post("/api/hr-allocation/branches", data),
  updateBranch: (id, data) =>
    api.put(`/api/hr-allocation/branches/${id}`, data),
  deleteBranch: (id) => api.delete(`/api/hr-allocation/branches/${id}`),

  // HR Allocations
  getAllAllocations: () => api.get("/api/hr-allocation/allocations"),
  getHREmployees: () => api.get("/api/hr-allocation/hr-employees"),
  createAllocation: (data) => api.post("/api/hr-allocation/allocations", data),
  deleteAllocation: (id) => api.delete(`/api/hr-allocation/allocations/${id}`),
};



// ========== Time & Worker Types API ==========
export const typeManagementAPI = {
  // Time Types
  getAllTimeTypes: () => api.get("/api/type-management/time-types"),
  createTimeType: (data) => api.post("/api/type-management/time-types", data),
  updateTimeType: (id, data) =>
    api.put(`/api/type-management/time-types/${id}`, data),
  deleteTimeType: (id) => api.delete(`/api/type-management/time-types/${id}`),

  // Worker Types
  getAllWorkerTypes: () => api.get("/api/type-management/worker-types"),
  createWorkerType: (data) =>
    api.post("/api/type-management/worker-types", data),
  updateWorkerType: (id, data) =>
    api.put(`/api/type-management/worker-types/${id}`, data),
  deleteWorkerType: (id) =>
    api.delete(`/api/type-management/worker-types/${id}`),

  // ✅ NEW: Assignment APIs
  getTimeTypeAssignments: (id) =>
    api.get(`/api/type-management/time-types/${id}/assignments`),
  assignEmployeeToTimeType: (id, empId) =>
    api.post(`/api/type-management/time-types/${id}/assign`, { emp_id: empId }),
  removeEmployeeFromTimeType: (empId) =>
    api.delete(`/api/type-management/time-types/assignments/${empId}`),

  getWorkerTypeAssignments: (id) =>
    api.get(`/api/type-management/worker-types/${id}/assignments`),
  assignEmployeeToWorkerType: (id, empId) =>
    api.post(`/api/type-management/worker-types/${id}/assign`, { emp_id: empId }),
  removeEmployeeFromWorkerType: (empId) =>
    api.delete(`/api/type-management/worker-types/assignments/${empId}`),

  getActiveEmployees: () =>
    api.get("/api/type-management/employees/active"),
};


// ========== Probation & Notice Period Management API ==========
export const probationNoticePeriodAPI = {
  // Probation Policies
  getAllProbationPolicies: () => api.get("/api/probation-notice-management/probation-policies"),
  createProbationPolicy: (data) => api.post("/api/probation-notice-management/probation-policies", data),
  updateProbationPolicy: (id, data) =>
    api.put(`/api/probation-notice-management/probation-policies/${id}`, data),
  deleteProbationPolicy: (id) =>
    api.delete(`/api/probation-notice-management/probation-policies/${id}`),

  // Notice Periods
  getAllNoticePeriods: () => api.get("/api/probation-notice-management/notice-periods"),
  createNoticePeriod: (data) =>
    api.post("/api/probation-notice-management/notice-periods", data),
  updateNoticePeriod: (id, data) =>
    api.put(`/api/probation-notice-management/notice-periods/${id}`, data),
  deleteNoticePeriod: (id) =>
    api.delete(`/api/probation-notice-management/notice-periods/${id}`),

  // Assignments
  getProbationPolicyAssignments: (id) =>
    api.get(`/api/probation-notice-management/probation-policies/${id}/assignments`),
  assignEmployeeToProbationPolicy: (id, empId) =>
    api.post(`/api/probation-notice-management/probation-policies/${id}/assign`, { emp_id: empId }),
  removeEmployeeFromProbationPolicy: (empId) =>
    api.delete(`/api/probation-notice-management/probation-policies/assignments/${empId}`),

  getNoticePeriodAssignments: (id) =>
    api.get(`/api/probation-notice-management/notice-periods/${id}/assignments`),
  assignEmployeeToNoticePeriod: (id, empId) =>
    api.post(`/api/probation-notice-management/notice-periods/${id}/assign`, { emp_id: empId }),
  removeEmployeeFromNoticePeriod: (empId) =>
    api.delete(`/api/probation-notice-management/notice-periods/assignments/${empId}`),

  getActiveEmployees: () =>
    api.get("/api/probation-notice-management/employees/active"),
};

// Enhanced interceptor with better error handling
api.interceptors.response.use(
  (response) => {
    // Handle password change requirement
    if (response.data.msg_type === "password_change_required") {
      return response;
    }
    return response;
  },
  (error) => {
    // Log errors for debugging but don't spam console
    if (error.response?.status !== 401) {
      console.error("API Error:", {
        url: error.config?.url,
        status: error.response?.status,
        message: error.message,
      });
    }

    // Handle 403 (forbidden) errors
    if (error.response?.status === 403) {
      console.log("Access denied - insufficient permissions");
    }

    // Handle 401 (unauthorized) errors - but avoid infinite redirects
    if (error.response?.status === 401) {
      // Only redirect if we're not already on login page and it's not a system-status check
      if (
        window.location.pathname !== "/" &&
        !error.config?.url?.includes("system-status")
      ) {
        console.log("Unauthorized - redirecting to login");
        window.location.href = "/";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
