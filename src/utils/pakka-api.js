// // src/utils/pakka-api.js
// import axios from 'axios';

// const API_BASE_URL = 'http://localhost:5550/api';

// export const pakkaAPI = {
//   // Projects
//   getProjects: () => axios.get(`${API_BASE_URL}/projects`),
//   createProject: (data) => axios.post(`${API_BASE_URL}/projects`, data),
//   updateProject: (id, data) => axios.put(`${API_BASE_URL}/projects/${id}`, data),
//   deleteProject: (id) => axios.delete(`${API_BASE_URL}/projects/${id}`),

//   // Clients
//   getClients: () => axios.get(`${API_BASE_URL}/clients`),
//   createClient: (data) => axios.post(`${API_BASE_URL}/clients`, data),
//   updateClient: (id, data) => axios.put(`${API_BASE_URL}/clients/${id}`, data),
//   deleteClient: (id) => axios.delete(`${API_BASE_URL}/clients/${id}`),

//   // Team
//   getTeamMembers: () => axios.get(`${API_BASE_URL}/team`),
//   createTeamMember: (data) => axios.post(`${API_BASE_URL}/team`, data),

//   // Additional endpoints from PAKKA
//   getResources: () => axios.get(`${API_BASE_URL}/resources`),
//   createResource: (data) => axios.post(`${API_BASE_URL}/resources`, data),
//   getUsersByRole: (role) => axios.get(`${API_BASE_URL}/users/client-managers`)
// };

// src/utils/pakka-api.js
import axios from "axios";
const API_BASE_URL = "http://localhost:5550/api";
export const pakkaAPI = {
  // Projects
  getProjects: () => axios.get(`${API_BASE_URL}/projects`),
  createProject: (data) => axios.post(`${API_BASE_URL}/projects`, data),
  updateProject: (id, data) =>
    axios.put(`${API_BASE_URL}/projects/${id}`, data),
  deleteProject: (id) => axios.delete(`${API_BASE_URL}/projects/${id}`),

  // Clients
  getClients: () => axios.get(`${API_BASE_URL}/clients`),
  createClient: (data) => axios.post(`${API_BASE_URL}/clients`, data),
  updateClient: (id, data) => axios.put(`${API_BASE_URL}/clients/${id}`, data),
  deleteClient: (id) => axios.delete(`${API_BASE_URL}/clients/${id}`),

  // Team
  getTeamMembers: () => axios.get(`${API_BASE_URL}/team`),
  createTeamMember: (data) => axios.post(`${API_BASE_URL}/team`, data),

  // Additional endpoints from PAKKA
  getResources: () => axios.get(`${API_BASE_URL}/resources`),
  getEmployees: () => axios.get(`${API_BASE_URL}/resources/employees`),
  createResource: (data) => axios.post(`${API_BASE_URL}/resources`, data),
  getUsersByRole: (role) => axios.get(`${API_BASE_URL}/users/client-managers`),

  // 🔹 Departments (NEW)
  // getDepartmentCounts: () =>
  //   axios.get(`${API_BASE_URL}/departments/counts`).then(res => res.data),

  // getEmployeesByDepartment: (deptName) =>
  //   axios.get(`${API_BASE_URL}/departments/employees/department/${deptName}`).then(res => res.data),

  // --- DEPARTMENT FUNCTIONS ---

  // Fetches all departments in a nested structure
  getAllDepartments: () =>
    axios.get(`${API_BASE_URL}/departments`).then((res) => res.data),

  // **NEW** Fetches only top-level departments for dropdowns
  getParentDepartments: () =>
    axios.get(`${API_BASE_URL}/departments/parents`).then((res) => res.data),

  // ✅ NEW: Fetches sub-departments by parent ID
  getSubDepartmentsByParent: (parentId) =>
    axios
      .get(`${API_BASE_URL}/departments/sub-departments/${parentId}`)
      .then((res) => res.data),

  // Fetches employees for a specific department
  getEmployeesByDepartment: (deptName) =>
    axios
      .get(`${API_BASE_URL}/departments/employees/department/${deptName}`)
      .then((res) => res.data),

  // Creates a new department or sub-department
  createDepartment: (departmentData) =>
    axios
      .post(`${API_BASE_URL}/departments`, departmentData)
      .then((res) => res.data),

  // Updates a department
  updateDepartment: (id, departmentData) =>
    axios
      .put(`${API_BASE_URL}/departments/${id}`, departmentData)
      .then((res) => res.data),

  // Deletes a department
  deleteDepartment: (id) =>
    axios.delete(`${API_BASE_URL}/departments/${id}`).then((res) => res.data),
};
