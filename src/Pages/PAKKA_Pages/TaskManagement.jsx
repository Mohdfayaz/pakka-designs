import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

// --- Constants ---
const API_BASE_URL = "/api";
const TASK_SETTINGS_URL = `${API_BASE_URL}/task-settings`;

// --- API Configuration (Kept updateTaskDescription, but it's no longer used in the component) ---
const taskAPI = {
    // CONFIG APIs
    getTaskStatuses: async () => {
        const response = await fetch(`${TASK_SETTINGS_URL}/statuses`);
        return response.json();
    },

    getCurrentProject: async (projectId) => {
        if (!projectId) {
            return { msg_type: "success", data: { project_id: null, project_name: "No Project Available" } };
        }
        const response = await fetch(`${TASK_SETTINGS_URL}/project/${projectId}`);
        return response.json();
    },

    // Task APIs
    createTask: async (taskData) => {
        const response = await fetch(`${TASK_SETTINGS_URL}/create`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(taskData) });
        return response.json();
    },
    // FIX 1: Pass projectId as query parameter
    getAllTasks: async (projectId) => {
        const url = projectId ? `${TASK_SETTINGS_URL}/all?projectId=${projectId}` : `${TASK_SETTINGS_URL}/all`;
        console.log(`[API] Fetching tasks from: ${url}`);
        const response = await fetch(url);
        return response.json();
    },
    getTaskById: async (taskId) => {
        const response = await fetch(`${TASK_SETTINGS_URL}/${taskId}`);
        return response.json();
    },
    updateTaskStatus: async (taskId, newStatus) => {
        const response = await fetch(`${TASK_SETTINGS_URL}/${taskId}/status`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ newStatus }) });
        return response.json();
    },
    // *** NEW API METHOD: To update task description (KEPT FOR COMPLETENESS, BUT REMOVED CALLS) ***
    updateTaskDescription: async (taskId, newDescription) => {
        // Placeholder for real API call
        console.log(`[API] Updating Task ${taskId} description to: ${newDescription.substring(0, 50)}...`);
        // Mock success response
        return { msg_type: "success", data: { taskId: taskId, newDescription: newDescription } };
        // const response = await fetch(`${TASK_SETTINGS_URL}/${taskId}/description`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ newDescription }) });
        // return response.json();
    },
    assignEmployeeToTask: async (taskId, empId) => {
        const response = await fetch(`${TASK_SETTINGS_URL}/${taskId}/assign`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ empId }) });
        return response.json();
    },
    removeEmployeeFromTask: async (taskId, empId) => {
        const response = await fetch(`${TASK_SETTINGS_URL}/${taskId}/remove/${empId}`, { method: "DELETE" });
        return response.json();
    },

    // Employee List API
    getProjectAssignedEmployees: async (projectId) => {
        if (!projectId) {
            return { msg_type: "error", msg: "Project ID is null", assignedEmployees: [] };
        }
        const response = await fetch(
            `${TASK_SETTINGS_URL}/project/${projectId}/assigned-employees`
        );
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return response.json();
    },
};

