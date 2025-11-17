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
  async deletePlan(id) {
    // why: server-source-of-truth; we never "soft delete" locally
    return jsonFetch(`${API_BASE}/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
};
