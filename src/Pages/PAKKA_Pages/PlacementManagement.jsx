// // Create new file: src/Pages/PAKKA_Pages/PlacementManagement.jsx
// import React, { useState, useEffect } from 'react';
// import axios from 'axios';

// const API_URL = "http://localhost:5550/api";

// export default function PlacementManagement() {
//   const [projects, setProjects] = useState([]);
//   const [selectedProject, setSelectedProject] = useState('');
//   const [projectResources, setProjectResources] = useState([]);
//   const [availableApprovers, setAvailableApprovers] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [saving, setSaving] = useState(false);

//   useEffect(() => {
//     fetchProjects();
//     fetchAvailableApprovers();
//   }, []);

//   useEffect(() => {
//     if (selectedProject) {
//       fetchProjectResources();
//     } else {
//       setProjectResources([]);
//     }
//   }, [selectedProject]);

//   const fetchProjects = async () => {
//     try {
//       setLoading(true);
//       const response = await axios.get(`${API_URL}/projects`);
//       setProjects(response.data || []);
//     } catch (error) {
//       console.error("Error fetching projects:", error);
//       alert("Failed to fetch projects");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchAvailableApprovers = async () => {
//     try {
//       // Get all employees who can be approvers (managers, HR, etc.)
//       const response = await axios.get(`${API_URL}/users/client-managers`);
//       setAvailableApprovers(response.data || []);
//     } catch (error) {
//       console.error("Error fetching available approvers:", error);
//     }
//   };

//   const fetchProjectResources = async () => {
//     try {
//       setLoading(true);
//       // Get detailed resource information including current approver
//       const response = await axios.get(`${API_URL}/projects/${selectedProject}/resources`);

//       // Format the resources with additional info
//       const resourcesWithApprovers = response.data.map(resource => ({
//         ...resource,
//         currentApprover: availableApprovers.find(approver =>
//           approver.id === resource.approver_id ||
//           approver.id === parseInt(resource.approver_id)
//         )
//       }));

//       setProjectResources(resourcesWithApprovers);
//     } catch (error) {
//       console.error("Error fetching project resources:", error);
//       alert("Failed to fetch project resources");
//       setProjectResources([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleApproverChange = async (resourceIndex, newApproverId) => {
//     try {
//       setSaving(true);
//       const resource = projectResources[resourceIndex];

//       // Get the resource ID from the resources table
//       const resourceResponse = await axios.get(`${API_URL}/resources`);
//       const allResources = resourceResponse.data;

//       const resourceToUpdate = allResources.find(r =>
//         r.project_id == selectedProject &&
//         r.emp_id === resource.empId
//       );

//       if (!resourceToUpdate) {
//         throw new Error("Resource not found in resources table");
//       }

//       // Update the resource with new approver
//       const updateData = {
//         project_id: resourceToUpdate.project_id,
//         client_id: resourceToUpdate.client_id,
//         emp_id: resourceToUpdate.emp_id,
//         department: resourceToUpdate.department,
//         allocation: resourceToUpdate.allocation,
//         allocation_type: resourceToUpdate.allocation_type,
//         billing_role: resourceToUpdate.billing_role,
//         hours_spent_allocated: resourceToUpdate.hours_spent_allocated,
//         approver_id: newApproverId || null
//       };

//       await axios.put(`${API_URL}/resources/${resourceToUpdate.id}`, updateData);

//       // Update local state
//       const updatedResources = [...projectResources];
//       updatedResources[resourceIndex] = {
//         ...updatedResources[resourceIndex],
//         approver_id: newApproverId,
//         currentApprover: availableApprovers.find(approver =>
//           approver.id === newApproverId ||
//           approver.id === parseInt(newApproverId)
//         )
//       };
//       setProjectResources(updatedResources);

//       alert("Approver updated successfully!");
//     } catch (error) {
//       console.error("Error updating approver:", error);
//       alert("Failed to update approver: " + error.message);
//     } finally {
//       setSaving(false);
//     }
//   };

//   if (loading && !selectedProject) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
//       <div className="mb-8">
//         <h2 className="text-2xl font-bold text-gray-900 mb-4">Placement Management</h2>
//         <p className="text-gray-600">
//           Configure resource-specific approvers for timesheet submissions.
//           When no approver is set, the system falls back to the project's default reporting manager.
//         </p>
//       </div>

//       {/* Project Selection */}
//       <div className="bg-white rounded-lg shadow p-6 mb-6">
//         <div className="mb-4">
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Select Project
//           </label>
//           <select
//             value={selectedProject}
//             onChange={(e) => setSelectedProject(e.target.value)}
//             className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
//           >
//             <option value="">Choose a project...</option>
//             {projects.map((project) => (
//               <option key={project.id} value={project.id}>
//                 {project.name} - {project.clientName}
//               </option>
//             ))}
//           </select>
//         </div>
//       </div>

