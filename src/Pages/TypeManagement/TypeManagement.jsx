// import React, { useState, useEffect } from "react";
// import { useLocation } from "react-router-dom";
// import { toast } from "react-toastify";
// import { typeManagementAPI } from "../../utils/api";
// import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes } from "react-icons/fa";

// const TypeManagement = () => {
//   const location = useLocation();
//   const isTimeTypes = location.pathname.includes("time-types");
  
//   const [items, setItems] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [editingId, setEditingId] = useState(null);
//   const [formData, setFormData] = useState({ name: "", description: "" });
//   const [showAddForm, setShowAddForm] = useState(false);

//   // Determine which API to use
//   const api = isTimeTypes ? {
//     getAll: typeManagementAPI.getAllTimeTypes,
//     create: typeManagementAPI.createTimeType,
//     update: typeManagementAPI.updateTimeType,
//     delete: typeManagementAPI.deleteTimeType,
//   } : {
//     getAll: typeManagementAPI.getAllWorkerTypes,
//     create: typeManagementAPI.createWorkerType,
//     update: typeManagementAPI.updateWorkerType,
//     delete: typeManagementAPI.deleteWorkerType,
//   };

//   const title = isTimeTypes ? "Time Types" : "Worker Types";
//   const placeholder = isTimeTypes ? "e.g., Full Time, Part Time" : "e.g., Permanent, Contract";

//   // Fetch data
//   const fetchData = async () => {
//     try {
//       setLoading(true);
//       const response = await api.getAll();
//       setItems(response.data || []);
//     } catch (error) {
//       console.error("Error fetching data:", error);
//       toast.error(`Failed to fetch ${title.toLowerCase()}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchData();
//   }, [location.pathname]);

//   // Handle create
//   const handleCreate = async (e) => {
//     e.preventDefault();
    
//     if (!formData.name.trim()) {
//       toast.error("Name is required");
//       return;
//     }

//     try {
//       await api.create(formData);
//       toast.success(`${title.slice(0, -1)} created successfully`);
//       setFormData({ name: "", description: "" });
//       setShowAddForm(false);
//       fetchData();
//     } catch (error) {
//       const message = error.response?.data?.message || `Failed to create ${title.toLowerCase().slice(0, -1)}`;
//       toast.error(message);
//     }
//   };

//   // Handle update
//   const handleUpdate = async (id) => {
//     if (!formData.name.trim()) {
//       toast.error("Name is required");
//       return;
//     }

//     try {
//       await api.update(id, formData);
//       toast.success(`${title.slice(0, -1)} updated successfully`);
//       setEditingId(null);
//       setFormData({ name: "", description: "" });
//       fetchData();
//     } catch (error) {
//       const message = error.response?.data?.message || `Failed to update ${title.toLowerCase().slice(0, -1)}`;
//       toast.error(message);
//     }
//   };

//   // Handle delete
//   const handleDelete = async (id, name) => {
//     if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

//     try {
//       await api.delete(id);
//       toast.success(`${title.slice(0, -1)} deleted successfully`);
//       fetchData();
//     } catch (error) {
//       const message = error.response?.data?.message || `Failed to delete ${title.toLowerCase().slice(0, -1)}`;
//       toast.error(message);
//     }
//   };

//   // Start editing
//   const startEdit = (item) => {
//     setEditingId(item.id);
//     setFormData({ name: item.name, description: item.description || "" });
//     setShowAddForm(false);
//   };

//   // Cancel editing
//   const cancelEdit = () => {
//     setEditingId(null);
//     setShowAddForm(false);
//     setFormData({ name: "", description: "" });
//   };

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center h-64">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-4xl mx-auto">
//       {/* Header */}
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
//         <button
//           onClick={() => setShowAddForm(!showAddForm)}
//           className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//         >
//           <FaPlus /> Add {title.slice(0, -1)}
//         </button>
//       </div>

//       {/* Add Form */}
//       {showAddForm && (
//         <form onSubmit={handleCreate} className="bg-white p-6 rounded-lg shadow-md mb-6">
//           <h3 className="text-lg font-semibold mb-4">Add New {title.slice(0, -1)}</h3>
          
//           <div className="space-y-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Name <span className="text-red-500">*</span>
//               </label>
//               <input
//                 type="text"
//                 value={formData.name}
//                 onChange={(e) => setFormData({ ...formData, name: e.target.value })}
//                 placeholder={placeholder}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                 required
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Description
//               </label>
//               <textarea
//                 value={formData.description}
//                 onChange={(e) => setFormData({ ...formData, description: e.target.value })}
//                 placeholder="Optional description"
//                 rows={2}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//               />
//             </div>
//           </div>

//           <div className="flex gap-2 mt-4">
//             <button
//               type="submit"
//               className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
//             >
//               <FaSave /> Save
//             </button>
//             <button
//               type="button"
//               onClick={cancelEdit}
//               className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
//             >
//               <FaTimes /> Cancel
//             </button>
//           </div>
//         </form>
//       )}

