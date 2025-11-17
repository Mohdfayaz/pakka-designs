// ================================================
// NEW FILE
// File: src/api/leaveApi.js
// ================================================
import axios from "axios";

const BASE = "http://localhost:5550/api";
const http = axios.create({ baseURL: BASE, withCredentials: true });
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5550/api';


export const leaveAPI = {
  // Inbox action (approve/reject from inbox)
  actionInbox: async (notificationId, action, comments = '') => {
    const response = await axios.put(
      `${API_URL}/leave/inbox/${notificationId}/action`,
      { action, comments }
    );
    return response.data;
  },

  // Get pending leave requests for inbox
  getPendingLeaveForInbox: async (empId) => {
    const response = await axios.get(`${API_URL}/leave/inbox/pending`, {
      params: { emp_id: empId }
    });
    return response.data;
  },

  // Get archived leave requests
  getArchivedLeave: async (empId) => {
    const response = await axios.get(`${API_URL}/leave/inbox/archived`, {
      params: { emp_id: empId }
    });
    return response.data;
  },

  // Existing leave APIs...
  createLeaveRequest: async (data) => {
    const response = await axios.post(`${API_URL}/leave`, data);
    return response.data;
  },

  getLeaveHistory: async (empId) => {
    const response = await axios.get(`${API_URL}/leave/history/${empId}`);
    return response.data;
  },

  getLeaveBalances: async (empId) => {
    const response = await axios.get(`${API_URL}/leave/balances/${empId}`);
    return response.data;
  },
};

function normError(error) {
  const status = error?.response?.status || 0;
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Request failed";
  return { status, message, raw: error };
}

export async function getLeaveTypes(empId) {
  try {
    const url = empId ? `/leave/types/${empId}` : `/leave/types`;
    const { data } = await http.get(url);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

export async function getEmployees() {
  try {
    const { data } = await http.get(`/leave/employees`);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

export async function getHistory(empId) {
  try {
    const { data } = await http.get(`/leave/history/${empId}`);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

export async function createLeave(payload) {
  try {
    const { data } = await http.post(`/leave`, payload);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

export async function approveLeave(id) {
  try {
    const { data } = await http.get(`/leave/approve/${id}`);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

export async function rejectLeave(id) {
  try {
    const { data } = await http.get(`/leave/reject/${id}`);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

export async function getBalances(empId) {
  try {
    const { data } = await http.get(`/leave/balances/${empId}`);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

// ---- Comp Off ----
export async function creditCompOff(payload) {
  try {
    const { data } = await http.post(`/leave/comp-off/credit`, payload);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

export async function getCompOffBalance(empId, year) {
  try {
    const qs = year ? `?year=${encodeURIComponent(year)}` : "";
    const { data } = await http.get(`/leave/comp-off/balance/${empId}${qs}`);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

export async function listCompOffApprovals({ page = 1, pageSize = 10, search = "" }) {
  try {
    const params = new URLSearchParams();
    params.set("page", page);
    params.set("pageSize", pageSize);
    if (search) params.set("search", search);
    const { data } = await http.get(`/leave/comp-off/approvals?${params.toString()}`);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

export async function approveCompOff(id, body = {}) {
  try {
    const { data } = await http.post(`/leave/comp-off/approve/${id}`, body);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

export async function rejectCompOff(id, body = {}) {
  try {
    const { data } = await http.post(`/leave/comp-off/reject/${id}`, body);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}

export async function bulkCompOffApprovals(body) {
  try {
    const { data } = await http.post(`/leave/comp-off/approvals/bulk`, body);
    return { data };
  } catch (e) {
    return { error: normError(e) };
  }
}
