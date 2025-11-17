import React, { useState, useEffect } from 'react';
import { policyAllocationAPI } from '../../../api/policyAllocationApi';

const PolicyAllocation = () => {
  const [employees, setEmployees] = useState([]);
  const [filters, setFilters] = useState({
    location: '', department: '', time_type: '', timesheet_policy: '', timesheet_status: '', search: ''
  });
  const [filterOptions, setFilterOptions] = useState({});
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchEmployees();
    fetchFilterOptions();
  }, [filters]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await policyAllocationAPI.getEmployees(filters);
      setEmployees(data.employees || []);
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const data = await policyAllocationAPI.getFilterOptions();
      setFilterOptions(data);
    } catch (error) {
      console.error('Error fetching filter options:', error);
    }
  };

  const handleToggleStatus = async (empId, currentStatus) => {
    try {
      await policyAllocationAPI.toggleStatus(empId, currentStatus === 1 ? 0 : 1);
      fetchEmployees();
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleAssignPolicy = async () => {
    if (!selectedPolicy || selectedEmployees.length === 0) {
      alert('Please select policy and employees');
      return;
    }
    try {
      await policyAllocationAPI.assignPolicy(selectedEmployees, selectedPolicy);
      setShowAssignModal(false);
      setSelectedEmployees([]);
      setSelectedPolicy('');
      fetchEmployees();
      alert('Policy assigned successfully!');
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleBulkDisable = async () => {
    if (selectedEmployees.length === 0) {
      alert('Please select employees');
      return;
    }
    if (!confirm(`Disable timesheet for ${selectedEmployees.length} employee(s)?`)) return;
    try {
      await policyAllocationAPI.bulkDisable(selectedEmployees);
      setSelectedEmployees([]);
      fetchEmployees();
      alert('Timesheets disabled successfully!');
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Policy Allocation</h1>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-4 grid grid-cols-6 gap-3">
          <select value={filters.location} onChange={(e) => setFilters({...filters, location: e.target.value})} className="px-3 py-2 border rounded">
            <option value="">Location</option>
            {filterOptions.locations?.map(l => <option key={l.Location}>{l.Location}</option>)}
          </select>
          <select value={filters.department} onChange={(e) => setFilters({...filters, department: e.target.value})} className="px-3 py-2 border rounded">
            <option value="">Department</option>
            {filterOptions.departments?.map(d => <option key={d.Department}>{d.Department}</option>)}
          </select>
          <select value={filters.time_type} onChange={(e) => setFilters({...filters, time_type: e.target.value})} className="px-3 py-2 border rounded">
            <option value="">Time Type</option>
            {filterOptions.time_types?.map(t => <option key={t.Time_type}>{t.Time_type}</option>)}
          </select>
          <select value={filters.timesheet_policy} onChange={(e) => setFilters({...filters, timesheet_policy: e.target.value})} className="px-3 py-2 border rounded">
            <option value="">Timesheet Policy</option>
            {filterOptions.policies?.map(p => <option key={p.policy_name}>{p.policy_name}</option>)}
          </select>
          <select value={filters.timesheet_status} onChange={(e) => setFilters({...filters, timesheet_status: e.target.value})} className="px-3 py-2 border rounded">
            <option value="">Timesheet Status</option>
            <option value="enabled">Enabled</option>
            <option value="disabled">Disabled</option>
          </select>
          <input type="text" placeholder="Search" value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="px-3 py-2 border rounded" />
        </div>

        {/* Actions */}
        <div className="bg-white rounded-lg shadow p-4 mb-4 flex gap-3">
          <button onClick={() => setShowAssignModal(true)} disabled={selectedEmployees.length === 0} className="px-4 py-2 bg-purple-600 text-white rounded disabled:opacity-50">
            Assign/Change Policy
          </button>
          <button onClick={handleBulkDisable} disabled={selectedEmployees.length === 0} className="px-4 py-2 border rounded disabled:opacity-50">
            Disable Timesheet
          </button>
          <div className="ml-auto text-sm text-gray-600">Total: {employees.length}</div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3"><input type="checkbox" onChange={(e) => setSelectedEmployees(e.target.checked ? employees.map(emp => emp.Emp_id) : [])} /></th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee Number</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Timesheet Policy</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Effective From</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Timesheet Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {employees.map(emp => (
                <tr key={emp.Emp_id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <input type="checkbox" checked={selectedEmployees.includes(emp.Emp_id)} onChange={(e) => {
                      if (e.target.checked) setSelectedEmployees([...selectedEmployees, emp.Emp_id]);
                      else setSelectedEmployees(selectedEmployees.filter(id => id !== emp.Emp_id));
                    }} />
                  </td>
                  <td className="px-4 py-3">{emp.Emp_id}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{emp.employee_name}</div>
                    <div className="text-sm text-gray-500">{emp.Job_title}</div>
                  </td>
                  <td className="px-4 py-3">{emp.Location}</td>
                  <td className="px-4 py-3">{emp.Department}</td>
                  <td className="px-4 py-3">{emp.Time_type}</td>
                  <td className="px-4 py-3">{emp.timesheet_policy || '-'}</td>
                  <td className="px-4 py-3">{emp.effective_from ? new Date(emp.effective_from).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${emp.isTimesheet_required ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {emp.isTimesheet_required ? 'Enabled' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleToggleStatus(emp.Emp_id, emp.isTimesheet_required)} className="text-blue-600 hover:text-blue-800 text-xl">
                      {emp.isTimesheet_required ? '−' : '+'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Assign Policy Modal */}
        {showAssignModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h2 className="text-xl font-bold mb-4">Assign/Change Policy</h2>
              <select value={selectedPolicy} onChange={(e) => setSelectedPolicy(e.target.value)} className="w-full px-3 py-2 border rounded mb-4">
                <option value="">Select Policy</option>
                {filterOptions.policies?.map(p => <option key={p.id} value={p.id}>{p.policy_name}</option>)}
              </select>
              <div className="flex justify-end space-x-3">
                <button onClick={() => setShowAssignModal(false)} className="px-4 py-2 border rounded">Cancel</button>
                <button onClick={handleAssignPolicy} className="px-4 py-2 bg-blue-600 text-white rounded">Assign</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PolicyAllocation;