//       {/* Resources Display */}
//       {selectedProject && (
//         <div className="bg-white rounded-lg shadow overflow-hidden">
//           <div className="px-6 py-4 border-b border-gray-200">
//             <h3 className="text-lg font-medium text-gray-900">
//               Project Resources & Approvers
//             </h3>
//             <p className="text-sm text-gray-500 mt-1">
//               Configure who should approve each resource's timesheet submissions
//             </p>
//           </div>

//           {loading ? (
//             <div className="flex justify-center items-center py-12">
//               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
//             </div>
//           ) : projectResources.length === 0 ? (
//             <div className="text-center py-12">
//               <p className="text-gray-500">No resources found for this project</p>
//             </div>
//           ) : (
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Employee
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Department
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Allocation
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Current Approver
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Set Approver
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   {projectResources.map((resource, index) => (
//                     <tr key={`${resource.empId}-${index}`} className="hover:bg-gray-50">
//                       <td className="px-6 py-4 whitespace-nowrap">
//                         <div className="flex items-center">
//                           <div className="ml-4">
//                             <div className="text-sm font-medium text-gray-900">
//                               {resource.resourceName}
//                             </div>
//                             <div className="text-sm text-gray-500">
//                               ID: {resource.empId}
//                             </div>
//                           </div>
//                         </div>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                         {resource.department || 'N/A'}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                         <div>
//                           <div>{resource.allocation}</div>
//                           <div className="text-xs text-gray-500">
//                             {resource.allocationType} • {resource.hours}h
//                           </div>
//                         </div>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap">
//                         {resource.currentApprover ? (
//                           <div>
//                             <div className="text-sm font-medium text-gray-900">
//                               {resource.currentApprover.name}
//                             </div>
//                             <div className="text-sm text-gray-500">
//                               Custom approver
//                             </div>
//                           </div>
//                         ) : (
//                           <div>
//                             <div className="text-sm text-gray-500">
//                               Project default
//                             </div>
//                             <div className="text-xs text-gray-400">
//                               (Reporting Manager)
//                             </div>
//                           </div>
//                         )}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap">
//                         <div className="flex items-center space-x-2">
//                           <select
//                             value={resource.approver_id || ''}
//                             onChange={(e) => handleApproverChange(index, e.target.value)}
//                             disabled={saving}
//                             className="mt-1 block w-48 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:opacity-50"
//                           >
//                             <option value="">Use project default</option>
//                             {availableApprovers.map((approver) => (
//                               <option key={approver.id} value={approver.id}>
//                                 {approver.name}
//                               </option>
//                             ))}
//                           </select>
//                           {saving && (
//                             <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </div>
//       )}

//       {/* Help Section */}
//       <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
//         <h4 className="text-sm font-medium text-blue-900 mb-2">How it works:</h4>
//         <ul className="text-sm text-blue-800 space-y-1">
//           <li>• Select a project to view its assigned resources</li>
//           <li>• For each resource, you can set a specific approver for their timesheets</li>
//           <li>• If no approver is set, timesheets will go to the project's reporting manager</li>
//           <li>• Changes are saved immediately when you select an approver</li>
//           <li>• This gives you fine-grained control over timesheet approval workflows</li>
//         </ul>
//       </div>
//     </div>
//   );
// }

// src/Pages/PAKKA_Pages/PlacementManagement.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5550/api";

export default function PlacementManagement() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [projectResources, setProjectResources] = useState([]);
  const [availableApprovers, setAvailableApprovers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProjects();
    fetchAvailableApprovers();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      fetchProjectResources();
    } else {
      setProjectResources([]);
    }
  }, [selectedProject]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/projects`);
      setProjects(response.data || []);
    } catch (error) {
      console.error("Error fetching projects:", error);
      alert("Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableApprovers = async () => {
    try {
      const response = await axios.get(`${API_URL}/users/client-managers`);
      setAvailableApprovers(response.data || []);
    } catch (error) {
      console.error("Error fetching available approvers:", error);
    }
  };

  const fetchProjectResources = async () => {
    try {
      setLoading(true);
      // Use the correct endpoint that returns resource details
      const response = await axios.get(
        `${API_URL}/resources/by-project/${selectedProject}`
      );

      // Map the response to include approver details
      const resourcesWithApprovers = response.data.map((resource) => ({
        ...resource,
        empId: resource.emp_id,
        resourceName: resource.name,
        currentApprover: availableApprovers.find(
          (approver) => String(approver.id) === String(resource.approver_id)
        ),
      }));

      setProjectResources(resourcesWithApprovers);
    } catch (error) {
      console.error("Error fetching project resources:", error);
      alert("Failed to fetch project resources");
      setProjectResources([]);
    } finally {
      setLoading(false);
    }
  };

  // const handleApproverChange = async (resourceId, newApproverId) => {
  //   try {
  //     setSaving(true);

  //     // Get the current resource data
  //     const resource = projectResources.find(r => r.id === resourceId);

  //     if (!resource) {
  //       throw new Error("Resource not found");
  //     }

  //     // Update the resource with new approver - send all required fields
  //     const updateData = {
  //       project_id: resource.project_id,
  //       client_id: resource.client_id,
  //       emp_id: resource.emp_id,
  //       department: resource.department,
  //       department_type: resource.department_type,
  //       allocation: resource.allocation,
  //       allocation_type: resource.allocation_type,
  //       billing_role: resource.billing_role,
  //       billing_rate: resource.billing_rate,
  //       hours_spent_allocated: resource.hours_spent_allocated,
  //       start_date: resource.start_date,
  //       end_date: resource.end_date,
  //       is_team_head: resource.is_team_head,
  //       department_head: resource.department_head,
  //       approver_id: newApproverId || null
  //     };

  //     await axios.put(`${API_URL}/resources/${resourceId}`, updateData);

  //     // Refresh the list
  //     await fetchProjectResources();

  //     alert("Approver updated successfully!");
  //   } catch (error) {
  //     console.error("Error updating approver:", error);
  //     alert("Failed to update approver: " + (error.response?.data?.error || error.message));
  //   } finally {
  //     setSaving(false);
  //   }
  // };

  const handleApproverChange = async (resourceId, newApproverId) => {
    try {
      setSaving(true);

      // Get the current resource data
      const resource = projectResources.find((r) => r.id === resourceId);

      if (!resource) {
        throw new Error("Resource not found");
      }

      // Helper function to convert date to MySQL format (YYYY-MM-DD)
      const formatDateForMySQL = (dateValue) => {
        if (!dateValue) return null;

        // If it's already in YYYY-MM-DD format, return as-is
        if (
          typeof dateValue === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
        ) {
          return dateValue;
        }

        // Convert ISO string or Date object to YYYY-MM-DD
        try {
          const date = new Date(dateValue);
          if (isNaN(date.getTime())) return null;

          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const day = String(date.getDate()).padStart(2, "0");
          return `${year}-${month}-${day}`;
        } catch (e) {
          return null;
        }
      };

      // Update the resource with new approver - send all required fields
      const updateData = {
        project_id: resource.project_id,
        client_id: resource.client_id,
        emp_id: resource.emp_id,
        department: resource.department || null,
        department_type: resource.department_type || null,
        allocation: resource.allocation || null,
        allocation_type: resource.allocation_type || null,
        billing_role: resource.billing_role || null,
        billing_rate:
          resource.billing_rate == null ? null : Number(resource.billing_rate),
        hours_spent_allocated:
          resource.hours_spent_allocated == null
            ? null
            : Number(resource.hours_spent_allocated),
        start_date: formatDateForMySQL(resource.start_date), // ✅ Convert to MySQL format
        end_date: formatDateForMySQL(resource.end_date), // ✅ Convert to MySQL format
        is_team_head: resource.is_team_head ? 1 : 0,
        department_head: resource.department_head || null,
        approver_id: newApproverId || null,
      };

      await axios.put(`${API_URL}/resources/${resourceId}`, updateData);

      // Refresh the list
      await fetchProjectResources();

      alert("Approver updated successfully!");
    } catch (error) {
      console.error("Error updating approver:", error);
      alert(
        "Failed to update approver: " +
          (error.response?.data?.error || error.message)
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading && !selectedProject) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Placement Management
        </h2>
        <p className="text-gray-600">
          Configure resource-specific approvers for timesheet submissions. When
          no approver is set, the system falls back to the project's default
          reporting manager.
        </p>
      </div>

      {/* Project Selection */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Project
          </label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          >
            <option value="">Choose a project...</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name} - {project.clientName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resources Display */}
      {selectedProject && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Project Resources & Approvers
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Configure who should approve each resource's timesheet submissions
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : projectResources.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">
                No resources found for this project
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Allocation
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Current Approver
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Set Approver
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {projectResources.map((resource) => (
                    <tr key={resource.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {resource.resourceName || resource.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              ID: {resource.emp_id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {resource.department || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>
                          <div>{resource.allocation}</div>
                          <div className="text-xs text-gray-500">
                            {resource.allocation_type} •{" "}
                            {resource.hours_spent_allocated}h
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {resource.currentApprover ? (
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {resource.currentApprover.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              Custom approver
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div className="text-sm text-gray-500">
                              Project default
                            </div>
                            <div className="text-xs text-gray-400">
                              (Reporting Manager)
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <select
                            value={resource.approver_id || ""}
                            onChange={(e) =>
                              handleApproverChange(resource.id, e.target.value)
                            }
                            disabled={saving}
                            className="mt-1 block w-48 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:opacity-50"
                          >
                            <option value="">Use project default</option>
                            {availableApprovers.map((approver) => (
                              <option key={approver.id} value={approver.id}>
                                {approver.name}
                              </option>
                            ))}
                          </select>
                          {saving && (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Help Section */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h4 className="text-sm font-medium text-blue-900 mb-2">
          How it works:
        </h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Select a project to view its assigned resources</li>
          <li>
            • For each resource, you can set a specific approver for their
            timesheets
          </li>
          <li>
            • If no approver is set, timesheets will go to the project's
            reporting manager
          </li>
          <li>• Changes are saved immediately when you select an approver</li>
          <li>
            • This gives you fine-grained control over timesheet approval
            workflows
          </li>
        </ul>
      </div>
    </div>
  );
}
