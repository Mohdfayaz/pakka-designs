// src/Pages/PAKKA_Pages/TaskSetting.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { XCircleIcon, PlusCircleIcon } from "@heroicons/react/24/outline";

// Base URL for the task settings API
const API_BASE_URL = "http://localhost:5550/api/task-settings";

// ✅ Predefined suggested statuses (Used for <datalist> suggestions only)
const SUGGESTED_TASK_STATUS_NAMES = [
  "Not Started",
  "In Progress",
  "Completed",
  "Pending Review",
  "Blocked",
  "Cancelled",
];

// ✅ Helper: Generate random hex color
const getRandomColor = () => {
  const colors = [
    "#EF4444",
    "#F59E0B",
    "#10B981",
    "#3B82F6",
    "#8B5CF6",
    "#EC4899",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export default function TaskSetting() {
  // State management
  const [taskStatuses, setTaskStatuses] = useState([]);
  const [showManageModal, setShowManageModal] = useState(false);
  const [newStatusName, setNewStatusName] = useState("");
  const [hideBillability, setHideBillability] = useState(false);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch all data (statuses and options) on mount
  useEffect(() => {
    fetchAllSettings();
  }, []);

  // ✅ Fetch all settings in parallel
  const fetchAllSettings = async () => {
    setLoading(true);
    await Promise.all([fetchStatuses(), fetchBillabilityOption()]);
    setLoading(false);
  };

  // ✅ Fetch task statuses from backend - FIXED
  const fetchStatuses = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/stages`);
      
      // FIX: Handle both response formats
      // Backend returns: { msg_type: "success", data: [...] }
      // So we need to access response.data.data
      const stages = response.data?.data || response.data || [];
      
      // Ensure it's an array before setting state
      setTaskStatuses(Array.isArray(stages) ? stages : []);
      
    } catch (error) {
      console.error("Error fetching statuses:", error);
      setTaskStatuses([]); // Set empty array on error to prevent map error
    }
  };

  // ✅ Fetch billability option from backend
  const fetchBillabilityOption = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/options`);
      setHideBillability(response.data.hideBillability || false);
    } catch (error) {
      console.error("Error fetching billability option:", error);
    }
  };

  // ✅ Update billability option on the backend
  const handleToggleBillability = async (isChecked) => {
    setHideBillability(isChecked);
    try {
      await axios.put(`${API_BASE_URL}/options`, {
        hideBillability: isChecked,
      });
    } catch (error) {
      console.error("Error updating billability option:", error);
      alert("Failed to save billability setting.");
      setHideBillability(!isChecked);
    }
  };

  // ✅ Add new task status
  const handleSaveTaskStatus = async () => {
    const name = newStatusName.trim();
    if (!name) {
      alert("Status name cannot be empty.");
      return;
    }

    // Frontend duplicate check
    const exists = taskStatuses.some(
      (status) => status.name.toLowerCase() === name.toLowerCase()
    );
    if (exists) {
      alert(`Status "${name}" already exists.`);
      return;
    }

    try {
      const color = getRandomColor();
      const newStatus = { name, icon: color };

      await axios.post(`${API_BASE_URL}/stages`, newStatus);
      await fetchStatuses();
      setNewStatusName("");
      setShowManageModal(false);
      alert(`Status "${name}" created successfully!`);
    } catch (error) {
      console.error("Error creating status:", error);
      alert(error.response?.data?.message || "Failed to create status.");
    }
  };

  // ✅ Remove a task status
  const handleRemoveTaskStatus = async (id, name) => {
    if (
      !window.confirm(`Are you sure you want to delete the status: "${name}"?`)
    )
      return;

    try {
      await axios.delete(`${API_BASE_URL}/stages/${id}`);
      await fetchStatuses();
      alert("Status removed successfully.");
    } catch (error) {
      console.error("Error deleting status:", error);
      alert(error.response?.data?.message || "Failed to remove status.");
    }
  };

  return (
    <div className="p-8 bg-gradient-to-br from-indigo-50 to-white shadow-lg rounded-xl min-h-full">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Task Settings</h1>
          <p className="text-gray-500 text-sm mt-1">
            Configure task-related settings below.
          </p>
        </div>
        <button
          onClick={() => setShowManageModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-all shadow-sm"
        >
          <PlusCircleIcon className="h-5 w-5" />
          Manage Status
        </button>
      </div>

      {/* ✅ Hide Billability Section */}
      <div className="bg-gray-50 border rounded-lg p-4 mb-8 flex items-center justify-between hover:shadow-md transition">
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            className="h-5 w-5 text-indigo-600 rounded focus:ring-indigo-500"
            checked={hideBillability}
            onChange={(e) => handleToggleBillability(e.target.checked)}
          />
          <span className="text-gray-700">
            Hide Task Billability Status from Resources in "Me" section
          </span>
        </label>
      </div>

      {/* ✅ Task Status List */}
      <div className="bg-gray-50 border rounded-lg p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          Task Status
        </h3>

        {loading ? (
          <p className="text-gray-500">Loading statuses...</p>
        ) : taskStatuses.length === 0 ? (
          <p className="text-gray-500">
            No statuses available. Click "Manage Status" to add one.
          </p>
        ) : (
          <div className="divide-y divide-gray-200">
            {taskStatuses.map((status, index) => (
              <div
                key={status.id}
                className="flex items-center justify-between py-3 hover:bg-gray-100 rounded-md px-2 transition"
              >
                <div className="flex items-center">
                  <span className="text-gray-500 w-6 text-sm">{index + 1}</span>
                  <span
                    className="inline-block w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: status.icon || "#D1D5DB" }}
                  ></span>
                  <span className="font-medium text-gray-700">
                    {status.name}
                  </span>
                </div>

                <button
                  onClick={() => handleRemoveTaskStatus(status.id, status.name)}
                  className="text-red-500 hover:text-red-700 transition"
                  title="Remove"
                >
                  <XCircleIcon className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ✅ Manage Status Modal */}
      {showManageModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-600 bg-opacity-50 z-50">
          <div className="bg-white rounded-xl shadow-xl w-96 p-6 relative animate-fadeIn">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Add New Task Status
            </h3>

            <div>
              <label
                htmlFor="taskStatusName"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Enter Status Name
              </label>
              <input
                type="text"
                id="taskStatusName"
                list="suggestedStatuses"
                value={newStatusName}
                onChange={(e) => setNewStatusName(e.target.value)}
                className="w-full px-3 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="e.g., In Progress"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    handleSaveTaskStatus();
                  }
                }}
              />

              <datalist id="suggestedStatuses">
                {SUGGESTED_TASK_STATUS_NAMES.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowManageModal(false);
                  setNewStatusName("");
                }}
                className="px-4 py-2 rounded-md bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveTaskStatus}
                className="px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 transition"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}