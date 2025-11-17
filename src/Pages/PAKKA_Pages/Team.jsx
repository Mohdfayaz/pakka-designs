import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5550/api";

const initialTeamForm = {
  resourceName: "",
  projectName: "",
  projectId: null,
  department: "",
  allocation: "",
  allocationType: "Billable",
  billingRole: "",
  hours: "",
};

export default function Team({ projects }) {
  const [team, setTeam] = useState([]);
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [teamForm, setTeamForm] = useState(initialTeamForm);
  const [loading, setLoading] = useState(true);
  // New state to track the ID of the resource being edited
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/team`);
      if (Array.isArray(res.data)) {
        setTeam(res.data);
      } else {
        setTeam([]);
      }
    } catch (err) {
      console.error("Error fetching team data:", err);
      setTeam([]);
    }
    setLoading(false);
  };

  const handleTeamInput = (e) => {
    const { name, value } = e.target;
    if (name === "projectName") {
      const project = projects.find((p) => p.name === value);
      setTeamForm((prev) => ({
        ...prev,
        projectName: value,
        projectId: project ? project.id : null,
      }));
    } else {
      setTeamForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  // This function now handles both ADDING and UPDATING
  const handleTeamSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...teamForm };
      if (teamForm.projectName && !teamForm.projectId) {
        const project = projects.find((p) => p.name === teamForm.projectName);
        if (project) payload.projectId = project.id;
      }
      
      let res;
      if (editingId) {
        // If we are editing, send a PUT request
        res = await axios.put(`${API_URL}/team/${editingId}`, payload);
      } else {
        // Otherwise, send a POST request to add a new one
        res = await axios.post(`${API_URL}/team`, payload);
      }

      if (res.data) {
        await fetchTeam();
        handleCancel(); // Reset the form and hide it
      }
    } catch (err) {
      const action = editingId ? 'updating' : 'adding';
      console.error(`Error ${action} resource:`, err);
      alert(`Failed to ${action} resource. See console for details.`);
    }
  };

  // --- New Functions for Edit/Cancel Logic ---

  // Opens the form in "Add" mode
  const handleAddNew = () => {
    setEditingId(null);
    setTeamForm(initialTeamForm);
    setShowTeamForm(true);
  };

  // Opens the form in "Edit" mode and fills it with data
  const handleEdit = (member) => {
    setEditingId(member.id);
    setTeamForm({ ...member });
    setShowTeamForm(true);
  };

  // Resets state and closes the form
  const handleCancel = () => {
    setEditingId(null);
    setTeamForm(initialTeamForm);
    setShowTeamForm(false);
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        Loading team allocations...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Active Allocations</h2>
        <button
          onClick={handleAddNew}
          className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold shadow hover:bg-indigo-700 transition"
        >
          <span className="mr-1 text-lg">+</span> Add Resource
        </button>
      </div>

      {showTeamForm && (
        <div className="mb-8 p-8 bg-white rounded-xl shadow-md max-w-2xl">
          {/* The form title and button text are now dynamic */}
          <h3 className="text-lg font-semibold mb-4">
            {editingId ? "Edit Resource" : "Add New Resource"}
          </h3>
          <form onSubmit={handleTeamSubmit} className="space-y-5">
            <div>
              <label className="block font-medium mb-1">Project</label>
              <select
                name="projectName"
                value={teamForm.projectName || ''} // Handle null value
                onChange={handleTeamInput}
                required
                className="border border-gray-300 rounded-md px-3 py-2 w-full"
              >
                <option value="">Select a project</option>
                {projects.map((proj) => (
                  <option key={proj.id || proj.name} value={proj.name}>
                    {proj.name} ({proj.clientName})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex space-x-4">
              <div className="flex-1">
                <label className="block font-medium mb-1">Resource Name</label>
                <input
                  type="text"
                  name="resourceName"
                  value={teamForm.resourceName}
                  onChange={handleTeamInput}
                  required
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                />
              </div>
              <div className="flex-1">
                <label className="block font-medium mb-1">Department</label>
                <input
                  type="text"
                  name="department"
                  value={teamForm.department}
                  onChange={handleTeamInput}
                  required
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                />
              </div>
            </div>

            <div className="flex space-x-4">
              <div className="flex-1">
                <label className="block font-medium mb-1">Allocation (dates or note)</label>
                <input
                  type="text"
                  name="allocation"
                  value={teamForm.allocation}
                  onChange={handleTeamInput}
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                />
              </div>
              <div className="flex-1">
                <label className="block font-medium mb-1">Allocation Type</label>
                <select
                  name="allocationType"
                  value={teamForm.allocationType}
                  onChange={handleTeamInput}
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                >
                  <option>Billable</option>
                  <option>Non-Billable</option>
                </select>
              </div>
            </div>

            <div className="flex space-x-4">
              <div className="flex-1">
                <label className="block font-medium mb-1">Billing Role</label>
                <input
                  type="text"
                  name="billingRole"
                  value={teamForm.billingRole}
                  onChange={handleTeamInput}
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                />
              </div>
              <div className="flex-1">
                <label className="block font-medium mb-1">Hours (spent / allocated)</label>
                <input
                  type="text"
                  name="hours"
                  value={teamForm.hours}
                  onChange={handleTeamInput}
                  placeholder="e.g., 10 / 160"
                  className="border border-gray-300 rounded-md px-3 py-2 w-full"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-700 text-white rounded-md font-semibold"
              >
                {editingId ? "Update" : "Add"}
              </button>
            </div>
          </form>
        </div>
      )}

      {team.length === 0 ? (
        <div className="text-center text-gray-500 py-8">No active allocations found.</div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-x-auto max-w-full">
          <table className="min-w-full">
            <thead className="bg-indigo-100">
              <tr className="text-indigo-700 text-left">
                <th className="py-3 px-4 font-semibold">Resource Name</th>
                <th className="py-3 px-4 font-semibold">Project</th>
                <th className="py-3 px-4 font-semibold">Department</th>
                <th className="py-3 px-4 font-semibold">Allocation</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Hours</th>
                {/* New column for the Edit button */}
                <th className="py-3 px-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {team.map((member, idx) => (
                <tr key={member.id || idx} className={idx % 2 === 0 ? "bg-white" : "bg-indigo-50"}>
                  <td className="py-2 px-4">{member.resourceName}</td>
                  <td className="py-2 px-4 font-medium">{member.projectName || "—"}</td>
                  <td className="py-2 px-4">{member.department}</td>
                  <td className="py-2 px-4">{member.allocation}</td>
                  <td className="py-2 px-4">{member.billingRole}</td>
                  <td className="py-2 px-4">{member.hours}</td>
                  {/* New cell with the Edit button */}
                  <td className="py-2 px-4">
                    <button 
                      onClick={() => handleEdit(member)}
                      className="text-indigo-600 hover:text-indigo-800 font-semibold"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}