//       {/* Items List */}
//       <div className="space-y-3">
//         {items.length === 0 ? (
//           <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
//             No {title.toLowerCase()} found. Click "Add {title.slice(0, -1)}" to create one.
//           </div>
//         ) : (
//           items.map((item) => (
//             <div
//               key={item.id}
//               className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow"
//             >
//               {editingId === item.id ? (
//                 // Edit Form
//                 <div className="space-y-3">
//                   <input
//                     type="text"
//                     value={formData.name}
//                     onChange={(e) => setFormData({ ...formData, name: e.target.value })}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                     placeholder="Name"
//                   />
//                   <textarea
//                     value={formData.description}
//                     onChange={(e) => setFormData({ ...formData, description: e.target.value })}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                     placeholder="Description"
//                     rows={2}
//                   />
//                   <div className="flex gap-2">
//                     <button
//                       onClick={() => handleUpdate(item.id)}
//                       className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
//                     >
//                       <FaSave /> Save
//                     </button>
//                     <button
//                       onClick={cancelEdit}
//                       className="flex items-center gap-2 px-3 py-1.5 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
//                     >
//                       <FaTimes /> Cancel
//                     </button>
//                   </div>
//                 </div>
//               ) : (
//                 // Display Mode
//                 <div className="flex justify-between items-start">
//                   <div className="flex-1">
//                     <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
//                     {item.description && (
//                       <p className="text-sm text-gray-600 mt-1">{item.description}</p>
//                     )}
//                     <p className="text-xs text-gray-400 mt-2">
//                       Created: {new Date(item.created_at).toLocaleDateString()}
//                     </p>
//                   </div>
//                   <div className="flex gap-2">
//                     <button
//                       onClick={() => startEdit(item)}
//                       className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
//                       title="Edit"
//                     >
//                       <FaEdit />
//                     </button>
//                     <button
//                       onClick={() => handleDelete(item.id, item.name)}
//                       className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
//                       title="Delete"
//                     >
//                       <FaTrash />
//                     </button>
//                   </div>
//                 </div>
//               )}
//             </div>
//           ))
//         )}
//       </div>
//     </div>
//   );
// };

// export default TypeManagement;





import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { typeManagementAPI } from "../../utils/api";
import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes, FaUserPlus, FaUsers } from "react-icons/fa";

