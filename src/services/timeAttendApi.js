// File: src/services/timeAttendApi.js
import axios from "axios";

const BASE =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, "") || "http://localhost:5550";

export const timeAttendApi = {
  // ===== existing leave approvals =====
  async getPendingLeaveApprovals(params = {}) {
    const { data } = await axios.get(
      `${BASE}/api/time-attend/leave/approvals`,
      { params }
    );
    return data;
  },

  async bulkAction({ action, ids, reason }) {
    const { data } = await axios.post(
      `${BASE}/api/time-attend/leave/approvals/bulk`,
      { action, ids, reason }
    );
    return data;
  },

  async approveOne(id) {
    const { data } = await axios.post(
      `${BASE}/api/time-attend/leave/approve/${id}`
    );
    return data;
  },

  async rejectOne(id, reason) {
    const { data } = await axios.post(
      `${BASE}/api/time-attend/leave/reject/${id}`,
      { reason }
    );
    return data;
  },

  async addComment(id, comment) {
    const { data } = await axios.post(
      `${BASE}/api/time-attend/leave/${id}/comment`,
      { comment }
    );
    return data;
  },

  async changeLeaveType(id, leaveType) {
    const { data } = await axios.post(
      `${BASE}/api/time-attend/leave/${id}/change-type`,
      { leaveType }
    );
    return data;
  },

  async changeLeaveDates(id, fromDate, toDate) {
    const { data } = await axios.post(
      `${BASE}/api/time-attend/leave/${id}/change-dates`,
      { fromDate, toDate }
    );
    return data;
  },

  // ===== NEW: Comp Offs =====
  async getCompOffForManager(managerId) {
    const { data } = await axios.get(
      `${BASE}/api/leave/comp-off/requests/manager/${encodeURIComponent(
        managerId
      )}`
    );
    return data;
  },

  async getCompOffForHR() {
    const { data } = await axios.get(`${BASE}/api/leave/comp-off/requests/hr`);
    return data;
  },

  async approveCompOffAsManager(id) {
    // backend uses GET
    const { data } = await axios.get(
      `${BASE}/api/leave/comp-off/approve/manager/${id}`
    );
    return data;
  },

  async rejectCompOffAsManager(id, remarks) {
    const qs = remarks ? `?remarks=${encodeURIComponent(remarks)}` : "";
    const { data } = await axios.get(
      `${BASE}/api/leave/comp-off/reject/manager/${id}${qs}`
    );
    return data;
  },

  async approveCompOffAsHR(id, actorEmpId) {
    const { data } = await axios.get(
      `${BASE}/api/leave/comp-off/approve/hr/${id}`,
      { headers: { "x-emp-id": actorEmpId || "" } }
    );
    return data;
  },

  async rejectCompOffAsHR(id, actorEmpId, remarks) {
    const qs = remarks ? `?remarks=${encodeURIComponent(remarks)}` : "";
    const { data } = await axios.get(
      `${BASE}/api/leave/comp-off/reject/hr/${id}${qs}`,
      { headers: { "x-emp-id": actorEmpId || "" } }
    );
    return data;
  },
};
