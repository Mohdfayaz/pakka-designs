import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";

// Import the modal (ensure path is correct)
import ManageProjectsModal from "./ManageProjectsModal";

const API_URL = "http://localhost:5550/api";

const formatIdleTime = (timestamp) => {
  // Your existing formatIdleTime logic here if needed
  return timestamp;
};

// Keep existing modals for backward compatibility
const AssignProjectsModal = ({ member, onClose, onSave }) => {
  // Your existing AssignProjectsModal logic
  return null;
};

const AddTeamMemberModal = ({ onClose, onSave }) => {
  // Your existing AddTeamMemberModal logic  
  return null;
};

export default function Allocation() {
  const [teamMembers, setTeamMembers] = useState([]);
  const [editingMember, setEditingMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [projectFilterOptions, setProjectFilterOptions] = useState([]);
  const [selectedPercentage, setSelectedPercentage] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  // State for the new modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/allocations`);
      const adaptedData = response.data.map((emp) => ({
        id: emp.emp_id,
        resourceName: emp.emp_name,
        role: emp.emp_role,
        projectCount: emp.total_projects,
        allocationPercent: parseFloat(emp.allocation_percent),
        projects: emp.projects || [],
        department: null,
        emp_id: emp.emp_id,
        emp_name: emp.emp_name,
      }));
      setTeamMembers(adaptedData || []);
      const allAssignedProjects = adaptedData.flatMap((member) => member.projects);
      const uniqueProjects = [...new Set(allAssignedProjects)];
      setProjectFilterOptions(uniqueProjects);
    } catch (err) {
      console.error("Error fetching data:", err);
      setTeamMembers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Functions to open/close new modal
  const handleManageClick = (member) => {
    setSelectedMember(member);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedMember(null);
  };

  // Remove member
  const handleRemoveMember = async (id) => {
    try {
      await axios.delete(`${API_URL}/employees/${id}`);
      fetchData();
    } catch (err) {
      console.error("Error removing member:", err);
    }
  };

  const displayedMembers = useMemo(() => {
    return teamMembers.filter((member) => {
      const searchMatch = member.resourceName
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const percentageMatch =
        selectedPercentage === null ||
        member.allocationPercent <= selectedPercentage;
      const projectMatch =
        selectedProject === null || member.projects.includes(selectedProject);
      return searchMatch && percentageMatch && projectMatch;
    });
  }, [teamMembers, searchQuery, selectedPercentage, selectedProject]);

  if (loading) {
    return <div className="text-center py-20">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Search + Filter toggle */}
        <div className="flex justify-between items-center mb-8 animate-slideInUp relative">
          <div className="flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search team members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
            />
          </div>
          <div className="ml-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg text-sm font-medium shadow-md hover:from-purple-600 hover:to-blue-600 transition"
            >
              {showFilters ? "Hide Filters" : "Show Filters"}
            </button>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-8 animate-slideInUp">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Filters</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {/* Workload % Filter */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Workload %
                </h4>
                <div className="flex flex-wrap gap-2">
                  {[40, 60, 80, 100].map((val) => (
                    <button
                      key={val}
                      onClick={() => setSelectedPercentage(val)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${
                        selectedPercentage === val
                          ? "bg-purple-500 text-white border-purple-500"
                          : "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
                      }`}
                    >
                      ≤ {val}%
                    </button>
                  ))}
                  <button
                    onClick={() => setSelectedPercentage(null)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      selectedPercentage === null
                        ? "bg-purple-500 text-white border-purple-500"
                        : "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
                    }`}
                  >
                    All
                  </button>
                </div>
              </div>

              {/* Project Filter */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Projects
                </h4>
                <div className="flex flex-wrap gap-2">
                  {projectFilterOptions.map((project) => (
                    <button
                      key={project}
                      onClick={() => setSelectedProject(project)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${
                        selectedProject === project
                          ? "bg-purple-500 text-white border-purple-500"
                          : "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
                      }`}
                    >
                      {project}
                    </button>
                  ))}
                  <button
                    onClick={() => setSelectedProject(null)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      selectedProject === null
                        ? "bg-purple-500 text-white border-purple-500"
                        : "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
                    }`}
                  >
                    All
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Table */}
        <div
          className="bg-white rounded-2xl shadow-lg overflow-hidden animate-slideInUp"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr className="text-gray-500">
                  <th className="py-3 px-6 font-semibold uppercase text-xs text-left">
                    Member
                  </th>
                  <th className="py-3 px-6 font-semibold uppercase text-xs text-left">
                    Role
                  </th>
                  <th className="py-3 px-6 font-semibold uppercase text-xs text-left">
                    Projects
                  </th>
                  <th className="py-3 px-6 font-semibold uppercase text-xs text-left">
                    Work Allocated
                  </th>
                  <th className="py-3 px-6 font-semibold uppercase text-xs text-left">
                    Status
                  </th>
                  <th className="py-3 px-6 font-semibold uppercase text-xs text-center">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {displayedMembers.length > 0 ? (
                  displayedMembers.map((member) => {
                    const percentage = member.allocationPercent;
                    const barWidth = Math.min(percentage, 100);

                    const getStatusBadge = () => {
                      if (percentage >= 100)
                        return {
                          text: "Overloaded",
                          color: "bg-red-100 text-red-700",
                        };
                      if (percentage > 50)
                        return {
                          text: "Moderate",
                          color: "bg-yellow-100 text-yellow-700",
                        };
                      return {
                        text: "Available",
                        color: "bg-green-100 text-green-700",
                      };
                    };
                    const statusBadge = getStatusBadge();

                    return (
                      <tr
                        key={member.id}
                        className="hover:bg-gray-50 transition-colors duration-200"
                      >
                        {/* Member */}
                        <td className="py-4 px-6">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0">
                              {member.resourceName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-gray-800">
                                {member.resourceName}
                              </div>
                              <div className="text-sm text-gray-500">
                                {member.department || "No Department"}
                              </div>
                            </div>
                          </div>
                        </td>
                        {/* Role */}
                        <td className="py-4 px-6 text-sm text-gray-700">
                          {member.role}
                        </td>
                        {/* Projects */}
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-purple-100 text-purple-700">
                            {member.projectCount} Projects
                          </span>
                        </td>
                        {/* Work Allocated */}
                        <td className="py-4 px-6">
                          <div className="flex items-center space-x-2">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-yellow-400 via-red-500 to-red-600 h-2 rounded-full"
                                style={{ width: `${barWidth}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-semibold text-gray-600 w-12 text-right">
                              {percentage.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                        {/* Status */}
                        <td className="py-4 px-6">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadge.color}`}
                          >
                            {statusBadge.text}
                          </span>
                        </td>
                        {/* Actions */}
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-center space-x-2">
                            {/* New Modal Button */}
                            <button
                              onClick={() => handleManageClick(member)}
                              className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-3 py-1.5 rounded-md text-xs font-semibold hover:from-purple-600 hover:to-blue-600 transition-all duration-200 transform hover:scale-105 shadow-md"
                            >
                              Manage Projects
                            </button>
                            {/* Remove Button */}
                            <button
                              onClick={() => handleRemoveMember(member.id)}
                              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-100 rounded-md transition-colors"
                              title="Remove Member"
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          </div>
                          </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-16">
                      No Members Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Old Modal */}
        {editingMember && (
          <AssignProjectsModal
            member={editingMember}
            onClose={() => setEditingMember(null)}
            onSave={() => fetchData()}
          />
        )}

        {/* New Modal */}
        {isModalOpen && (
          <ManageProjectsModal
            member={selectedMember}
            onClose={handleCloseModal}
            refreshData={fetchData}
          />
        )}
      </div>
    </div>
  );
}