const TypeManagement = () => {
  const location = useLocation();
  const isTimeTypes = location.pathname.includes("time-types");
  
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [showAddForm, setShowAddForm] = useState(false);

  // Assignment modal states
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedTypeId, setSelectedTypeId] = useState(null);
  const [selectedTypeName, setSelectedTypeName] = useState("");
  const [employees, setEmployees] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [loadingModal, setLoadingModal] = useState(false);

  const api = isTimeTypes ? {
    getAll: typeManagementAPI.getAllTimeTypes,
    create: typeManagementAPI.createTimeType,
    update: typeManagementAPI.updateTimeType,
    delete: typeManagementAPI.deleteTimeType,
    getAssignments: typeManagementAPI.getTimeTypeAssignments,
    assign: typeManagementAPI.assignEmployeeToTimeType,
    remove: typeManagementAPI.removeEmployeeFromTimeType,
  } : {
    getAll: typeManagementAPI.getAllWorkerTypes,
    create: typeManagementAPI.createWorkerType,
    update: typeManagementAPI.updateWorkerType,
    delete: typeManagementAPI.deleteWorkerType,
    getAssignments: typeManagementAPI.getWorkerTypeAssignments,
    assign: typeManagementAPI.assignEmployeeToWorkerType,
    remove: typeManagementAPI.removeEmployeeFromWorkerType,
  };

  const title = isTimeTypes ? "Time Types" : "Worker Types";
  const placeholder = isTimeTypes ? "e.g., Full Time, Part Time" : "e.g., Permanent, Contract";

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await api.getAll();
      setItems(response.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error(`Failed to fetch ${title.toLowerCase()}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [location.pathname]);

  const handleCreate = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    try {
      await api.create(formData);
      toast.success(`${title.slice(0, -1)} created successfully`);
      setFormData({ name: "", description: "" });
      setShowAddForm(false);
      fetchData();
    } catch (error) {
      const message = error.response?.data?.message || `Failed to create ${title.toLowerCase().slice(0, -1)}`;
      toast.error(message);
    }
  };

  const handleUpdate = async (id) => {
    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    try {
      await api.update(id, formData);
      toast.success(`${title.slice(0, -1)} updated successfully`);
      setEditingId(null);
      setFormData({ name: "", description: "" });
      fetchData();
    } catch (error) {
      const message = error.response?.data?.message || `Failed to update ${title.toLowerCase().slice(0, -1)}`;
      toast.error(message);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?\n\nThis will remove this type from all assigned employees.`)) return;

    try {
      await api.delete(id);
      toast.success(`${title.slice(0, -1)} deleted successfully`);
      fetchData();
    } catch (error) {
      const message = error.response?.data?.message || `Failed to delete ${title.toLowerCase().slice(0, -1)}`;
      toast.error(message);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setFormData({ name: item.name, description: item.description || "" });
    setShowAddForm(false);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setShowAddForm(false);
    setFormData({ name: "", description: "" });
  };

  // ✅ NEW: Assignment Modal Functions
  const openAssignModal = async (typeId, typeName) => {
    setSelectedTypeId(typeId);
    setSelectedTypeName(typeName);
    setShowAssignModal(true);
    setLoadingModal(true);

    try {
      const [employeesRes, assignmentsRes] = await Promise.all([
        typeManagementAPI.getActiveEmployees(),
        api.getAssignments(typeId)
      ]);

      setEmployees(employeesRes.data || []);
      setAssignments(assignmentsRes.data || []);
    } catch (error) {
      console.error("Error loading modal data:", error);
      toast.error("Failed to load employees");
    } finally {
      setLoadingModal(false);
    }
  };

  const handleAssignEmployee = async () => {
    if (!selectedEmployeeId) {
      toast.error("Please select an employee");
      return;
    }

    try {
      setLoadingModal(true);
      await api.assign(selectedTypeId, selectedEmployeeId);
      toast.success("Employee assigned successfully");
      
      // Refresh assignments
      const response = await api.getAssignments(selectedTypeId);
      setAssignments(response.data || []);
      setSelectedEmployeeId("");
    } catch (error) {
      const message = error.response?.data?.message || "Failed to assign employee";
      toast.error(message);
    } finally {
      setLoadingModal(false);
    }
  };

  const handleRemoveAssignment = async (empId, empName) => {
    if (!window.confirm(`Remove ${empName} from ${selectedTypeName}?`)) return;

    try {
      setLoadingModal(true);
      await api.remove(empId);
      toast.success("Assignment removed successfully");
      
      // Refresh assignments
      const response = await api.getAssignments(selectedTypeId);
      setAssignments(response.data || []);
    } catch (error) {
      const message = error.response?.data?.message || "Failed to remove assignment";
      toast.error(message);
    } finally {
      setLoadingModal(false);
    }
  };

  const closeAssignModal = () => {
    setShowAssignModal(false);
    setSelectedTypeId(null);
    setSelectedTypeName("");
    setEmployees([]);
    setAssignments([]);
    setSelectedEmployeeId("");
  };

  // Filter out already assigned employees from dropdown
  const availableEmployees = employees.filter(
    emp => !assignments.some(assigned => assigned.Emp_id === emp.Emp_id)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FaPlus /> Add {title.slice(0, -1)}
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-lg font-semibold mb-4">Add New {title.slice(0, -1)}</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={placeholder}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional description"
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <FaSave /> Save
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              <FaTimes /> Cancel
            </button>
          </div>
        </form>
      )}

      {/* Items List */}
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
            No {title.toLowerCase()} found. Click "Add {title.slice(0, -1)}" to create one.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow"
            >
              {editingId === item.id ? (
                // Edit Form
                <div className="space-y-3">
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Name"
                  />
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Description"
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdate(item.id)}
                      className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      <FaSave /> Save
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="flex items-center gap-2 px-3 py-1.5 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
                    >
                      <FaTimes /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // Display Mode
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
                    {item.description && (
                      <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">
                      Created: {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openAssignModal(item.id, item.name)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="Assign Employees"
                    >
                      <FaUserPlus />
                    </button>
                    <button
                      onClick={() => startEdit(item)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.name)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* ✅ Assignment Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <FaUsers className="text-blue-600" />
                Assign Employees to {selectedTypeName}
              </h2>
              <button
                onClick={closeAssignModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <FaTimes size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1">
              {loadingModal ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <>
                  {/* Assign New Employee */}
                  <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                    <h3 className="font-semibold mb-3">Assign New Employee</h3>
                    <div className="flex gap-2">
                      <select
                        value={selectedEmployeeId}
                        onChange={(e) => setSelectedEmployeeId(e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Employee</option>
                        {availableEmployees.map((emp) => (
                          <option key={emp.Emp_id} value={emp.Emp_id}>
                            {emp.name} ({emp.Emp_id})
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={handleAssignEmployee}
                        disabled={!selectedEmployeeId || loadingModal}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Assign
                      </button>
                    </div>
                    {availableEmployees.length === 0 && (
                      <p className="text-sm text-gray-500 mt-2">
                        All active employees are already assigned to this type
                      </p>
                    )}
                  </div>

                  {/* Currently Assigned Employees */}
                  <div>
                    <h3 className="font-semibold mb-3">
                      Currently Assigned ({assignments.length})
                    </h3>
                    {assignments.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        No employees assigned yet
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {assignments.map((assigned) => (
                          <div
                            key={assigned.Emp_id}
                            className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <div>
                              <p className="font-medium">{assigned.name}</p>
                              <p className="text-sm text-gray-600">{assigned.Emp_id}</p>
                            </div>
                            <button
                              onClick={() => handleRemoveAssignment(assigned.Emp_id, assigned.name)}
                              disabled={loadingModal}
                              className="px-3 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t flex justify-end">
              <button
                onClick={closeAssignModal}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TypeManagement;