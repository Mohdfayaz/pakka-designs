/* New Version */
import React, { useState, useEffect, useMemo } from "react";
import { pakkaAPI } from "../../utils/pakka-api";
import {
  FiUsers,
  FiSearch,
  FiChevronDown,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiCornerDownRight,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

// --- Reusable Components ---
const ProgressBar = ({ percentage }) => {
  const safePercentage = Math.min(Math.max(percentage || 0, 0), 100);
  let barColorClass = "bg-teal-400";
  if (safePercentage > 80) barColorClass = "bg-red-500";
  else if (safePercentage > 50) barColorClass = "bg-amber-400";

  return (
    <div className="w-full bg-gray-200 rounded-full h-2.5">
      <div
        className={`${barColorClass} h-2.5 rounded-full transition-all duration-500`}
        style={{ width: `${safePercentage}%` }}
      ></div>
    </div>
  );
};

const Spinner = () => (
  <div className="flex justify-center items-center py-4">
    <div className="w-6 h-6 border-4 border-gray-200 border-t-teal-500 rounded-full animate-spin"></div>
  </div>
);

// --- Modal Component ---
const DepartmentModal = ({
  isOpen,
  onClose,
  onSubmit,
  department,
  parentDepartments,
  isSubDepartment,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    parentId: "",
  });

  useEffect(() => {
    if (isOpen) {
      if (department) {
        setFormData({
          name: department.name || department.Department || "",
          description: department.description || "",
          parentId: department.parent_id || "",
        });
      } else {
        setFormData({ name: "", description: "", parentId: "" });
      }
    }
  }, [department, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  const modalTitle = department
    ? "Edit Department"
    : isSubDepartment
    ? "Add New Sub-department"
    : "Add New Department";
  const saveButtonText = department ? "Save Changes" : "Save Department";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold mb-6 text-gray-800">{modalTitle}</h2>
        <form onSubmit={handleSubmit}>
          {(isSubDepartment || (department && department.parent_id)) && (
            <div className="mb-4">
              <label
                htmlFor="parentId"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Parent Department
              </label>
              <select
                id="parentId"
                name="parentId"
                value={formData.parentId}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                required
              >
                <option value="">Select a parent...</option>
                {parentDepartments.map((parent) => (
                  <option key={parent.id} value={parent.id}>
                    {parent.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mb-4">
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Department Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              required
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows="3"
              value={formData.description}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            ></textarea>
          </div>
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600"
            >
              {saveButtonText}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

// --- Main Department Component ---
const Department = () => {
  const [departments, setDepartments] = useState([]);
  const [parentDepartments, setParentDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [employeeData, setEmployeeData] = useState({});
  const [expandedDept, setExpandedDept] = useState(null);
  const [sizeFilter, setSizeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name-asc");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentDepartment, setCurrentDepartment] = useState(null);
  const [isCreatingSub, setIsCreatingSub] = useState(false);

  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const deptsData = await pakkaAPI.getAllDepartments();
      const parentsData = await pakkaAPI.getParentDepartments();
      setDepartments(deptsData);
      setParentDepartments(parentsData);
    } catch (err) {
      setError("Failed to load department data.");
      console.error(err);
    } finally {
      setTimeout(() => setIsLoading(false), 300);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleOpenModal = (dept = null, isSub = false) => {
    setCurrentDepartment(dept);
    setIsCreatingSub(isSub);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentDepartment(null);
    setIsCreatingSub(false);
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (currentDepartment) {
        await pakkaAPI.updateDepartment(currentDepartment.id, formData);
      } else {
        const payload = {
          name: formData.name,
          description: formData.description,
        };
        if (isCreatingSub) {
          payload.parentId = formData.parentId;
        }
        await pakkaAPI.createDepartment(payload);
      }
      fetchAllData();
      handleCloseModal();
    } catch (err) {
      console.error("Failed to save department", err);
      alert("Error: Could not save the department.");
    }
  };

  const handleDelete = async (deptId, e) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this department?")) {
      try {
        await pakkaAPI.deleteDepartment(deptId);
        fetchAllData();
      } catch (err) {
        console.error("Failed to delete department", err);
        const errorMessage =
          err.response?.data?.message || "Could not delete the department.";
        alert(errorMessage);
      }
    }
  };

  const getDepartmentName = (dept) => {
    return dept.Department || dept.name || "";
  };

  // ✅ UPDATED: Fetch employees based on parent/child status
  const handleToggleEmployees = async (deptName) => {
    const newExpandedDept = expandedDept === deptName ? null : deptName;
    setExpandedDept(newExpandedDept);

    if (newExpandedDept && !employeeData[deptName]) {
      try {
        const empData = await pakkaAPI.getEmployeesByDepartment(deptName);
        setEmployeeData((prevData) => ({ ...prevData, [deptName]: empData }));
      } catch (err) {
        console.error(`Error fetching employees for ${deptName}:`, err);
        setEmployeeData((prevData) => ({ ...prevData, [deptName]: [] }));
      }
    }
  };

  // ✅ UPDATED: Format full name properly
  const formatFullName = (emp) => {
    if (emp.Full_name) return emp.Full_name;
    if (emp.Display_name) return emp.Display_name;

    const parts = [emp.First_name, emp.Middle_name, emp.Last_name].filter(
      Boolean
    );

    return parts.length > 0 ? parts.join(" ") : "Unnamed Employee";
  };

  const flatAndFilteredDepartments = useMemo(() => {
    const lowerCaseSearchTerm = searchTerm.toLowerCase();

    const parentIdToNameMap = {};
    departments.forEach((p) => {
      const pName = getDepartmentName(p);
      if (p.id && pName) {
        parentIdToNameMap[p.id] = pName;
      }
    });

    const flatList = departments.flatMap((dept) => {
      const deptName = getDepartmentName(dept);
      const mainDept = {
        ...dept,
        isSub: false,
        Department: deptName,
      };

      const subs = (dept.subDepartments || []).map((sub) => {
        const subName = getDepartmentName(sub);
        return {
          ...sub,
          isSub: true,
          Department: subName,
          parentName: parentIdToNameMap[sub.parent_id] || "",
        };
      });

      return [mainDept, ...subs];
    });

    return flatList
      .filter((dept) => {
        const deptName = getDepartmentName(dept);
        if (!deptName) return false;

        const matchesSearch =
          deptName.toLowerCase().includes(lowerCaseSearchTerm) ||
          (dept.parentName &&
            dept.parentName.toLowerCase().includes(lowerCaseSearchTerm));
        return matchesSearch;
      })
      .filter((dept) => {
        const count = dept.employee_count || 0;
        return (
          sizeFilter === "all" ||
          (sizeFilter === "small" && count >= 1 && count <= 5) ||
          (sizeFilter === "medium" && count >= 6 && count <= 15) ||
          (sizeFilter === "large" && count > 15)
        );
      })
      .sort((a, b) => {
        const aName = getDepartmentName(a);
        const bName = getDepartmentName(b);

        switch (sortBy) {
          case "name-asc":
            return aName.localeCompare(bName);
          case "name-desc":
            return bName.localeCompare(aName);
          case "size-asc":
            return (a.employee_count || 0) - (b.employee_count || 0);
          case "size-desc":
            return (b.employee_count || 0) - (a.employee_count || 0);
          default:
            return 0;
        }
      });
  }, [departments, searchTerm, sizeFilter, sortBy]);

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 p-4 bg-white rounded-xl shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 items-center w-full">
            <div className="relative w-full sm:w-1/3">
              <FiSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search departments..."
                className="w-full p-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSizeFilter("all")}
                className={`px-3 py-1 text-sm rounded-full ${
                  sizeFilter === "all"
                    ? "bg-teal-500 text-white"
                    : "bg-gray-200"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setSizeFilter("small")}
                className={`px-3 py-1 text-sm rounded-full ${
                  sizeFilter === "small"
                    ? "bg-teal-500 text-white"
                    : "bg-gray-200"
                }`}
              >
                Small (1-5)
              </button>
              <button
                onClick={() => setSizeFilter("medium")}
                className={`px-3 py-1 text-sm rounded-full ${
                  sizeFilter === "medium"
                    ? "bg-teal-500 text-white"
                    : "bg-gray-200"
                }`}
              >
                Medium (6-15)
              </button>
              <button
                onClick={() => setSizeFilter("large")}
                className={`px-3 py-1 text-sm rounded-full ${
                  sizeFilter === "large"
                    ? "bg-teal-500 text-white"
                    : "bg-gray-200"
                }`}
              >
                Large (15+)
              </button>
            </div>
            <div className="relative">
              <select
                onChange={(e) => setSortBy(e.target.value)}
                value={sortBy}
                className="appearance-none w-full sm:w-auto bg-gray-200 border-none rounded-lg p-2 pr-8 text-sm font-medium text-gray-700 focus:ring-2 focus:ring-teal-500"
              >
                <option value="name-asc">Sort by Name (A-Z)</option>
                <option value="name-desc">Sort by Name (Z-A)</option>
                <option value="size-desc">Sort by Size (High-Low)</option>
                <option value="size-asc">Sort by Size (Low-High)</option>
              </select>
              <FiChevronDown className="absolute top-1/2 right-2.5 -translate-y-1/2 text-gray-500 pointer-events-none" />
            </div>
          </div>

          <div className="flex-shrink-0 flex gap-2">
            <button
              onClick={() => handleOpenModal(null, true)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 transition-colors"
            >
              <FiPlus />
              Add Sub-dept
            </button>
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-4 py-2 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 transition-colors"
            >
              <FiPlus />
              Add Department
            </button>
          </div>
        </div>

        {isLoading ? (
          <Spinner />
        ) : error ? (
          <div className="text-center text-red-500 py-8">{error}</div>
        ) : flatAndFilteredDepartments.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            No departments found
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {flatAndFilteredDepartments.map((dept) => {
              const deptName = getDepartmentName(dept);

              return (
                <motion.div
                  key={dept.id}
                  layout
                  className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg hover:shadow-xl p-6 transition-all duration-300 group"
                >
                  <div className="flex justify-between items-start">
                    <div
                      onClick={() => handleToggleEmployees(deptName)}
                      className="cursor-pointer flex-1 mr-2"
                    >
                      {/* ✅ UPDATED: Show sub-dept name at top, parent name below for sub-departments */}
                      <h2 className="text-xl font-bold text-gray-800 truncate flex items-center">
                        {dept.isSub && (
                          <FiCornerDownRight className="mr-2 text-gray-400" />
                        )}
                        {deptName}
                      </h2>
                      {/* ✅ UPDATED: Show parent name for sub-depts, description for parents */}
                      <p className="text-sm text-gray-500 mb-4 h-10 overflow-hidden">
                        {dept.isSub
                          ? dept.parentName
                          : dept.description || "No description available."}
                      </p>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenModal(dept, dept.isSub);
                        }}
                        className="p-2 text-gray-500 hover:text-blue-500"
                      >
                        <FiEdit />
                      </button>
                      <button
                        onClick={(e) => handleDelete(dept.id, e)}
                        className="p-2 text-gray-500 hover:text-red-500"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                  <div
                    onClick={() => handleToggleEmployees(deptName)}
                    className="cursor-pointer"
                  >
                    <div className="flex justify-between items-center mt-4 border-t border-gray-200 pt-4 text-sm text-gray-600">
                      <p className="flex items-center gap-2">
                        <FiUsers className="text-teal-500" />{" "}
                        {dept.employee_count || 0} Employees
                      </p>
                      <p className="text-sm text-gray-600">N/A</p>
                    </div>
                  </div>

                  {/* ✅ UPDATED: Employee list display */}
                  <AnimatePresence>
                    {expandedDept === deptName && (
                      <motion.div
                        initial={{ height: 0, opacity: 0, marginTop: 0 }}
                        animate={{
                          height: "auto",
                          opacity: 1,
                          marginTop: "1rem",
                        }}
                        exit={{ height: 0, opacity: 0, marginTop: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden border-t border-gray-200"
                      >
                        <div className="pt-4">
                          <h4 className="font-semibold text-sm mb-3 text-gray-700">
                            {dept.isSub
                              ? "Allocated Resources"
                              : "Team Members"}
                          </h4>
                          {!employeeData[deptName] ? (
                            <Spinner />
                          ) : (
                            <ul className="space-y-3">
                              {employeeData[deptName].length > 0 ? (
                                employeeData[deptName].map((emp, index) => {
                                  const percentage =
                                    parseFloat(emp.allocation_percent) || 0;
                                  return (
                                    <li key={`${emp.Emp_id}-${index}`}>
                                      <div className="flex justify-between items-center text-sm mb-1.5">
                                        <span className="font-medium text-gray-700">
                                          {formatFullName(emp)}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                          {emp.Emp_id}
                                        </span>
                                      </div>
                                      {dept.isSub && (
                                        <div className="text-xs text-gray-500">
                                          {emp.Department && (
                                            <span>Dept: {emp.Department}</span>
                                          )}
                                        </div>
                                      )}
                                    </li>
                                  );
                                })
                              ) : (
                                <p className="text-sm text-gray-500">
                                  No employees found.
                                </p>
                              )}
                            </ul>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <DepartmentModal
            isOpen={isModalOpen}
            onClose={handleCloseModal}
            onSubmit={handleFormSubmit}
            department={currentDepartment}
            parentDepartments={parentDepartments}
            isSubDepartment={isCreatingSub}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Department;
