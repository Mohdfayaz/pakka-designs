const API_BASE_URL = 'http://localhost:5550';

const apiRequest = async (endpoint, options = {}) => {
  const config = {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options
  };

  const token = localStorage.getItem('token') || localStorage.getItem('authToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const policyAllocationAPI = {
  getEmployees: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/api/policy-allocation/employees?${query}`);
  },
  getFilterOptions: () => apiRequest('/api/policy-allocation/filter-options'),
  toggleStatus: (empId, status) => 
    apiRequest('/api/policy-allocation/toggle-status', {
      method: 'PUT',
      body: JSON.stringify({ emp_id: empId, isTimesheet_required: status })
    }),
  assignPolicy: (empIds, policyId) =>
    apiRequest('/api/policy-allocation/assign-policy', {
      method: 'POST',
      body: JSON.stringify({ emp_ids: empIds, policy_id: policyId })
    }),
  bulkDisable: (empIds) =>
    apiRequest('/api/policy-allocation/bulk-disable', {
      method: 'PUT',
      body: JSON.stringify({ emp_ids: empIds })
    })
};