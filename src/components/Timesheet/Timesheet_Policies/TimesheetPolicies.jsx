import React, { useState, useEffect } from "react";
import { policiesAPI } from "../../../api/timesheetPolicies";

const TimesheetPolicies = () => {
  /* state declarations */
  const [policies, setPolicies] = useState([]);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [activeTab, setActiveTab] = useState("Settings");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [periods, setPeriods] = useState([]);

  const [formData, setFormData] = useState({
    policy_name: "",
    timesheet_period: "Weekly",
    start_day: "Monday",
    period_start_date: "",
  });
  const [showEditModal, setShowEditModal] = useState(false); // ADD THIS LINE
  const [editFormData, setEditFormData] = useState({
    // ADD THIS
    policy_name: "",
    timesheet_period: "Weekly",
    start_day: "Monday",
  });

  const [settings, setSettings] = useState({
    per_day_enabled: false,
    min_hours_per_day: 1,
    max_hours_per_day: 24,
    deduct_leave_daily: false,
    per_period_enabled: false,
    min_hours_per_period: 8,
    max_hours_per_period: 80,
    deduct_leave_period: false,

    // NEW: Submission Settings
    allow_daily_submission: false,
    allow_attachments: false,
    require_past_due_submission: false,
    limit_older_timesheets: false,
  });

  const [assignedEmployees, setAssignedEmployees] = useState([]);
  const [availableEmployees, setAvailableEmployees] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [employeeSearch, setEmployeeSearch] = useState("");

  const [activities, setActivities] = useState([]);
  useEffect(() => {
    fetchPolicies();
  }, []);

  // useEffect(() => {
  //   if (selectedPolicy) {
  //     fetchPolicyDetails(selectedPolicy.id);
  //     if (activeTab === "Timesheet Periods") {
  //       fetchPeriods(selectedPolicy.id);
  //     } else if (activeTab === "Employees assigned") {
  //       // ADD THIS
  //       fetchAssignedEmployees(selectedPolicy.id);
  //     }
  //   }
  // }, [selectedPolicy, activeTab, employeeSearch]); // ADD employeeSearch

  useEffect(() => {
    if (selectedPolicy) {
      fetchPolicyDetails(selectedPolicy.id);
      if (activeTab === "Timesheet Periods") {
        fetchPeriods(selectedPolicy.id);
      } else if (activeTab === "Employees assigned") {
        fetchAssignedEmployees(selectedPolicy.id);
      } else if (activeTab === "Activity") {
        // ← ADD THIS
        fetchPolicyActivity(selectedPolicy.id);
      }
    }
  }, [selectedPolicy, activeTab, employeeSearch]);

  const fetchPolicies = async () => {
    try {
      setLoading(true);
      const data = await policiesAPI.getAllPolicies();
      setPolicies(data.policies || []);
      if (data.policies?.length > 0 && !selectedPolicy) {
        setSelectedPolicy(data.policies[0]);
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchPolicyDetails = async (id) => {
    try {
      const data = await policiesAPI.getPolicyById(id);
      if (data.policy) {
        setSettings({
          per_day_enabled: data.policy.per_day_enabled || false,
          min_hours_per_day: data.policy.min_hours_per_day || 1,
          max_hours_per_day: data.policy.max_hours_per_day || 24,
          deduct_leave_daily: data.policy.deduct_leave_daily || false,
          per_period_enabled: data.policy.per_period_enabled || false,
          min_hours_per_period: data.policy.min_hours_per_period || 8,
          max_hours_per_period: data.policy.max_hours_per_period || 80,
          deduct_leave_period: data.policy.deduct_leave_period || false,

          // NEW: Submission Settings
          allow_daily_submission: data.policy.allow_daily_submission || false,
          allow_attachments: data.policy.allow_attachments || false,
          require_past_due_submission:
            data.policy.require_past_due_submission || false,
          limit_older_timesheets: data.policy.limit_older_timesheets || false,
        });
      }
    } catch (error) {
      console.error("Error fetching policy details:", error);
    }
  };

  const fetchPeriods = async (id) => {
    try {
      const data = await policiesAPI.getPolicyPeriods(id);
      setPeriods(data.periods || []);
    } catch (error) {
      console.error("Error fetching periods:", error);
    }
  };

  const handleCreatePolicy = async () => {
    if (!formData.policy_name || !formData.period_start_date) {
      alert("Please fill required fields");
      return;
    }
    try {
      setLoading(true);
      await policiesAPI.createPolicy(formData);
      setShowCreateModal(false);
      setFormData({
        policy_name: "",
        timesheet_period: "Weekly",
        start_day: "Monday",
        period_start_date: "",
      });
      fetchPolicies();
      alert("Policy created successfully!");
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleEditPolicy = () => {
    if (selectedPolicy) {
      setEditFormData({
        policy_name: selectedPolicy.policy_name,
        timesheet_period: selectedPolicy.timesheet_period,
        start_day: selectedPolicy.start_day,
      });
      setShowEditModal(true);
    }
  };

  const handleUpdatePolicy = async () => {
    if (!editFormData.policy_name) {
      alert("Policy name is required");
      return;
    }
    try {
      setLoading(true);
      await policiesAPI.updatePolicy(selectedPolicy.id, editFormData);
      setShowEditModal(false);
      fetchPolicies();
      alert("Policy updated successfully!");
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignedEmployees = async (id) => {
    try {
      const data = await policiesAPI.getPolicyEmployees(id, employeeSearch);
      setAssignedEmployees(data.employees || []);
    } catch (error) {
      console.error("Error fetching assigned employees:", error);
    }
  };

  const fetchPolicyActivity = async (id) => {
    try {
      const data = await policiesAPI.getPolicyActivity(id);
      setActivities(data.activities || []);
    } catch (error) {
      console.error("Error fetching policy activity:", error);
    }
  };

  const fetchAvailableEmployees = async (id) => {
    try {
      const data = await policiesAPI.getAvailableEmployees(id);
      setAvailableEmployees(data.employees || []);
    } catch (error) {
      console.error("Error fetching available employees:", error);
    }
  };

  const handleAssignEmployees = async () => {
    if (selectedEmployees.length === 0) {
      alert("Please select at least one employee");
      return;
    }
    try {
      setLoading(true);
      // Backend will get emp_id from authenticated user via JWT token
      await policiesAPI.assignEmployees(selectedPolicy.id, selectedEmployees);
      setShowAssignModal(false);
      setSelectedEmployees([]);
      fetchAssignedEmployees(selectedPolicy.id);
      alert("Employees assigned successfully!");
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveEmployee = async (assignmentId) => {
    if (!confirm("Remove this employee from the policy?")) return;
    try {
      await policiesAPI.removeEmployee(selectedPolicy.id, assignmentId);
      fetchAssignedEmployees(selectedPolicy.id);
      alert("Employee removed successfully!");
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleOpenAssignModal = async () => {
    setShowAssignModal(true);
    fetchAvailableEmployees(selectedPolicy.id);
  };

  const handleSaveSettings = async () => {
    if (!selectedPolicy) return;
    try {
      setLoading(true);
      await policiesAPI.updatePolicySettings(selectedPolicy.id, settings);
      alert("Settings saved successfully!");
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePolicy = async (id) => {
    if (!confirm("Are you sure you want to delete this policy?")) return;
    try {
      await policiesAPI.deletePolicy(id);
      if (selectedPolicy?.id === id) {
        setSelectedPolicy(null);
      }
      fetchPolicies();
      alert("Policy deleted successfully!");
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Timesheet Policies
            </h1>
            <p className="text-gray-600 mt-1">
              Manage timesheet policies for employees
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            + Add Timesheet Policy
          </button>
        </div>

        <div className="grid grid-cols-4 gap-6">
          <div className="col-span-1 bg-white rounded-lg shadow p-4">
            <h3 className="font-semibold mb-3">Timesheet Policies</h3>
            <input
              type="text"
              placeholder="Search"
              className="w-full px-3 py-2 border rounded mb-3 text-sm"
            />
            {loading && policies.length === 0 ? (
              <div className="text-center py-4 text-gray-500">Loading...</div>
            ) : policies.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                No policies yet
              </div>
            ) : (
              <div className="space-y-2">
                {policies.map((policy) => (
                  <div
                    key={policy.id}
                    onClick={() => setSelectedPolicy(policy)}
                    className={`p-3 rounded cursor-pointer transition ${
                      selectedPolicy?.id === policy.id
                        ? "bg-blue-50 border border-blue-500"
                        : "hover:bg-gray-50 border border-transparent"
                    }`}
                  >
                    <div className="font-medium text-sm">
                      {policy.policy_name}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {policy.employee_count || 0} Employees
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="col-span-3">
            {selectedPolicy ? (
              <div className="bg-white rounded-lg shadow">
                <div className="border-b p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-2xl font-bold">
                        {selectedPolicy.policy_name}
                      </h2>
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        <div>Frequency: {selectedPolicy.timesheet_period}</div>
                        <div>Start Day: {selectedPolicy.start_day}</div>
                        <div>
                          Start Date:{" "}
                          {new Date(
                            selectedPolicy.period_start_date
                          ).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={handleEditPolicy}
                        className="text-blue-600 hover:text-blue-800 px-3 py-1 text-sm border border-blue-600 rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeletePolicy(selectedPolicy.id)}
                        className="text-red-600 hover:text-red-800 px-3 py-1 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>

                <div className="border-b">
                  <div className="flex space-x-8 px-6">
                    {[
                      "Settings",
                      "Timesheet Periods",
                      "Employees assigned",
                      "Activity",
                    ].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`py-4 border-b-2 transition ${
                          activeTab === tab
                            ? "border-blue-600 text-blue-600 font-medium"
                            : "border-transparent text-gray-600 hover:text-gray-900"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6">
                  {activeTab === "Settings" && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="font-semibold text-lg mb-4">
                          Hour Settings
                        </h3>

                        <div className="border rounded-lg p-4 mb-4">
                          <label className="flex items-center space-x-2 mb-3">
                            <input
                              type="checkbox"
                              checked={settings.per_day_enabled}
                              onChange={(e) =>
                                setSettings({
                                  ...settings,
                                  per_day_enabled: e.target.checked,
                                })
                              }
                              className="w-4 h-4"
                            />
                            <span className="font-medium">
                              Per day timesheet restrictions
                            </span>
                          </label>

                          {settings.per_day_enabled && (
                            <div className="ml-6 space-y-3">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-sm text-gray-700 mb-1">
                                    Minimum hours per day
                                  </label>
                                  <input
                                    type="number"
                                    value={settings.min_hours_per_day}
                                    onChange={(e) =>
                                      setSettings({
                                        ...settings,
                                        min_hours_per_day: parseFloat(
                                          e.target.value
                                        ),
                                      })
                                    }
                                    className="w-full px-3 py-2 border rounded"
                                    min="0"
                                    step="0.5"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm text-gray-700 mb-1">
                                    Maximum hours per day
                                  </label>
                                  <input
                                    type="number"
                                    value={settings.max_hours_per_day}
                                    onChange={(e) =>
                                      setSettings({
                                        ...settings,
                                        max_hours_per_day: parseFloat(
                                          e.target.value
                                        ),
                                      })
                                    }
                                    className="w-full px-3 py-2 border rounded"
                                    min="0"
                                    step="0.5"
                                  />
                                </div>
                              </div>

                              <label className="flex items-center space-x-2">
                                <input
                                  type="checkbox"
                                  checked={settings.deduct_leave_daily}
                                  onChange={(e) =>
                                    setSettings({
                                      ...settings,
                                      deduct_leave_daily: e.target.checked,
                                    })
                                  }
                                  className="w-4 h-4"
                                />
                                <span className="text-sm text-gray-700">
                                  Deduct leave hours from maximum allowable
                                  hours per day
                                </span>
                              </label>
                            </div>
                          )}
                        </div>

                        <div className="border rounded-lg p-4">
                          <label className="flex items-center space-x-2 mb-3">
                            <input
                              type="checkbox"
                              checked={settings.per_period_enabled}
                              onChange={(e) =>
                                setSettings({
                                  ...settings,
                                  per_period_enabled: e.target.checked,
                                })
                              }
                              className="w-4 h-4"
                            />
                            <span className="font-medium">
                              Timesheet period restrictions
                            </span>
                          </label>

                          {settings.per_period_enabled && (
                            <div className="ml-6 space-y-3">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-sm text-gray-700 mb-1">
                                    Minimum hours per week
                                  </label>
                                  <input
                                    type="number"
                                    value={settings.min_hours_per_period}
                                    onChange={(e) =>
                                      setSettings({
                                        ...settings,
                                        min_hours_per_period: parseFloat(
                                          e.target.value
                                        ),
                                      })
                                    }
                                    className="w-full px-3 py-2 border rounded"
                                    min="0"
                                    step="0.5"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm text-gray-700 mb-1">
                                    Maximum hours per week
                                  </label>
                                  <input
                                    type="number"
                                    value={settings.max_hours_per_period}
                                    onChange={(e) =>
                                      setSettings({
                                        ...settings,
                                        max_hours_per_period: parseFloat(
                                          e.target.value
                                        ),
                                      })
                                    }
                                    className="w-full px-3 py-2 border rounded"
                                    min="0"
                                    step="0.5"
                                  />
                                </div>
                              </div>

                              <label className="flex items-center space-x-2">
                                <input
                                  type="checkbox"
                                  checked={settings.deduct_leave_period}
                                  onChange={(e) =>
                                    setSettings({
                                      ...settings,
                                      deduct_leave_period: e.target.checked,
                                    })
                                  }
                                  className="w-4 h-4"
                                />
                                <span className="text-sm text-gray-700">
                                  Deduct leave hours from maximum allowable
                                  hours per week
                                </span>
                              </label>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* <div>
                        <h3 className="font-semibold text-lg mb-2">
                          Submission Settings
                        </h3>
                        <div className="text-gray-500 text-sm">
                          Coming soon...
                        </div>
                      </div> */}

                      <div>
                        <h3 className="font-semibold text-lg mb-4">
                          Submission Settings
                        </h3>

                        <div className="space-y-3">
                          {/* Setting 1 */}
                          <div className="border rounded-lg p-4">
                            <label className="flex items-center space-x-3">
                              <div className="relative inline-block w-11 h-6">
                                <input
                                  type="checkbox"
                                  checked={settings.allow_daily_submission}
                                  onChange={(e) =>
                                    setSettings({
                                      ...settings,
                                      allow_daily_submission: e.target.checked,
                                    })
                                  }
                                  className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-blue-600 peer-focus:ring-2 peer-focus:ring-blue-300 transition-colors"></div>
                                <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-5"></div>
                              </div>
                              <div>
                                <span className="font-medium text-gray-900">
                                  Allow daily time entries submission
                                </span>
                                <p className="text-sm text-gray-500">
                                  Employees can submit timesheet entries daily
                                  instead of at period end
                                </p>
                              </div>
                            </label>
                          </div>

                          {/* Setting 2 */}
                          <div className="border rounded-lg p-4">
                            <label className="flex items-center space-x-3">
                              <div className="relative inline-block w-11 h-6">
                                <input
                                  type="checkbox"
                                  checked={settings.allow_attachments}
                                  onChange={(e) =>
                                    setSettings({
                                      ...settings,
                                      allow_attachments: e.target.checked,
                                    })
                                  }
                                  className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-blue-600 peer-focus:ring-2 peer-focus:ring-blue-300 transition-colors"></div>
                                <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-5"></div>
                              </div>
                              <div>
                                <span className="font-medium text-gray-900">
                                  Allow attachment while submitting a timesheet
                                </span>
                                <p className="text-sm text-gray-500">
                                  Employees can attach files/documents when
                                  submitting timesheets
                                </p>
                              </div>
                            </label>
                          </div>

                          {/* Setting 3 */}
                          <div className="border rounded-lg p-4">
                            <label className="flex items-center space-x-3">
                              <div className="relative inline-block w-11 h-6">
                                <input
                                  type="checkbox"
                                  checked={settings.require_past_due_submission}
                                  onChange={(e) =>
                                    setSettings({
                                      ...settings,
                                      require_past_due_submission:
                                        e.target.checked,
                                    })
                                  }
                                  className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-blue-600 peer-focus:ring-2 peer-focus:ring-blue-300 transition-colors"></div>
                                <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-5"></div>
                              </div>
                              <div>
                                <span className="font-medium text-gray-900">
                                  Do not allow current timesheet submission
                                  until all past due timesheets are submitted
                                </span>
                                <p className="text-sm text-gray-500">
                                  Blocks submission if there are incomplete
                                  previous timesheets
                                </p>
                              </div>
                            </label>
                          </div>

                          {/* Setting 4 */}
                          <div className="border rounded-lg p-4">
                            <label className="flex items-center space-x-3">
                              <div className="relative inline-block w-11 h-6">
                                <input
                                  type="checkbox"
                                  checked={settings.limit_older_timesheets}
                                  onChange={(e) =>
                                    setSettings({
                                      ...settings,
                                      limit_older_timesheets: e.target.checked,
                                    })
                                  }
                                  className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-blue-600 peer-focus:ring-2 peer-focus:ring-blue-300 transition-colors"></div>
                                <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-5"></div>
                              </div>
                              <div>
                                <span className="font-medium text-gray-900">
                                  Limit submission of older timesheets
                                </span>
                                <p className="text-sm text-gray-500">
                                  Restricts employees from submitting timesheets
                                  older than a certain period
                                </p>
                              </div>
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end space-x-3 pt-4 border-t">
                        <button
                          onClick={() => fetchPolicyDetails(selectedPolicy.id)}
                          className="px-4 py-2 border rounded hover:bg-gray-50"
                        >
                          Discard Changes
                        </button>
                        <button
                          onClick={handleSaveSettings}
                          disabled={loading}
                          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                        >
                          {loading ? "Saving..." : "Save"}
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTab === "Timesheet Periods" && (
                    <div>
                      <div className="mb-4 flex justify-between items-center">
                        <h3 className="font-semibold text-lg">
                          Timesheet Periods
                        </h3>
                        <select className="px-3 py-2 border rounded">
                          <option>2025</option>
                        </select>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="min-w-full border">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Period Name
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Timesheet Period
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                Timesheets Linked
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y">
                            {periods.map((period) => (
                              <tr key={period.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                  {period.period_name}
                                </td>
                                <td className="px-6 py-4">
                                  {new Date(
                                    period.start_date
                                  ).toLocaleDateString()}{" "}
                                  -{" "}
                                  {new Date(
                                    period.end_date
                                  ).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4">
                                  {period.timesheets_linked}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* {activeTab === "Employees assigned" && (
                    <div className="text-gray-500">
                      No employees assigned yet
                    </div>
                  )} */}

                  {activeTab === "Employees assigned" && (
                    <div>
                      <div className="mb-4 flex justify-between items-center">
                        <input
                          type="text"
                          placeholder="Search"
                          value={employeeSearch}
                          onChange={(e) => setEmployeeSearch(e.target.value)}
                          className="px-3 py-2 border rounded w-64"
                        />
                        <button
                          onClick={handleOpenAssignModal}
                          className="px-4 py-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-50"
                        >
                          Assign employee
                        </button>
                      </div>

                      {assignedEmployees.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          No employees assigned yet
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="min-w-full border">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  Date Added
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  Added By
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  Actions
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y">
                              {assignedEmployees.map((employee) => (
                                <tr
                                  key={employee.id}
                                  className="hover:bg-gray-50"
                                >
                                  <td className="px-6 py-4">
                                    <div className="font-medium">
                                      {employee.Display_name ||
                                        `${employee.First_name} ${employee.Last_name}`}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      {employee.Job_title}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    {new Date(
                                      employee.assigned_date
                                    ).toLocaleDateString("en-US", {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </td>
                                  <td className="px-6 py-4">
                                    {employee.assigned_by_name ? (
                                      <>
                                        <div className="text-sm font-medium text-gray-900">
                                          {employee.assigned_by_name}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                          on{" "}
                                          {new Date(
                                            employee.assigned_date
                                          ).toLocaleDateString("en-US", {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                          })}
                                        </div>
                                      </>
                                    ) : (
                                      <div className="text-sm text-gray-400 italic">
                                        System assigned
                                      </div>
                                    )}
                                  </td>
                                  <td className="px-6 py-4">
                                    <button
                                      onClick={() =>
                                        handleRemoveEmployee(employee.id)
                                      }
                                      className="text-red-600 hover:text-red-800 text-sm"
                                    >
                                      Remove
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {/* {activeTab === "Activity" && (
                    <div className="text-gray-500">No activity yet</div>
                  )} */}
                  {activeTab === "Activity" && (
                    <div>
                      {activities.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          No activity recorded yet
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="min-w-full border">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  Modified On
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                  Action
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y">
                              {activities.map((activity) => (
                                <tr
                                  key={activity.id}
                                  className="hover:bg-gray-50"
                                >
                                  <td className="px-6 py-4">
                                    <div className="font-medium text-gray-900">
                                      {activity.performed_by_name || "System"}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-sm text-gray-600">
                                    {new Date(
                                      activity.modified_on
                                    ).toLocaleDateString("en-US", {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    })}{" "}
                                    {new Date(
                                      activity.modified_on
                                    ).toLocaleTimeString("en-US", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      hour12: true,
                                    })}
                                  </td>
                                  <td className="px-6 py-4">
                                    <span
                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        activity.action_type ===
                                        "Created Policy"
                                          ? "bg-green-100 text-green-800"
                                          : "bg-blue-100 text-blue-800"
                                      }`}
                                    >
                                      {activity.action_type}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center text-gray-500">
                Select a policy to view details
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal's */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Create Timesheet Policy</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Policy Name *
                </label>
                <input
                  type="text"
                  value={formData.policy_name}
                  onChange={(e) =>
                    setFormData({ ...formData, policy_name: e.target.value })
                  }
                  placeholder="Ex: Weekly Policy for Support team"
                  className="w-full px-3 py-2 border rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Timesheet period
                </label>
                <select
                  value={formData.timesheet_period}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      timesheet_period: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded"
                >
                  <option>Weekly</option>
                  <option>Bi-Weekly</option>
                  <option>Monthly</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Start Day of the Week
                </label>
                <select
                  value={formData.start_day}
                  onChange={(e) =>
                    setFormData({ ...formData, start_day: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded"
                >
                  {[
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ].map((day) => (
                    <option key={day}>{day}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Start day cannot be changed later
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Period start date *
                </label>
                <input
                  type="date"
                  value={formData.period_start_date}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      period_start_date: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreatePolicy}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? "Creating..." : "Add Policy"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Policy Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Edit Timesheet Policy</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Policy Name *
                </label>
                <input
                  type="text"
                  value={editFormData.policy_name}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      policy_name: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Timesheet period
                </label>
                <select
                  value={editFormData.timesheet_period}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      timesheet_period: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded"
                >
                  <option>Weekly</option>
                  <option>Bi-Weekly</option>
                  <option>Monthly</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Start Day of the Week
                </label>
                <select
                  value={editFormData.start_day}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      start_day: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border rounded"
                >
                  {[
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ].map((day) => (
                    <option key={day}>{day}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdatePolicy}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? "Updating..." : "Update Policy"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assign Employee Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Assign Employees</h2>

            {availableEmployees.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                All employees are already assigned
              </div>
            ) : (
              <div className="space-y-2 mb-4 max-h-96 overflow-y-auto">
                {availableEmployees.map((employee) => (
                  <label
                    key={employee.Emp_id}
                    className="flex items-center space-x-3 p-3 border rounded hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedEmployees.includes(employee.Emp_id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedEmployees([
                            ...selectedEmployees,
                            employee.Emp_id,
                          ]);
                        } else {
                          setSelectedEmployees(
                            selectedEmployees.filter(
                              (id) => id !== employee.Emp_id
                            )
                          );
                        }
                      }}
                      className="w-4 h-4"
                    />
                    <div className="flex-1">
                      <div className="font-medium">{employee.First_name}</div>
                      <div className="text-sm text-gray-500">
                        {employee.Job_title}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t">
              <div className="text-sm text-gray-600">
                {selectedEmployees.length} employee(s) selected
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowAssignModal(false);
                    setSelectedEmployees([]);
                  }}
                  className="px-4 py-2 border rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAssignEmployees}
                  disabled={loading || selectedEmployees.length === 0}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? "Assigning..." : "Assign"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimesheetPolicies;
