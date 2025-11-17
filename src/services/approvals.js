import api from "./api";

const ApprovalsAPI = {
  listTimesheets(params) {
    return api.get("/approvals/timesheets", { params }).then((r) => r.data);
  },
  getGroupDetails(groupType, groupId, params) {
    return api
      .get(`/approvals/timesheets/${groupType}/${encodeURIComponent(groupId)}/details`, { params })
      .then((r) => r.data);
  },
  approveGroup(groupType, groupId) {
    return api.post(`/approvals/timesheets/${groupType}/${encodeURIComponent(groupId)}/approve`).then((r) => r.data);
  },
  rejectGroup(groupType, groupId) {
    return api.post(`/approvals/timesheets/${groupType}/${encodeURIComponent(groupId)}/reject`).then((r) => r.data);
  },
};

export default ApprovalsAPI;