// --- Employee Assignment Table Component (Unchanged) ---
const EmployeeAssignmentTable = ({
    filteredEmployees,
    toggleAssignment,
    handleEmployeeClick,
}) => {
    return (
        <motion.div
            className="overflow-hidden rounded-xl border border-gray-200"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
        >
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                        <tr>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                Employee
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                Job Title
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                Department
                            </th>
                            <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                                Action
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                        <AnimatePresence mode="popLayout">
                            {filteredEmployees.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-sm text-gray-500">
                                        No assigned employees match your search
                                    </td>
                                </tr>
                            ) : (
                                filteredEmployees.map((empDetail, idx) => (
                                    <motion.tr
                                        key={empDetail.emp_id}
                                        onClick={() => handleEmployeeClick(empDetail)}
                                        initial={{ opacity: 0, x: -20, }}
                                        animate={{ opacity: 1, x: 0, }}
                                        exit={{ opacity: 0, x: 20, }}
                                        transition={{ delay: idx * 0.05, }}
                                        whileHover={{ backgroundColor: "rgb(238, 242, 255)", }}
                                        className="cursor-pointer transition-all duration-200"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                                                    {(empDetail.emp_name || empDetail.name || 'NN')
                                                        .split(" ")
                                                        .map((n) => n[0])
                                                        .join("")
                                                        .toUpperCase()
                                                        .slice(0, 2)}
                                                </div>
                                                <span className="text-sm font-semibold text-gray-900">
                                                    {empDetail.emp_name || empDetail.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {empDetail.job_title}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {empDetail.department}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <motion.button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleAssignment(empDetail.emp_name || empDetail.name);
                                                }}
                                                whileHover={{ scale: 1.05, }}
                                                whileTap={{ scale: 0.95, }}
                                                className="px-3 py-1 text-xs font-semibold bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition"
                                            >
                                                Remove
                                            </motion.button>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>
        </motion.div>
    );
};

// --- Main TaskManagement Component ---
export default function TaskManagement({ projectId }) {
    const [detailTab, setDetailTab] = useState("Summary");
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [employeeSearchTerm, setEmployeeSearchTerm] = useState("");
    
    const [projectResourceList, setProjectResourceList] = useState([]);
    
    const [showAssignEmployeeModal, setShowAssignEmployeeModal] = useState(false);
    const [allEmployeeSearchTerm, setAllEmployeeSearchTerm] = useState("");

    const [taskStatuses, setTaskStatuses] = useState([]);
    const [currentProject, setCurrentProject] = useState({
        // Use projectId prop as initial ID if available
        id: projectId || 1, 
        name: "Loading Project...",
    });

    const [tasks, setTasks] = useState([]);
    const [selectedTaskId, setSelectedTaskId] = useState(null);
    const [taskSearchTerm, setTaskSearchTerm] = useState("");
    const [showAddTaskModal, setShowAddTaskModal] = useState(false);
    // *** REMOVED: isEditingDescription, currentDescriptionEdit ***


    const [newTask, setNewTask] = useState({
        taskName: "",
        taskCode: "",
        status: "",
        description: "",
    });

    // Memoized state for employee occupancy across OTHER tasks
    const occupiedTaskEmployees = useMemo(() => {
        const occupied = new Set();
        (tasks || []).forEach((task) => {
            if (task.id !== selectedTaskId) {
                // Ensure we handle both 'name' and 'emp_name' if necessary, but backend only returns 'name' now
                (task.employees || []).forEach((empName) => occupied.add(empName)); 
            }
        });
        return occupied;
    }, [tasks, selectedTaskId]);

    // 1. Fetch Task Statuses (Unchanged)
    useEffect(() => {
        const fetchStatuses = async () => {
             try {
                 const statusResult = await taskAPI.getTaskStatuses();
                 if (statusResult.msg_type === "success" && Array.isArray(statusResult.data)) {
                     const fetchedStatuses = statusResult.data;
                     setTaskStatuses(fetchedStatuses);
                     if (fetchedStatuses.length > 0) {
                         setNewTask((p) => ({ ...p, status: fetchedStatuses[0] || "" }));
                     }
                 } else {
                     console.error("Failed to fetch task statuses:", statusResult.msg);
                     setTaskStatuses(["Error Loading"]);
                 }
             } catch (error) {
                 console.error("Error fetching task statuses:", error);
                 setTaskStatuses(["Error Loading"]);
             }
        };
        fetchStatuses();
    }, []);

    // 3. Fetch current Project Name (Unchanged)
    useEffect(() => {
        const effectiveProjectId = projectId || currentProject.id;
        const fetchProjectName = async () => {
            if (!effectiveProjectId) {
                setCurrentProject({ id: null, name: "Loading Project..." });
                return;
            }

            try {
                const projectResult = await taskAPI.getCurrentProject(effectiveProjectId);

                if (projectResult.msg_type === "success" && projectResult.data) {
                    const name = projectResult.data.name || projectResult.data.projectName || projectResult.data.project_name;
                    const id = projectResult.data.project_id || effectiveProjectId;

                    setCurrentProject({
                        id: id,
                        name: name,
                    });
                } else {
                    setCurrentProject((p) => ({ ...p, name: "Project Not Found" }));
                }
            } catch (error) {
                console.error("Error fetching current project:", error);
                setCurrentProject((p) => ({ ...p, name: "Failed to load project" }));
            }
        };

        fetchProjectName();
    }, [projectId]); 

    // FIX 2 & 3: Fetch tasks filtered by project ID (Unchanged)
    useEffect(() => {
        const effectiveProjectId = projectId || currentProject.id;
        if (!effectiveProjectId) return; // Wait until project ID is determined

        const fetchTasks = async () => {
            try {
                // Pass the project ID to the updated API call
                const result = await taskAPI.getAllTasks(effectiveProjectId); 
                
                if (result.msg_type === "success" && Array.isArray(result.data)) {
                    const transformedTasks = result.data.map((task) => ({
                        id: task.Task_id || task.id,
                        policyName: task.policyName || task.Task_name,
                        code: task.code || task.Task_code,
                        status: task.status || task.Task_status,
                        // FIX: Ensure description is correctly initialized with data or an empty string
                        description: task.description || task.Task_description || "", 
                        employees: [],
                        versions: [],
                        projectId: task.Project_id,
                    }));
                    setTasks(transformedTasks);
                    
                    // Select the first task if none is currently selected
                    if (transformedTasks.length > 0 && !selectedTaskId) {
                        setSelectedTaskId(transformedTasks[0].id);
                    }
                } else {
                    // If no tasks are returned, clear the list and selected ID
                    setTasks([]);
                    setSelectedTaskId(null);
                    console.log(`No tasks found for project ID ${effectiveProjectId}.`);
                }
            } catch (error) {
                console.error("[FETCH] Error fetching tasks:", error);
                setTasks([]);
                setSelectedTaskId(null);
            }
        };
        fetchTasks();
    }, [currentProject.id, projectId]); 

    // 4. Fetch project-assigned employees (Unchanged)
    useEffect(() => {
        const fetchProjectResources = async () => {
            const effectiveProjectId = projectId || currentProject.id;

            if (!effectiveProjectId) {
                setProjectResourceList([]);
                return;
            }

            try {
                const result = await taskAPI.getProjectAssignedEmployees(effectiveProjectId);

                // Check for the 'assignedEmployees' key OR the 'data' key (for robustness)
                const employeeArray = result.assignedEmployees || result.data;

                if (result.msg_type === "success" && Array.isArray(employeeArray)) {
                    // Filter out any completely null/undefined array items right here
                    const cleanList = employeeArray.filter(emp => !!emp && (emp.emp_name || emp.name));
                    
                    // Ensure the returned objects have the required keys
                    const formattedEmployees = cleanList.map(emp => ({
                        id: emp.emp_id,
                        emp_id: emp.emp_id,
                        name: emp.emp_name,
                        emp_name: emp.emp_name,
                        job_title: emp.job_title || 'N/A',
                        department: emp.department || 'N/A',
                        reporting_manager: emp.reporting_manager || "N/A",
                        location: emp.location || "N/A",
                    }));

                    setProjectResourceList(formattedEmployees); 

                } else {
                    setProjectResourceList([]);
                    console.warn(
                        "No resources found for the current project or API data structure error:",
                        result.msg || "Data array missing in successful response." 
                    );
                }
            } catch (error) {
                console.error("[FETCH] Error fetching project resources:", error);
                setProjectResourceList([]);
            }
        };
        fetchProjectResources();
    }, [projectId, currentProject.id]); 

    // 5. Fetch detailed task data when a task is selected
    useEffect(() => {
        if (selectedTaskId) {
            const fetchTaskDetails = async () => {
                try {
                    const result = await taskAPI.getTaskById(selectedTaskId);
                    if (result.msg_type === "success" && result.data) {
                        setTasks((prevTasks) =>
                            prevTasks.map((task) =>
                                task.id === selectedTaskId
                                    ? {
                                          ...task,
                                          employees: result.data.employees?.map((emp) => emp.name || emp.emp_name) || [],
                                          status: result.data.Task_status || task.status,
                                          // FIX: Use the actual description from the detail API call
                                          description: result.data.Task_description || result.data.description || task.description,
                                      }
                                    : task
                            )
                        );
                        // *** REMOVED: setCurrentDescriptionEdit(result.data.Task_description || result.data.description || ""); ***
                    }
                } catch (error) {
                    console.error("[FETCH] Error fetching task details:", error);
                }
            };
            fetchTaskDetails();
            // *** REMOVED: setIsEditingDescription(false); ***
        }
    }, [selectedTaskId]);

    // --- General Handlers (Unchanged) ---
    const selectedItem = useMemo(() => {
        return tasks.find((t) => t.id === selectedTaskId);
    }, [tasks, selectedTaskId]);

    const currentSelectedItemName = selectedItem ? selectedItem.policyName : "N/A";
    const currentSelectedItemId = selectedItem?.id;
    const currentAssignedEmployees = selectedItem?.employees || [];
    // FIX: Ensure description is always ready from selectedItem
    const currentTaskDescription = selectedItem?.description || ""; 

    const filteredTasks = tasks.filter(
        (t) =>
            t.policyName.toLowerCase().includes(taskSearchTerm.toLowerCase()) ||
            t.code.toLowerCase().includes(taskSearchTerm.toLowerCase())
    );

    const selectTask = (id) => {
        setSelectedTaskId(id);
        setDetailTab("Summary");
        setSelectedEmployee(null);
        setEmployeeSearchTerm("");
    };

    // Filters project resources to show ONLY those assigned to the current task
    const employeesInCurrentItem = (projectResourceList || []).filter((empDetail) => {
        if (!empDetail) return false;
        const empName = empDetail.emp_name || empDetail.name;
        return currentAssignedEmployees.includes(empName);
    });

    // Filtered list of employees assigned to the current task
    const filteredEmployees =
        employeesInCurrentItem.filter((empDetail) => {
            if (!empDetail) return false;
            const empName = empDetail.name || empDetail.emp_name || '';
            const safeSearchTerm = employeeSearchTerm || '';
            return empName.toLowerCase().includes(safeSearchTerm.toLowerCase());
        }) || [];


    // Filtered list of ALL project resources (used in the assignment modal)
    const filteredAllEmployees = (projectResourceList || []).filter((empDetail) => {
        if (!empDetail) return false;

        const empName = empDetail.name || empDetail.emp_name || '';
        const safeSearchTerm = allEmployeeSearchTerm || '';
        return empName.toLowerCase().includes(safeSearchTerm.toLowerCase());
    });

    const handleEmployeeClick = (empDetail) => {
        setSelectedEmployee(empDetail);
        setDetailTab("Employees");
    };

    // *** REMOVED: handleSaveDescription function ***
    // --------------------------------------------------------

    const handleAddTask = async (e) => {
        e.preventDefault();
        const effectiveProjectId = projectId || currentProject.id;

        if (!newTask.taskName || !effectiveProjectId) {
            alert("Task Name and Project ID are required.");
            return;
        }

        try {
            const taskCode =
                newTask.taskCode ||
                newTask.taskName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 3) + Math.floor(100 + Math.random() * 900);

            const taskData = {
                taskName: newTask.taskName,
                taskCode: taskCode,
                status: newTask.status,
                description: newTask.description,
                projectId: effectiveProjectId,
            };

            const result = await taskAPI.createTask(taskData);

            if (result.msg_type === "success" && result.data && result.data.taskId) {
                const newItem = {
                    id: result.data.taskId,
                    policyName: taskData.taskName,
                    code: taskData.taskCode,
                    employees: [],
                    status: taskData.status,
                    description: taskData.description,
                    versions: [],
                    projectId: effectiveProjectId,
                };

                // Add new task to the local list and ensure we only keep tasks for the current project
                setTasks((prev) => {
                    const updatedTasks = [newItem, ...prev.filter(t => t.projectId === effectiveProjectId)];
                    return updatedTasks;
                });

                alert("Task created successfully!");

                setShowAddTaskModal(false);
                setNewTask({
                    taskName: "",
                    taskCode: "",
                    status: taskStatuses[0] || "",
                    description: "",
                });
                setSelectedTaskId(newItem.id);
            } else {
                alert(
                    result.msg ||
                    "Error creating task. Check the network/backend response for details."
                );
                console.error("API Error Response:", result);
            }
        } catch (error) {
            console.error("Network or component error creating task:", error);
            alert(
                "Failed to create task. Please ensure the backend is running and reachable."
            );
        }
    };

    const handleStatusChange = async (e) => {
        const newStatus = e.target.value;
        const taskId = selectedItem.id;
        const oldStatus = selectedItem.status;

        // Optimistic UI Update
        setTasks((prevTasks) =>
            prevTasks.map((task) =>
                task.id === taskId ? { ...task, status: newStatus } : task
            )
        );

        // API Call to persist status change
        try {
            const result = await taskAPI.updateTaskStatus(taskId, newStatus);
            if (result.msg_type !== "success") {
                alert(
                    result.msg ||
                    "Failed to update task status on server. Reverting change."
                );
                // Revert state on failure
                setTasks((prevTasks) =>
                    prevTasks.map((task) =>
                        task.id === taskId
                            ? { ...task, status: oldStatus }
                            : task
                    )
                );
            } else {
                console.log(
                    `[API] Status update for Task ${taskId} to ${newStatus} succeeded.`
                );
            }
        } catch (error) {
            console.error("Failed to update status on backend:", error);
            alert("Failed to update task status. Check backend connection.");
        }
    };

    // --- Assignment Logic (Unchanged) ---
    const toggleAssignment = async (employeeName) => {
        if (!currentSelectedItemId) return;

        const employee = projectResourceList.find(
            (emp) => (emp.name || emp.emp_name) === employeeName
        );
        if (!employee) {
            console.error(
                "Employee not found in project resource list:",
                employeeName
            );
            return;
        }

        const empId = employee.emp_id || employee.id;
        const isCurrentlyAssigned = currentAssignedEmployees.includes(employeeName);

        // Optimistic UI update before API call
        setTasks((prevTasks) =>
            prevTasks.map((task) =>
                task.id === currentSelectedItemId
                    ? {
                          ...task,
                          employees: isCurrentlyAssigned
                              ? task.employees.filter((name) => name !== employeeName)
                              : [...task.employees, employeeName],
                      }
                    : task
            )
        );

        try {
            if (isCurrentlyAssigned) {
                const result = await taskAPI.removeEmployeeFromTask(
                    currentSelectedItemId,
                    empId
                );
                if (result.msg_type !== "success") {
                    alert(result.msg || "Error removing employee from task. Reverting change.");
                    setTasks((prevTasks) =>
                        prevTasks.map((task) =>
                            task.id === currentSelectedItemId
                                ? { ...task, employees: [...task.employees, employeeName] }
                                : task
                        )
                    );
                }
            } else {
                const result = await taskAPI.assignEmployeeToTask(
                    currentSelectedItemId,
                    empId
                );
                if (result.msg_type === "success") {
                    setShowAssignEmployeeModal(false);
                } else {
                    alert(
                        result.msg ||
                        "Error assigning employee to task. They might be already assigned."
                    );
                    setTasks((prevTasks) =>
                        prevTasks.map((task) =>
                            task.id === currentSelectedItemId
                                ? {
                                      ...task,
                                      employees: task.employees.filter(
                                          (name) => name !== employeeName
                                      ),
                                  }
                                : task
                        )
                    );
                }
            }
        } catch (error) {
            console.error("Error toggling assignment:", error);
            alert(
                "Failed to update assignment. Please try again or check backend connection."
            );
        }
    };


    // --- JSX Rendering (Updated Summary Tab) ---
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
            {/* HEADER SECTION (Unchanged) */}
            <motion.div
                className="bg-white/80 backdrop-blur-xl shadow-xl border-b border-white/20 sticky top-0 z-40"
                initial={{ opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
            >
                <div className="max-w-7xl mx-auto px-6 py-6">
                    <h2 className="text-xl font-medium text-gray-500 mb-1">
                        Project:{" "}
                        <span className="font-semibold text-indigo-600">
                            {currentProject.name || "Loading Project..."}
                        </span>
                    </h2>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center justify-between">
                        <span>Task Management</span>
                        <motion.button
                            onClick={() => setShowAddTaskModal(true)}
                            whileHover={{ scale: 1.05, rotate: 1 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-gradient-to-r from-green-600 to-indigo-600 text-white px-6 py-3 rounded-xl shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 transition-all duration-300 font-semibold flex items-center gap-2"
                        >
                            <span className="text-xl">+</span>
                            Add Task for Project
                        </motion.button>
                    </h1>
                </div>
            </motion.div>

            {/* MAIN CONTENT LAYOUT (Unchanged structure) */}
            <main className="max-w-7xl mx-auto px-6 py-8 relative z-10">
                <motion.div
                    key="tasks"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    transition={{ duration: 0.6 }}
                    className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden"
                >
                    <div className="grid grid-cols-12 gap-0">
                        {/* LEFT SIDEBAR (Task List) - Unchanged */}
                        <motion.aside
                            className="col-span-12 md:col-span-4 lg:col-span-3 border-r border-gray-200/50 p-6 bg-gradient-to-b from-gray-50/50 to-white/30"
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            {/* Search Bar */}
                            <div className="mb-6">
                                <motion.div className="relative" whileHover={{ scale: 1.02 }}>
                                    <input
                                        type="text"
                                        placeholder="Search tasks..."
                                        value={taskSearchTerm}
                                        onChange={(e) => setTaskSearchTerm(e.target.value)}
                                        className="w-full px-4 py-3 pl-10 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:border-transparent outline-none bg-white/80 backdrop-blur-sm transition-all duration-300 placeholder-gray-400"
                                    />
                                    <svg
                                        className="absolute left-3 top-3.5 w-5 h-5 text-gray-400"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                        />
                                    </svg>
                                </motion.div>
                            </div>

                            {/* Task List Items */}
                            <motion.div className="space-y-3">
                                <AnimatePresence mode="popLayout">
                                    {filteredTasks.length === 0 ? (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="text-center py-12"
                                        >
                                            <p className="text-sm text-gray-500 font-medium mb-2">
                                                No tasks created yet
                                            </p>
                                        </motion.div>
                                    ) : (
                                        filteredTasks.map((task, idx) => {
                                            const active = selectedTaskId === task.id;
                                            const statusColor =
                                                task.status === "Completed"
                                                    ? "text-green-600"
                                                    : task.status === "In Progress"
                                                          ? "text-indigo-600"
                                                          : "text-red-500";
                                            return (
                                                <motion.button
                                                    key={task.id}
                                                    onClick={() => selectTask(task.id)}
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: 20 }}
                                                    transition={{ delay: idx * 0.05 }}
                                                    whileHover={{ scale: 1.02, x: 4 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    className={`w-full text-left p-4 rounded-xl flex flex-col justify-between transition-all duration-300 ${
                                                        active
                                                            ? "bg-gradient-to-r from-green-50 to-indigo-50 border-l-4 border-green-600 shadow-md"
                                                            : "hover:bg-white/80 hover:shadow-sm border-l-4 border-transparent"
                                                    }`}
                                                >
                                                    <div className="flex justify-between items-start mb-1">
                                                        <div className="font-semibold text-gray-900 truncate pr-2">
                                                            {task.policyName}
                                                        </div>
                                                        <div className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full flex-shrink-0">
                                                            {task.code}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <div
                                                            className={`text-sm font-semibold ${statusColor}`}
                                                        >
                                                            {task.status}
                                                        </div>
                                                        <div className="text-right ml-3">
                                                            <div className="text-lg font-bold text-green-600">
                                                                {task.employees?.length || 0}
                                                            </div>
                                                            <div className="text-xs text-gray-500">staff</div>
                                                        </div>
                                                    </div>
                                                </motion.button>
                                            );
                                        })
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </motion.aside>

                        {/* RIGHT CONTENT (Task Details) */}
                        <section className="col-span-12 md:col-span-8 lg:col-span-9 p-8">
                            {selectedTaskId && selectedItem ? (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.3 }}
                                >
                                    {/* Task Title and Code (Unchanged) */}
                                    <div className="mb-6">
                                        <motion.h3
                                            className="text-3xl font-bold text-gray-900 mb-2"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                        >
                                            {selectedItem.policyName}
                                        </motion.h3>
                                        <motion.div
                                            className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-semibold"
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: 0.1 }}
                                        >
                                            {selectedItem.code}
                                        </motion.div>
                                    </div>

                                    {/* Detail Tabs (Unchanged) */}
                                    <div className="mb-6">
                                        <nav className="flex items-center justify-between border-b-2 border-gray-100">
                                            <div className="flex space-x-8">
                                                {["Summary", "Employees", "Track Off Versions"].map(
                                                    (tab) => (
                                                        <motion.button
                                                            key={tab}
                                                            onClick={() => {
                                                                setDetailTab(tab);
                                                                setSelectedEmployee(null);
                                                                setEmployeeSearchTerm("");
                                                            }}
                                                            whileHover={{ y: -2 }}
                                                            className={`pb-3 px-2 text-sm font-bold transition-all duration-300 relative ${
                                                                detailTab === tab
                                                                    ? "text-green-600"
                                                                    : "text-gray-500 hover:text-green-600"
                                                            }`}
                                                        >
                                                            {tab}
                                                            {detailTab === tab && (
                                                                <motion.div
                                                                    layoutId="detailTabIndicator"
                                                                    className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-green-600 to-indigo-600 rounded-full"
                                                                    transition={{
                                                                        type: "spring",
                                                                        bounce: 0.2,
                                                                        duration: 0.6,
                                                                    }}
                                                                />
                                                            )}
                                                        </motion.button>
                                                    )
                                                )}
                                            </div>
                                            {detailTab === "Employees" && (
                                                <motion.button
                                                    onClick={() => setShowAssignEmployeeModal(true)}
                                                    whileHover={{ scale: 1.03 }}
                                                    whileTap={{ scale: 0.97 }}
                                                    className="px-4 py-2 text-sm font-semibold bg-green-500 text-white rounded-lg shadow-md hover:bg-green-600 transition-colors flex items-center gap-1"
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
                                                            strokeWidth={2}
                                                            d="M12 4v16m8-8H4"
                                                        />
                                                    </svg>
                                                    Assign Staff
                                                </motion.button>
                                            )}
                                        </nav>
                                    </div>

                                    <AnimatePresence mode="wait">
                                        {/* TASK SUMMARY TAB (UPDATED: REMOVED EDIT FUNCTIONALITY) */}
                                        {detailTab === "Summary" && (
                                            <motion.div
                                                key="task-summary"
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -20 }}
                                                transition={{ duration: 0.4 }}
                                            >
                                                <div className="space-y-6">
                                                    {/* Task Details Section */}
                                                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                                                        <div className="text-xs font-bold text-gray-400 tracking-wider mb-4 border-b pb-2 flex justify-between items-center">
                                                            TASK DETAILS
                                                        </div>
                                                        <div className="space-y-4">
                                                            <div className="flex justify-between items-center">
                                                                <span className="text-sm font-medium text-gray-500">
                                                                    Status:
                                                                </span>
                                                                <span
                                                                    className={`text-base font-bold ${
                                                                        selectedItem.status === "Completed"
                                                                            ? "text-green-600"
                                                                            : "text-indigo-600"
                                                                    }`}
                                                                >
                                                                    {selectedItem.status}
                                                                </span>
                                                            </div>

                                                            {/* TASK DESCRIPTION SECTION (STATIC DISPLAY) */}
                                                            <div>
                                                                <span className="text-sm font-medium text-gray-500 block mb-2">
                                                                    Description:
                                                                </span>
                                                                
                                                                <p 
                                                                    className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 whitespace-pre-wrap"
                                                                >
                                                                    {/* REQUIREMENT: Display the Task Description */}
                                                                    {currentTaskDescription || "No description provided."}
                                                                </p>
                                                            </div>
                                                            {/* END TASK DESCRIPTION SECTION */}
                                                            
                                                            <div className="pt-2">
                                                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                                                    Manage Status
                                                                </label>
                                                                <select
                                                                    value={selectedItem.status}
                                                                    onChange={handleStatusChange}
                                                                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all text-sm"
                                                                >
                                                                    {taskStatuses.map((status) => (
                                                                        <option key={status} value={status}>
                                                                            {status}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Assigned Staff Overview Section (Unchanged) */}
                                                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                                                        <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                                            <div className="w-1 h-4 bg-purple-600 rounded-full" />{" "}
                                                            ASSIGNED STAFF ({selectedItem.employees.length})
                                                        </div>
                                                        {selectedItem.employees.length > 0 ? (
                                                            <div className="flex flex-wrap gap-3">
                                                                {employeesInCurrentItem
                                                                    .slice(0, 10)
                                                                    .map((emp) => (
                                                                        <div
                                                                            key={emp.emp_id}
                                                                            className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-full text-sm font-medium border border-gray-200 shadow-sm cursor-pointer hover:bg-green-50 transition"
                                                                            onClick={() => handleEmployeeClick(emp)}
                                                                        >
                                                                            <div className="w-6 h-6 bg-green-500 rounded-full text-white flex items-center justify-center text-xs">
                                                                                {(emp.name || emp.emp_name || 'NN')
                                                                                    .split(" ")
                                                                                    .map((n) => n[0])
                                                                                    .join("")
                                                                                    .toUpperCase()
                                                                                    .slice(0, 2)}
                                                                            </div>
                                                                            {emp.name || emp.emp_name}
                                                                        </div>
                                                                    ))}
                                                                {selectedItem.employees.length > 10 && (
                                                                    <div className="flex items-center px-3 py-2 bg-white rounded-full text-sm font-medium border border-gray-200 shadow-sm text-gray-500">
                                                                        +{selectedItem.employees.length - 10} more...
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <p className="text-sm text-gray-500 italic">
                                                                No staff assigned yet. Click "Employees" tab to
                                                                assign.
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}

                                        {/* EMPLOYEES TAB (Task) - Unchanged */}
                                        {detailTab === "Employees" && selectedTaskId && (
                                            <motion.div
                                                key="employees-task"
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -20 }}
                                                transition={{ duration: 0.4 }}
                                            >
                                                {selectedEmployee ? (
                                                    <motion.div
                                                        className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-200/50 shadow-lg"
                                                        initial={{ opacity: 0, scale: 0.95 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                    >
                                                        {/* Individual Employee Detail View */}
                                                        <div className="flex items-center justify-between mb-6">
                                                            <h4 className="text-2xl font-bold text-gray-900">
                                                                {selectedEmployee.name || selectedEmployee.emp_name}
                                                            </h4>
                                                            <motion.button
                                                                onClick={() => setSelectedEmployee(null)}
                                                                whileHover={{ scale: 1.05 }}
                                                                whileTap={{ scale: 0.95 }}
                                                                className="text-sm text-green-600 hover:text-green-800 font-semibold flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-green-50 transition"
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
                                                                        strokeWidth={2}
                                                                        d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                                                    />
                                                                </svg>
                                                                Back to list
                                                            </motion.button>
                                                        </div>
                                                        <div className="space-y-6">
                                                            {/* Assigned Task Details */}
                                                            <div>
                                                                <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                                                    <div className="w-1 h-4 bg-green-600 rounded-full" />
                                                                    ASSIGNED TASK
                                                                </div>
                                                                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                                                                    <div className="font-bold text-lg text-gray-900 mb-4">
                                                                        {selectedItem.policyName}
                                                                    </div>
                                                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                                                        <div>
                                                                            <span className="text-gray-500 font-medium">
                                                                                Code:
                                                                            </span>{" "}
                                                                            <span className="font-bold text-gray-900">
                                                                                {selectedItem.code}
                                                                            </span>
                                                                        </div>
                                                                        <div>
                                                                            <span className="text-gray-500 font-medium">
                                                                                Status:
                                                                            </span>{" "}
                                                                            <span
                                                                                className={`font-bold ${
                                                                                    selectedItem.status === "Completed"
                                                                                        ? "text-green-600"
                                                                                        : "text-indigo-600"
                                                                                }`}
                                                                            >
                                                                                {selectedItem.status}
                                                                            </span>
                                                                        </div>
                                                                        <div className="col-span-2">
                                                                            <span className="text-gray-500 font-medium">
                                                                                Description Snippet:
                                                                            </span>
                                                                            <p className="text-gray-700 mt-1 truncate">
                                                                                {selectedItem.description.substring(
                                                                                    0,
                                                                                    100
                                                                                )}
                                                                                ...
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            {/* Employee Details */}
                                                            <div>
                                                                <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                                                    <div className="w-1 h-4 bg-indigo-600 rounded-full" />
                                                                    EMPLOYEE DETAILS
                                                                </div>
                                                                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                                                        <div>
                                                                            <span className="text-gray-500 font-medium">
                                                                                Job Title:
                                                                            </span>{" "}
                                                                            <span className="font-bold text-gray-900">
                                                                                {selectedEmployee.job_title}
                                                                            </span>
                                                                        </div>
                                                                        <div>
                                                                            <span className="text-gray-500 font-medium">
                                                                                Department:
                                                                            </span>{" "}
                                                                            <span className="font-bold text-gray-900">
                                                                                {selectedEmployee.department}
                                                                            </span>
                                                                        </div>
                                                                        <div>
                                                                            <span className="text-gray-500 font-medium">
                                                                                Reports To:
                                                                            </span>{" "}
                                                                            <span className="font-bold text-gray-900">
                                                                                {selectedEmployee.reporting_manager}
                                                                            </span>
                                                                        </div>
                                                                        <div>
                                                                            <span className="text-gray-500 font-medium">
                                                                                Location:
                                                                            </span>{" "}
                                                                            <span className="font-bold text-gray-900">
                                                                                {selectedEmployee.location}
                                                                            </span>
                                                                        </div>
                                                                        <div className="sm:col-span-2">
                                                                            <span className="text-gray-500 font-medium">
                                                                                Employee ID:
                                                                            </span>{" "}
                                                                            <span className="font-bold text-gray-900">
                                                                                {selectedEmployee.emp_id || selectedEmployee.id}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                ) : (
                                                    /* Assigned Employee List View (Task) */
                                                    <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200/50 shadow-lg">
                                                        {currentAssignedEmployees.length === 0 ? (
                                                            <div className="text-center py-12">
                                                                <p className="text-sm text-gray-500 font-medium">
                                                                    No employees assigned to this task yet. Click
                                                                    'Assign Staff' to add employees.
                                                                </p>
                                                            </div>
                                                        ) : (
                                                            <div>
                                                                {/* Header with Search */}
                                                                <div className="flex items-center justify-between mb-6">
                                                                    <h4 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                                                        <span>Assigned Employees</span>
                                                                        <span className="text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                                                                            {filteredEmployees.length} of{" "}
                                                                            {employeesInCurrentItem.length}
                                                                        </span>
                                                                    </h4>
                                                                    <motion.div
                                                                        className="relative"
                                                                        initial={{ opacity: 0, x: 20 }}
                                                                        animate={{ opacity: 1, x: 0 }}
                                                                        whileHover={{ scale: 1.02 }}
                                                                    >
                                                                        <input
                                                                            type="text"
                                                                            placeholder="Search assigned employees..."
                                                                            value={employeeSearchTerm}
                                                                            onChange={(e) =>
                                                                                setEmployeeSearchTerm(e.target.value)
                                                                            }
                                                                            className="w-64 px-4 py-2 pl-10 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-transparent outline-none bg-white transition-all duration-300 placeholder-gray-400 text-sm"
                                                                        />
                                                                        <svg
                                                                            className="absolute left-3 top-2.5 w-4 h-4 text-gray-400"
                                                                            fill="none"
                                                                            stroke="currentColor"
                                                                            viewBox="0 0 24 24"
                                                                        >
                                                                            <path
                                                                                strokeLinecap="round"
                                                                                strokeLinejoin="round"
                                                                                strokeWidth={2}
                                                                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                                                            />
                                                                        </svg>
                                                                    </motion.div>
                                                                </div>

                                                                {/* Employee Table */}
                                                                <EmployeeAssignmentTable
                                                                    filteredEmployees={filteredEmployees}
                                                                    toggleAssignment={toggleAssignment}
                                                                    handleEmployeeClick={handleEmployeeClick}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </motion.div>
                                        )}

                                        {/* TRACK OFF VERSIONS TAB (Unchanged) */}
                                        {detailTab === "Track Off Versions" && (
                                            <motion.div
                                                key="track-versions"
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -20 }}
                                                transition={{ duration: 0.4 }}
                                                className="p-8 bg-gray-50 rounded-2xl border border-gray-200"
                                            >
                                                <p className="text-center text-gray-500">
                                                    Track Off Versions functionality coming soon.
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            ) : (
                                /* Placeholder when no task is selected (Unchanged) */
                                <div className="text-center py-16 text-gray-500">
                                    <p className="font-medium">Select a Task to view details</p>
                                </div>
                            )}
                        </section>
                    </div>
                </motion.div>
            </main>

            {/* ADD TASK MODAL (Unchanged) */}
            <AnimatePresence>
                {showAddTaskModal && (
                    <motion.div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowAddTaskModal(false)}
                    >
                        <motion.div
                            className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl relative overflow-hidden"
                            initial={{ scale: 0.9, opacity: 0, y: 50 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 50 }}
                            transition={{ type: "spring", bounce: 0.3 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-green-600 via-indigo-600 to-purple-600" />

                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-2xl font-black bg-gradient-to-r from-green-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
                                    Add New Task for {currentProject.name}
                                </h3>
                                <motion.button
                                    className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition"
                                    onClick={() => setShowAddTaskModal(false)}
                                    whileHover={{ scale: 1.1, rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                >
                                    <svg
                                        className="w-6 h-6"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                </motion.button>
                            </div>

                            <form onSubmit={handleAddTask} className="space-y-6">
                                <div className="space-y-4">
                                    {/* Task Name & Code */}
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="col-span-2">
                                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                                Enter Task
                                            </label>
                                            <input
                                                type="text"
                                                value={newTask.taskName}
                                                onChange={(e) =>
                                                    setNewTask((p) => ({
                                                        ...p,
                                                        taskName: e.target.value,
                                                    }))
                                                }
                                                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                                                placeholder="e.g., Implement Search Feature"
                                                required
                                            />
                                        </div>
                                        <div className="col-span-1">
                                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                                Task Code
                                            </label>
                                            <input
                                                type="text"
                                                value={newTask.taskCode}
                                                onChange={(e) =>
                                                    setNewTask((p) => ({
                                                        ...p,
                                                        taskCode: e.target.value,
                                                    }))
                                                }
                                                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                                                placeholder="e.g., TS-001"
                                            />
                                        </div>
                                    </div>

                                    {/* Task Status */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-3">
                                            Initial Status
                                        </label>
                                        <select
                                            value={newTask.status}
                                            onChange={(e) =>
                                                setNewTask((p) => ({
                                                    ...p,
                                                    status: e.target.value,
                                                }))
                                            }
                                            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                                        >
                                            {taskStatuses.map((status) => (
                                                <option key={status} value={status}>
                                                    {status}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    {/* Task Description */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Task Description (Optional)
                                        </label>
                                        <textarea
                                            value={newTask.description}
                                            onChange={(e) =>
                                                setNewTask((p) => ({
                                                    ...p,
                                                    description: e.target.value,
                                                }))
                                            }
                                            rows={3}
                                            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                                            placeholder="Detailed explanation of the task..."
                                        />
                                    </div>
                                </div>

                                {/* Form Actions */}
                                <div className="flex justify-end gap-3 pt-4">
                                    <motion.button
                                        type="button"
                                        onClick={() => setShowAddTaskModal(false)}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 font-semibold text-gray-700 transition-all"
                                    >
                                        Cancel
                                    </motion.button>
                                    <motion.button
                                        type="submit"
                                        disabled={!newTask.taskName}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                                            !newTask.taskName
                                                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                                : "bg-gradient-to-r from-green-600 to-indigo-600 text-white shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40"
                                        }`}
                                    >
                                        Save Task
                                    </motion.button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ASSIGN EMPLOYEE MODAL (Unchanged) */}
            <AnimatePresence>
                {showAssignEmployeeModal && selectedItem && (
                    <motion.div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowAssignEmployeeModal(false)}
                    >
                        <motion.div
                            className="bg-white rounded-3xl p-8 w-full max-w-4xl shadow-2xl relative overflow-hidden"
                            initial={{ scale: 0.9, opacity: 0, y: 50 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 50 }}
                            transition={{ type: "spring", bounce: 0.3 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-6 border-b pb-4">
                                <h3 className="text-2xl font-black text-gray-800">
                                    Assign Staff (Project Resources) to:{" "}
                                    <span className="text-green-600">
                                        {currentSelectedItemName} ({selectedItem.code})
                                    </span>
                                </h3>
                                <motion.button
                                    className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition"
                                    onClick={() => setShowAssignEmployeeModal(false)}
                                    whileHover={{ scale: 1.1, rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                >
                                    <svg
                                        className="w-6 h-6"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                </motion.button>
                            </div>

                            {/* Search Bar */}
                            <div className="mb-6">
                                <motion.div className="relative" whileHover={{ scale: 1.01 }}>
                                    <input
                                        type="text"
                                        placeholder="Search available project resources..."
                                        value={allEmployeeSearchTerm}
                                        onChange={(e) => setAllEmployeeSearchTerm(e.target.value)}
                                        className="w-full px-4 py-3 pl-10 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-400 outline-none bg-white transition-all duration-300 placeholder-gray-400"
                                    />
                                    <svg
                                        className="absolute left-3 top-3.5 w-5 h-5 text-gray-400"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                        />
                                    </svg>
                                </motion.div>
                                <p className="text-xs text-gray-500 mt-2">
                                    Showing {filteredAllEmployees.length} of{" "}
                                    {projectResourceList.length} total project resources.
                                </p>
                            </div>

                            {/* Employee List */}
                            <motion.div
                                className="overflow-y-auto max-h-96 rounded-xl border border-gray-200"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gradient-to-r from-gray-50 to-gray-100 sticky top-0">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider"
                                                >
                                                    Employee Name
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider hidden sm:table-cell"
                                                >
                                                    Job Title
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider hidden md:table-cell"
                                                >
                                                    Status
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider"
                                                >
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-100">
                                            <AnimatePresence mode="popLayout">
                                                {filteredAllEmployees.length === 0 ? (
                                                    <tr>
                                                        <td
                                                            colSpan={4}
                                                            className="px-6 py-8 text-center text-sm text-gray-500"
                                                        >
                                                            No project resources match your search criteria.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    filteredAllEmployees.map((empDetail, idx) => {
                                                        const empName = empDetail.name || empDetail.emp_name;
                                                        const isAssignedToCurrent =
                                                            currentAssignedEmployees.includes(empName);

                                                        const isOccupiedByOther = occupiedTaskEmployees.has(
                                                            empName
                                                        );

                                                        let statusText = "Available";
                                                        let statusColorClass = "bg-gray-100 text-gray-600";

                                                        if (isAssignedToCurrent) {
                                                            statusText = "Assigned Here";
                                                            statusColorClass = "bg-green-100 text-green-800";
                                                        } else if (isOccupiedByOther) {
                                                            statusText = "Assigned to Other Task(s)";
                                                            statusColorClass =
                                                                "bg-yellow-100 text-yellow-800";
                                                        }

                                                        return (
                                                            <motion.tr
                                                                key={empDetail.emp_id || empDetail.id}
                                                                initial={{ opacity: 0, x: -20 }}
                                                                animate={{ opacity: 1, x: 0 }}
                                                                exit={{ opacity: 0, x: 20 }}
                                                                transition={{ delay: idx * 0.02 }}
                                                                whileHover={{
                                                                    backgroundColor: "rgb(249, 250, 251)",
                                                                }}
                                                                className="transition-all duration-200"
                                                            >
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold text-xs">
                                                                            {(empName || 'NN')
                                                                                .split(" ")
                                                                                .map((n) => n[0])
                                                                                .join("")
                                                                                .toUpperCase()
                                                                                .slice(0, 2)}
                                                                        </div>
                                                                        <span className="text-sm font-semibold text-gray-900">
                                                                            {empName}
                                                                        </span>
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 hidden sm:table-cell">
                                                                    {empDetail.job_title}
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm hidden md:table-cell">
                                                                    <span
                                                                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColorClass}`}
                                                                    >
                                                                        {statusText}
                                                                    </span>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                                    <motion.button
                                                                        onClick={() =>
                                                                            toggleAssignment(empName)
                                                                        }
                                                                        disabled={false}
                                                                        whileHover={{ scale: 1.05 }}
                                                                        whileTap={{ scale: 0.95 }}
                                                                        className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${
                                                                            isAssignedToCurrent
                                                                                ? "bg-red-50 text-red-600 hover:bg-red-100"
                                                                                : "bg-green-500 text-white hover:bg-green-600 shadow-md"
                                                                        }`}
                                                                    >
                                                                        {isAssignedToCurrent ? "Remove" : "Assign"}
                                                                    </motion.button>
                                                                </td>
                                                            </motion.tr>
                                                        );
                                                    })
                                                )}
                                            </AnimatePresence>
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}