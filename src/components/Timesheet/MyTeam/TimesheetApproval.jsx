import React, { useState, useEffect } from 'react';
import { timesheetAPI } from '../../../api/timesheetApi';
import Sidebar from '../../Siderbar';
import Header from '../../Header';

const TimesheetApprovals = () => {
  const [activeView, setActiveView] = useState('employee'); // 'employee' or 'project'
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState({});
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, [activeView]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeView === 'employee') {
        const { employees } = await timesheetAPI.getTeamPendingByEmployee();
        setEmployees(employees);
      } else {
        const { projects } = await timesheetAPI.getTeamPendingByProject();
        setProjects(projects);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (parentId) => {
    const items = activeView === 'employee' 
      ? employees.find(e => e.emp_id === parentId)?.pending_weeks || []
      : projects.find(p => p.project_id === parentId)?.pending_resources || [];
    
    const allIds = items.map(item => item.timesheet_id);
    setSelectedItems(prev => ({
      ...prev,
      [parentId]: prev[parentId]?.length === allIds.length ? [] : allIds
    }));
  };

  const handleSelectItem = (parentId, timesheetId) => {
    setSelectedItems(prev => {
      const current = prev[parentId] || [];
      const newSelection = current.includes(timesheetId)
        ? current.filter(id => id !== timesheetId)
        : [...current, timesheetId];
      return { ...prev, [parentId]: newSelection };
    });
  };

  const handleBulkAction = async (parentId, action) => {
    const ids = selectedItems[parentId] || [];
    if (ids.length === 0) {
      alert('Please select at least one timesheet');
      return;
    }

    if (!confirm(`Are you sure you want to ${action} ${ids.length} timesheet(s)?`)) {
      return;
    }

    try {
      await timesheetAPI.bulkApproveReject(ids, action);
      alert(`Successfully ${action}ed ${ids.length} timesheet(s)`);
      setSelectedItems(prev => ({ ...prev, [parentId]: [] }));
      fetchData();
    } catch (error) {
      console.error(`Error ${action}ing timesheets:`, error);
      alert(`Failed to ${action} timesheets: ${error.message}`);
    }
  };

  const filteredData = activeView === 'employee'
    ? employees.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase()))
    : projects.filter(p => p.project_name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">Timesheet Approvals</h1>

            {/* View Toggle */}
            <div className="bg-white rounded-lg shadow mb-6">
              <div className="border-b flex">
                <button
                  onClick={() => setActiveView('employee')}
                  className={`px-6 py-3 font-medium ${activeView === 'employee' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
                >
                  Employee View
                </button>
                <button
                  onClick={() => setActiveView('project')}
                  className={`px-6 py-3 font-medium ${activeView === 'project' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
                >
                  Project View
                </button>
              </div>
            </div>

            {/* Search */}
            <input
              type="text"
              placeholder={`Search ${activeView === 'employee' ? 'employees' : 'projects'}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg mb-4"
            />

            {/* Content */}
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : filteredData.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                No pending approvals found
              </div>
            ) : (
              <div className="space-y-4">
                {filteredData.map(item => {
                  const parentId = activeView === 'employee' ? item.emp_id : item.project_id;
                  const items = activeView === 'employee' ? item.pending_weeks : item.pending_resources;
                  const selected = selectedItems[parentId] || [];
                  const allSelected = items.length > 0 && selected.length === items.length;

                  return (
                    <div key={parentId} className="bg-white rounded-lg shadow">
                      <div className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center">
                        <div>
                          <h3 className="font-semibold text-lg">
                            {activeView === 'employee' ? item.name : item.project_name}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {items.length} pending timesheet(s)
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={allSelected}
                              onChange={() => handleSelectAll(parentId)}
                              className="rounded"
                            />
                            <span className="text-sm">Select All</span>
                          </label>
                          <button
                            onClick={() => handleBulkAction(parentId, 'approve')}
                            disabled={selected.length === 0}
                            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                          >
                            Approve ({selected.length})
                          </button>
                          <button
                            onClick={() => handleBulkAction(parentId, 'reject')}
                            disabled={selected.length === 0}
                            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
                          >
                            Reject ({selected.length})
                          </button>
                        </div>
                      </div>
                      <div className="p-4">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left">Select</th>
                              {activeView === 'employee' ? (
                                <>
                                  <th className="px-4 py-2 text-left">Week Period</th>
                                  <th className="px-4 py-2 text-left">Project</th>
                                </>
                              ) : (
                                <>
                                  <th className="px-4 py-2 text-left">Employee</th>
                                  <th className="px-4 py-2 text-left">Week Period</th>
                                  <th className="px-4 py-2 text-right">Billable</th>
                                  <th className="px-4 py-2 text-right">Non-Billable</th>
                                  <th className="px-4 py-2 text-right">Total</th>
                                </>
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {items.map(subItem => (
                              <tr key={subItem.timesheet_id} className="border-t hover:bg-gray-50">
                                <td className="px-4 py-2">
                                  <input
                                    type="checkbox"
                                    checked={selected.includes(subItem.timesheet_id)}
                                    onChange={() => handleSelectItem(parentId, subItem.timesheet_id)}
                                    className="rounded"
                                  />
                                </td>
                                {activeView === 'employee' ? (
                                  <>
                                    <td className="px-4 py-2">{subItem.week_start_date} to {subItem.week_end_date}</td>
                                    <td className="px-4 py-2">{subItem.project_name}</td>
                                  </>
                                ) : (
                                  <>
                                    <td className="px-4 py-2">{subItem.name}</td>
                                    <td className="px-4 py-2">{subItem.week_start_date} to {subItem.week_end_date}</td>
                                    <td className="px-4 py-2 text-right">{subItem.billable_hrs}</td>
                                    <td className="px-4 py-2 text-right">{subItem.non_billable_hrs}</td>
                                    <td className="px-4 py-2 text-right font-semibold">{subItem.total_hrs}</td>
                                  </>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimesheetApprovals;