import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

const primaryTabs = ["Shifts & Weekly Offs", "Shift Allowance", "Assignments"];
const tertiaryTabs = ["Shifts", "Weekly Offs", "Shift & Weekly Off Rules"];

const daysOfWeek = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const offTypes = ["Full Day Off", "Half Day Off - AM", "Half Day Off - PM"];

const formatTime12 = (time24) => {
  if (!time24) return "";
  const [hh, mm] = time24.split(":").map(Number);
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  const ampm = hh >= 12 ? "PM" : "AM";
  return `${h12}:${String(mm).padStart(2, "0")} ${ampm}`;
};

// =======================================================
// API Configuration & Helper Functions
// =======================================================

const API_BASE_URL = "/api/shifts";

const shiftAPI = {
  // Shift APIs
  createShift: async (shiftData) => {
    const response = await fetch(`${API_BASE_URL}/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(shiftData),
    });
    return response.json();
  },

  getAllShifts: async () => {
    const response = await fetch(`${API_BASE_URL}/all`);
    return response.json();
  },

  getShiftById: async (shiftId) => {
    const response = await fetch(`${API_BASE_URL}/${shiftId}`);
    return response.json();
  },

  assignEmployee: async (shiftId, empId) => {
    const response = await fetch(`${API_BASE_URL}/${shiftId}/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ empId }),
    });
    return response.json();
  },

  removeEmployee: async (shiftId, empId) => {
    const response = await fetch(`${API_BASE_URL}/${shiftId}/remove/${empId}`, {
      method: "DELETE",
    });
    return response.json();
  },

  // Weekly Off APIs
  createWeeklyOff: async (policyData) => {
    const response = await fetch(`${API_BASE_URL}/weekly-off/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(policyData),
    });
    return response.json();
  },

  getAllWeeklyOffs: async () => {
    const response = await fetch(`${API_BASE_URL}/weekly-off/all`);
    return response.json();
  },

  getWeeklyOffById: async (policyId) => {
    const response = await fetch(`${API_BASE_URL}/weekly-off/${policyId}`);
    return response.json();
  },

  assignEmployeeToWeeklyOff: async (policyId, empId) => {
    const response = await fetch(`${API_BASE_URL}/weekly-off/${policyId}/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ empId }),
    });
    return response.json();
  },

  removeEmployeeFromWeeklyOff: async (policyId, empId) => {
    const response = await fetch(`${API_BASE_URL}/weekly-off/${policyId}/remove/${empId}`, {
      method: "DELETE",
    });
    return response.json();
  },

  // Employee List API (Matches the backend route /api/Add_Employee/active-list)
  getActiveEmployees: async () => {
    const response = await fetch("/api/Add_Employee/active-list");
    if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return response.json();
  },
};


// =======================================================
// FUNCTION TO RENDER THE ASSIGNED EMPLOYEE TABLE ROWS (UNASSIGNMENT ONLY)
// =======================================================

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
              <th
                scope="col"
                className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider"
              >
                Employee
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider"
              >
                Job Title
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider"
              >
                Department
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider"
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            <AnimatePresence mode="popLayout">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    No assigned employees match your search
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((empDetail, idx) => (
                  <motion.tr
                    key={empDetail.id}
                    onClick={() => handleEmployeeClick(empDetail)}
                    initial={{
                      opacity: 0,
                      x: -20,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    exit={{
                      opacity: 0,
                      x: 20,
                    }}
                    transition={{
                      delay: idx * 0.05,
                    }}
                    whileHover={{
                      backgroundColor: "rgb(238, 242, 255)",
                    }}
                    className="cursor-pointer transition-all duration-200"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                          {empDetail.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </div>
                        <span className="text-sm font-semibold text-gray-900">
                          {empDetail.name}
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
                          toggleAssignment(empDetail.name);
                        }}
                        whileHover={{
                          scale: 1.05,
                        }}
                        whileTap={{
                          scale: 0.95,
                        }}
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
        </table >
      </div >
    </motion.div >
  );
};
// =======================================================

const ShiftManagement = () => {
  const [primaryTab, setPrimaryTab] = useState(primaryTabs[0]);
  const [tertiaryTab, setTertiaryTab] = useState(tertiaryTabs[0]);

  // ----- SHARED STATE FOR SHIFT AND WEEKLY OFF -----
  const [detailTab, setDetailTab] = useState("Summary");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState("");
  const [masterEmployeeList, setMasterEmployeeList] = useState([]);
  const [showAssignEmployeeModal, setShowAssignEmployeeModal] = useState(false);
  const [allEmployeeSearchTerm, setAllEmployeeSearchTerm] = useState("");

  // ----- SHIFT STATE -----
  const [shifts, setShifts] = useState([]);
  const [selectedShiftId, setSelectedShiftId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddShiftModal, setShowAddShiftModal] = useState(false);

  // New shift form state
  const [newShift, setNewShift] = useState({
    name: "",
    code: "",
    days: [],
    startTime: "09:00",
    endTime: "18:00",
    breakDurationMins: 0,
  });

  // ----- WEEKLY OFF STATE -----
  const [weeklyOffs, setWeeklyOffs] = useState([]);
  const [selectedWeeklyOffId, setSelectedWeeklyOffId] = useState(null);
  const [weeklyOffSearchTerm, setWeeklyOffSearchTerm] = useState("");
  const [showAddWeeklyOffModal, setShowAddWeeklyOffModal] = useState(false);

  // New weekly off form state
  const [newWeeklyOff, setNewWeeklyOff] = useState({
    policyName: "",
    policyCode: "",
    policyRules: [{ day: "Sunday", type: "Full Day Off" }],
  });

  // --- Memoized State for Employee Occupancy (MODIFIED RULES) ---
  const occupiedShiftEmployees = useMemo(() => {
    const occupied = new Set();
    shifts.forEach((shift) => {
      if (shift.id !== selectedShiftId) {
        shift.employees.forEach((empName) => occupied.add(empName));
      }
    });
    return occupied;
  }, [shifts, selectedShiftId]);

  const occupiedWeeklyOffEmployees = useMemo(() => {
    const occupied = new Set();
    weeklyOffs.forEach((policy) => {
      if (policy.id !== selectedWeeklyOffId) {
        policy.employees.forEach((empName) => occupied.add(empName));
      }
    });
    return occupied;
  }, [weeklyOffs, selectedWeeklyOffId]);

  // --- USE EFFECTS ---

  useEffect(() => {
    // Logic to set selected item based on active tab
    if (tertiaryTab === "Shifts") {
      if (!selectedShiftId && shifts.length > 0) {
        setSelectedShiftId(shifts[0].id);
      }
      setSelectedWeeklyOffId(null);
    } else if (tertiaryTab === "Weekly Offs") {
      if (!selectedWeeklyOffId && weeklyOffs.length > 0) {
        setSelectedWeeklyOffId(weeklyOffs[0].id);
      }
      setSelectedShiftId(null);
    }
  }, [shifts, selectedShiftId, weeklyOffs, selectedWeeklyOffId, tertiaryTab]);

  // Fetch all active employees from database (Initial load)
  useEffect(() => {
    const fetchEmployees = async () => {
      // The original manual fetch was: const apiUrl = "/api/Add_Employee/active-list";
      // Using the API helper that wraps this:
      try {
        const result = await shiftAPI.getActiveEmployees();

        if (result.msg_type === "success" && Array.isArray(result.data)) {
          setMasterEmployeeList(result.data);
        } else {
          setMasterEmployeeList([]);
        }
      } catch (error) {
        console.error("[FETCH] Error fetching employees:", error);
        setMasterEmployeeList([]);
      }
    };

    fetchEmployees();
  }, []); // Empty dependency array means this runs once on mount

  // Fetch all shifts from database (Initial load)
  useEffect(() => {
    const fetchShifts = async () => {
      try {
        const result = await shiftAPI.getAllShifts();
        if (result.msg_type === "success" && Array.isArray(result.data)) {
          // Transform database format to frontend format
          const transformedShifts = result.data.map((shift) => ({
            id: shift.Shift_id,
            name: shift.Shift_name,
            code: shift.Shift_code,
            days: shift.Working_days,
            startTime: shift.Start_time,
            endTime: shift.End_time,
            breakDurationMins: shift.Break_duration_mins,
            employees: [], // Will be populated when selecting a shift
            versions: [],
          }));
          setShifts(transformedShifts);
        }
      } catch (error) {
        console.error("[FETCH] Error fetching shifts:", error);
      }
    };

    fetchShifts();
  }, []); // Empty dependency array means this runs once on mount

  // Fetch all weekly off policies from database (Initial load)
  useEffect(() => {
    const fetchWeeklyOffs = async () => {
      try {
        const result = await shiftAPI.getAllWeeklyOffs();
        if (result.msg_type === "success" && Array.isArray(result.data)) {
          // Transform database format to frontend format
          const transformedPolicies = result.data.map((policy) => ({
            id: policy.Policy_id,
            policyName: policy.Policy_name,
            code: policy.Policy_code,
            policyRules: policy.rules || [],
            displayDays: policy.rules.map((r) => r.day).join(", "),
            employees: [], // Will be populated when selecting a policy
            versions: [],
          }));
          setWeeklyOffs(transformedPolicies);
        }
      } catch (error) {
        console.error("[FETCH] Error fetching weekly offs:", error);
      }
    };

    fetchWeeklyOffs();
  }, []); // Empty dependency array means this runs once on mount

  // Fetch detailed shift data when a shift is selected
  useEffect(() => {
    if (selectedShiftId && tertiaryTab === "Shifts") {
      const fetchShiftDetails = async () => {
        try {
          const result = await shiftAPI.getShiftById(selectedShiftId);
          if (result.msg_type === "success" && result.data) {
            // Update the shift in state with employee details
            setShifts((prevShifts) =>
              prevShifts.map((shift) =>
                shift.id === selectedShiftId
                  ? {
                    ...shift,
                    // The API returns employee objects, we map them back to names for the local state structure
                    employees: result.data.employees.map((emp) => emp.name),
                  }
                  : shift
              )
            );
          }
        } catch (error) {
          console.error("[FETCH] Error fetching shift details:", error);
        }
      };

      fetchShiftDetails();
    }
  }, [selectedShiftId, tertiaryTab]); // Depend on selected ID and active tab

  // Fetch detailed weekly off policy data when a policy is selected
  useEffect(() => {
    if (selectedWeeklyOffId && tertiaryTab === "Weekly Offs") {
      const fetchPolicyDetails = async () => {
        try {
          const result = await shiftAPI.getWeeklyOffById(selectedWeeklyOffId);
          if (result.msg_type === "success" && result.data) {
            // Update the policy in state with employee details
            setWeeklyOffs((prevPolicies) =>
              prevPolicies.map((policy) =>
                policy.id === selectedWeeklyOffId
                  ? {
                    ...policy,
                    // The API returns employee objects, we map them back to names for the local state structure
                    employees: result.data.employees.map((emp) => emp.name),
                  }
                  : policy
              )
            );
          }
        } catch (error) {
          console.error("[FETCH] Error fetching policy details:", error);
        }
      };

      fetchPolicyDetails();
    }
  }, [selectedWeeklyOffId, tertiaryTab]); // Depend on selected ID and active tab

  // --- GENERAL HANDLERS ---

  // Get currently selected item (Shift or Weekly Off)
  const selectedItem = useMemo(() => {
    return tertiaryTab === "Shifts"
      ? shifts.find((s) => s.id === selectedShiftId)
      : weeklyOffs.find((wo) => wo.id === selectedWeeklyOffId);
  }, [tertiaryTab, shifts, selectedShiftId, weeklyOffs, selectedWeeklyOffId]);

  const currentSelectedItemName = selectedItem
    ? tertiaryTab === "Shifts"
      ? selectedItem.name
      : selectedItem.policyName
    : "N/A";
  const currentSelectedItemId = selectedItem?.id;
  const currentAssignedEmployees = selectedItem?.employees || [];

  const isShiftActive = tertiaryTab === "Shifts";
  const isWeeklyOffActive = tertiaryTab === "Weekly Offs";

  // Filter shifts for left sidebar
  const filteredShifts = shifts.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter weekly offs for left sidebar
  const filteredWeeklyOffs = weeklyOffs.filter((wo) =>
    wo.policyName.toLowerCase().includes(weeklyOffSearchTerm.toLowerCase())
  );

  // Select shift by id
  const selectShift = (id) => {
    setSelectedShiftId(id);
    setSelectedWeeklyOffId(null);
    setDetailTab("Summary");
    setSelectedEmployee(null);
    setEmployeeSearchTerm("");
  };

  // Select weekly off by id
  const selectWeeklyOff = (id) => {
    setSelectedWeeklyOffId(id);
    setSelectedShiftId(null);
    setDetailTab("Summary");
    setSelectedEmployee(null);
    setEmployeeSearchTerm("");
  };

  // Get detailed employee objects for the current item (assigned employees)
  const employeesInCurrentItem = masterEmployeeList.filter((empDetail) =>
    currentAssignedEmployees.includes(empDetail.name)
  );

  // Filter assigned employees based on search term
  const filteredEmployees =
    employeesInCurrentItem.filter((empDetail) =>
      empDetail.name.toLowerCase().includes(employeeSearchTerm.toLowerCase())
    ) || [];

  // Filter all employees for the assignment modal
  const filteredAllEmployees = masterEmployeeList.filter((empDetail) =>
    empDetail.name.toLowerCase().includes(allEmployeeSearchTerm.toLowerCase())
  );

  // Handle employee click in the details view
  const handleEmployeeClick = (empDetail) => {
    setSelectedEmployee(empDetail);
    setDetailTab("Employees");
  };

  // --- SHIFT HANDLERS (UPDATED to use API) ---

  const toggleShiftDay = (day) => {
    setNewShift((prev) => {
      const exists = prev.days.includes(day);
      return {
        ...prev,
        days: exists ? prev.days.filter((d) => d !== day) : [...prev.days, day],
      };
    });
  };

  const handleAddShift = async (e) => {
    e.preventDefault();
    if (!newShift.name || !newShift.code) return;

    try {
      const shiftData = {
        name: newShift.name,
        code: newShift.code,
        // Send all days if none are explicitly selected
        days: newShift.days.length ? newShift.days : [...daysOfWeek],
        startTime: newShift.startTime,
        endTime: newShift.endTime,
        breakDurationMins: Number(newShift.breakDurationMins) || 0,
      };

      const result = await shiftAPI.createShift(shiftData);

      if (result.msg_type === "success") {
        // Add new shift to local state
        const newItem = {
          id: result.data.shiftId,
          name: shiftData.name,
          code: shiftData.code,
          employees: [],
          days: shiftData.days,
          startTime: shiftData.startTime,
          endTime: shiftData.endTime,
          breakDurationMins: shiftData.breakDurationMins,
          versions: [],
        };

        setShifts((prev) => [newItem, ...prev]);
        setShowAddShiftModal(false);
        setNewShift({
          name: "",
          code: "",
          days: [],
          startTime: "09:00",
          endTime: "18:00",
          breakDurationMins: 0,
        });
        setSelectedShiftId(newItem.id);

        alert("Shift created successfully!");
      } else {
        alert(result.msg || "Error creating shift");
      }
    } catch (error) {
      console.error("Error creating shift:", error);
      alert("Failed to create shift. Please try again.");
    }
  };


  // --- WEEKLY OFF HANDLERS (UPDATED to use API) ---

  const addWeeklyOffRule = () => {
    setNewWeeklyOff((prev) => {
      const usedDays = prev.policyRules.map((rule) => rule.day);
      const nextAvailableDay = daysOfWeek.find(
        (day) => !usedDays.includes(day)
      );

      if (nextAvailableDay) {
        return {
          ...prev,
          policyRules: [
            ...prev.policyRules,
            { day: nextAvailableDay, type: "Full Day Off" },
          ],
        };
      }
      return prev;
    });
  };

  const updateWeeklyOffRule = (index, key, value) => {
    setNewWeeklyOff((prev) => {
      const newRules = [...prev.policyRules];

      if (
        key === "day" &&
        newRules.some((rule, i) => i !== index && rule.day === value)
      ) {
        alert(`Day ${value} is already selected in another rule.`);
        return prev;
      }

      newRules[index][key] = value;
      return { ...prev, policyRules: newRules };
    });
  };

  const removeWeeklyOffRule = (index) => {
    setNewWeeklyOff((prev) => ({
      ...prev,
      policyRules: prev.policyRules.filter((_, i) => i !== index),
    }));
  };

  const handleAddWeeklyOff = async (e) => {
    e.preventDefault();
    if (!newWeeklyOff.policyName || newWeeklyOff.policyRules.length === 0)
      return;

    try {
      const policyCode =
        newWeeklyOff.policyCode ||
        newWeeklyOff.policyName
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 3);

      const policyData = {
        policyName: newWeeklyOff.policyName,
        policyCode: policyCode,
        policyRules: newWeeklyOff.policyRules,
      };

      const result = await shiftAPI.createWeeklyOff(policyData);

      if (result.msg_type === "success") {
        const displayDays = newWeeklyOff.policyRules.map((r) => r.day).join(", ");

        const newItem = {
          id: result.data.policyId,
          policyName: policyData.policyName,
          code: policyData.policyCode,
          employees: [],
          policyRules: policyData.policyRules,
          displayDays: displayDays,
          versions: [],
        };

        setWeeklyOffs((prev) => [newItem, ...prev]);
        setShowAddWeeklyOffModal(false);
        setNewWeeklyOff({
          policyName: "",
          policyCode: "",
          policyRules: [{ day: "Sunday", type: "Full Day Off" }],
        });
        setSelectedWeeklyOffId(newItem.id);

        alert("Weekly off policy created successfully!");
      } else {
        alert(result.msg || "Error creating weekly off policy");
      }
    } catch (error) {
      console.error("Error creating weekly off policy:", error);
      alert("Failed to create policy. Please try again.");
    }
  };

  // --- ASSIGNMENT LOGIC (UPDATED to use API) ---
  const toggleAssignment = async (employeeName) => {
    if (!currentSelectedItemId) return;

    const employee = masterEmployeeList.find((emp) => emp.name === employeeName);
    if (!employee) return;

    const empId = employee.id; // Assuming `id` is the Emp_id from database
    const isCurrentlyAssigned = currentAssignedEmployees.includes(employeeName);

    try {
      if (isShiftActive) {
        if (isCurrentlyAssigned) {
          // Remove from shift
          const result = await shiftAPI.removeEmployee(currentSelectedItemId, empId);
          if (result.msg_type === "success") {
            setShifts((prevShifts) =>
              prevShifts.map((shift) =>
                shift.id === currentSelectedItemId
                  ? {
                    ...shift,
                    employees: shift.employees.filter((name) => name !== employeeName),
                  }
                  : shift
              )
            );
          } else {
            alert(result.msg || "Error removing employee from shift");
          }
        } else {
          // Assign to shift (Only if not assigned to another shift)
          const isOccupiedByOther = occupiedShiftEmployees.has(employeeName);
          if (isOccupiedByOther) {
            alert("This employee is already assigned to another shift.");
            return;
          }
          const result = await shiftAPI.assignEmployee(currentSelectedItemId, empId);
          if (result.msg_type === "success") {
            setShifts((prevShifts) =>
              prevShifts.map((shift) =>
                shift.id === currentSelectedItemId
                  ? {
                    ...shift,
                    employees: [...shift.employees, employeeName],
                  }
                  : shift
              )
            );
          } else {
            alert(result.msg || "Error assigning employee to shift");
          }
        }
      } else if (isWeeklyOffActive) {
        if (isCurrentlyAssigned) {
          // Remove from weekly off
          const result = await shiftAPI.removeEmployeeFromWeeklyOff(
            currentSelectedItemId,
            empId
          );
          if (result.msg_type === "success") {
            setWeeklyOffs((prevPolicies) =>
              prevPolicies.map((policy) =>
                policy.id === currentSelectedItemId
                  ? {
                    ...policy,
                    employees: policy.employees.filter((name) => name !== employeeName),
                  }
                  : policy
              )
            );
          } else {
            alert(result.msg || "Error removing employee from policy");
          }
        } else {
          // Assign to weekly off (Only if not assigned to another policy)
          const isOccupiedByOther = occupiedWeeklyOffEmployees.has(employeeName);
          if (isOccupiedByOther) {
            alert("This employee is already assigned to another weekly off policy.");
            return;
          }
          const result = await shiftAPI.assignEmployeeToWeeklyOff(
            currentSelectedItemId,
            empId
          );
          if (result.msg_type === "success") {
            setWeeklyOffs((prevPolicies) =>
              prevPolicies.map((policy) =>
                policy.id === currentSelectedItemId
                  ? {
                    ...policy,
                    employees: [...policy.employees, employeeName],
                  }
                  : policy
              )
            );
          } else {
            alert(result.msg || "Error assigning employee to policy");
          }
        }
      }
    } catch (error) {
      console.error("Error toggling assignment:", error);
      alert("Failed to update assignment. Please try again.");
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Animated background elements (omitted for brevity) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20"
          animate={{ x: [0, 100, 0], y: [0, 50, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20"
          animate={{ x: [0, -80, 0], y: [0, -60, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* GLOBAL MENU (omitted for brevity) */}
      <motion.div
        className="bg-white/80 backdrop-blur-xl shadow-xl border-b border-white/20 sticky top-0 z-40"
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <div className="max-w-7xl mx-auto px-6 py-6">
          {/* HEADING (omitted for brevity) */}
          <motion.div
            className="mb-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-3">
              <motion.div
                className="w-1 h-8 bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full"
                animate={{ scaleY: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="text-sm tracking-widest uppercase font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Shifts / Weekly Offs & Holidays
              </span>
            </div>
          </motion.div>

          {/* PRIMARY SUB-TABS (omitted for brevity) */}
          <motion.div
            className="mb-5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <nav className="flex flex-wrap gap-3" aria-label="Primary tabs">
              {primaryTabs.map((tab, idx) => (
                <motion.button
                  key={tab}
                  onClick={() => {
                    setPrimaryTab(tab);
                    setTertiaryTab(tertiaryTabs[0]);
                  }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`relative px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 overflow-hidden ${
                    primaryTab === tab
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/50"
                      : "bg-white/60 backdrop-blur-sm text-gray-700 hover:bg-white/80 hover:shadow-md"
                  }`}
                >
                  {primaryTab === tab && (
                    <motion.div
                      layoutId="primaryTabBg"
                      className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600"
                      transition={{
                        type: "spring",
                        bounce: 0.2,
                        duration: 0.6,
                      }}
                    />
                  )}
                  <span className="relative z-10">{tab.toUpperCase()}</span>
                </motion.button>
              ))}
            </nav>
          </motion.div>

          {/* TERTIARY TABS */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <nav className="flex flex-wrap gap-2" aria-label="Tertiary tabs">
              {tertiaryTabs.map((subTab, idx) => (
                <motion.button
                  key={subTab}
                  onClick={() => {
                    setTertiaryTab(subTab);
                    setSelectedEmployee(null);
                    setDetailTab("Summary");
                  }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + idx * 0.05 }}
                  className={`pb-2.5 px-5 text-sm font-semibold rounded-lg transition-all duration-300 relative ${
                    tertiaryTab === subTab
                      ? "text-indigo-700 bg-indigo-50"
                      : "text-gray-600 hover:text-indigo-600 hover:bg-white/50"
                  }`}
                >
                  {tertiaryTab === subTab && (
                    <motion.div
                      layoutId="tertiaryIndicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-600 to-purple-600"
                      transition={{
                        type: "spring",
                        bounce: 0.2,
                        duration: 0.6,
                      }}
                    />
                  )}
                  {subTab.toUpperCase()}
                </motion.button>
              ))}
            </nav>
          </motion.div>

          {/* SECTION HEADING */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-between"
          >
            <h2 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
              <motion.span
                className="w-3 h-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [1, 0.7, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              />
              {tertiaryTab.toUpperCase()}
            </h2>

            {tertiaryTab === "Shifts" && (
              <motion.button
                onClick={() => setShowAddShiftModal(true)}
                whileHover={{ scale: 1.05, rotate: 1 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all duration-300 font-semibold flex items-center gap-2"
              >
                <span className="text-xl">+</span>
                Add Shift
              </motion.button>
            )}
            {tertiaryTab === "Weekly Offs" && (
              <motion.button
                onClick={() => setShowAddWeeklyOffModal(true)}
                whileHover={{ scale: 1.05, rotate: 1 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all duration-300 font-semibold flex items-center gap-2"
              >
                <span className="text-xl">+</span>
                Add Weekly Off Policy
              </motion.button>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* MAIN LAYOUT */}
      <main className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        <AnimatePresence mode="wait">
          {/* SHIFTS CONTENT */}
          {isShiftActive && (
            <motion.div
              key="shifts"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6 }}
              className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden"
            >
              <div className="grid grid-cols-12 gap-0">
                {/* LEFT SIDEBAR (Shift List) */}
                <motion.aside
                  className="col-span-12 md:col-span-4 lg:col-span-3 border-r border-gray-200/50 p-6 bg-gradient-to-b from-gray-50/50 to-white/30"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="mb-6">
                    <motion.div
                      className="relative"
                      whileHover={{ scale: 1.02 }}
                    >
                      <input
                        type="text"
                        placeholder="Search shifts..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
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

                  {/* Shift List Items */}
                  <motion.div className="space-y-3">
                    <AnimatePresence mode="popLayout">
                      {filteredShifts.length === 0 && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-center py-12"
                        >
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", bounce: 0.5 }}
                          >
                            <svg
                              className="w-20 h-20 mx-auto mb-4 text-gray-300"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </motion.div>
                          <p className="text-sm text-gray-500 font-medium mb-2">
                            No shifts created yet
                          </p>
                          <p className="text-xs text-gray-400">
                            Click "Add Shift" to create your first shift
                          </p>
                        </motion.div>
                      )}

                      {filteredShifts.map((shift, idx) => {
                        const active = selectedShiftId === shift.id;
                        return (
                          <motion.button
                            key={shift.id}
                            onClick={() => selectShift(shift.id)}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ delay: idx * 0.05 }}
                            whileHover={{ scale: 1.02, x: 4 }}
                            whileTap={{ scale: 0.98 }}
                            className={`w-full text-left p-4 rounded-xl flex items-center justify-between transition-all duration-300 ${
                              active
                                ? "bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-indigo-600 shadow-md"
                                : "hover:bg-white/80 hover:shadow-sm border-l-4 border-transparent"
                            }`}
                          >
                            <div className="flex-1">
                              <div className="font-semibold text-gray-900 mb-1">
                                {shift.name}
                              </div>
                              <div className="text-xs text-gray-500 flex items-center gap-1">
                                <svg
                                  className="w-3 h-3"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                                {formatTime12(shift.startTime)} -{" "}
                                {formatTime12(shift.endTime)}
                              </div>
                            </div>
                            <div className="text-right ml-3">
                              <div className="text-lg font-bold text-indigo-600">
                                {shift.employees?.length || 0}
                              </div>
                              <div className="text-xs text-gray-500">staff</div>
                            </div>
                          </motion.button>
                        );
                      })}
                    </AnimatePresence>
                  </motion.div>
                </motion.aside>

                {/* RIGHT CONTENT (Shift Details) */}
                <section className="col-span-12 md:col-span-8 lg:col-span-9 p-8">
                  {selectedShiftId ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      {/* Shift Title and Code */}
                      <div className="mb-6">
                        <motion.h3
                          className="text-3xl font-bold text-gray-900 mb-2"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          {selectedItem.name}
                        </motion.h3>
                        <motion.div
                          className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-semibold"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.1 }}
                        >
                          {selectedItem.code}
                        </motion.div>
                      </div>

                      {/* Detail Tabs: Summary | Employees */}
                      <div className="mb-6">
                        <nav className="flex items-center justify-between border-b-2 border-gray-100">
                          <div className="flex space-x-8">
                            {["Summary", "Employees"].map((tab) => (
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
                                    ? "text-indigo-600"
                                    : "text-gray-500 hover:text-indigo-600"
                                }`}
                              >
                                {tab}
                                {detailTab === tab && (
                                  <motion.div
                                    layoutId="detailTabIndicator"
                                    className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full"
                                    transition={{
                                      type: "spring",
                                      bounce: 0.2,
                                      duration: 0.6,
                                    }}
                                  />
                                )}
                              </motion.button>
                            ))}
                          </div>
                          {/* Assign Employee Button */}
                          {detailTab === "Employees" && (
                            <motion.button
                              onClick={() => setShowAssignEmployeeModal(true)}
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.97 }}
                              className="px-4 py-2 text-sm font-semibold bg-indigo-500 text-white rounded-lg shadow-md hover:bg-indigo-600 transition-colors flex items-center gap-1"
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

                      {/* Tab Content */}
                      <AnimatePresence mode="wait">
                        {/* SHIFT SUMMARY TAB */}
                        {detailTab === "Summary" && (
                          <motion.div
                            key="summary"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.4 }}
                          >
                            <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200/50 shadow-lg space-y-8">
                              <div className="grid grid-cols-12 gap-6 items-start">
                                {/* Working Days */}
                                <motion.div
                                  className="col-span-12 sm:col-span-6"
                                  whileHover={{ scale: 1.02 }}
                                >
                                  <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                    <div className="w-1 h-4 bg-indigo-600 rounded-full" />{" "}
                                    WORKING DAYS
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {selectedItem.days.map((day) => (
                                      <span
                                        key={day}
                                        className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium border border-indigo-100"
                                      >
                                        {day}
                                      </span>
                                    ))}
                                  </div>
                                </motion.div>
                                {/* Shift Timings */}
                                <motion.div
                                  className="col-span-12 sm:col-span-4"
                                  whileHover={{ scale: 1.02 }}
                                >
                                  <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                    <div className="w-1 h-4 bg-purple-600 rounded-full" />{" "}
                                    SHIFT TIMINGS
                                  </div>
                                  <div className="bg-white rounded-xl p-4 border border-gray-100">
                                    <div className="text-lg font-bold text-gray-900 mb-2">
                                      {formatTime12(selectedItem.startTime)} -{" "}
                                      {formatTime12(selectedItem.endTime)}
                                    </div>
                                    <div className="text-sm text-gray-500 flex items-center gap-1">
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
                                          d="M13 10V3L4 14h7v7l9-11h-7z"
                                        />
                                      </svg>
                                      {(() => {
                                        const start = selectedItem.startTime;
                                        const end = selectedItem.endTime;
                                        if (!start || !end) return "";
                                        const [sh, sm] = start
                                          .split(":")
                                          .map(Number);
                                        const [eh, em] = end
                                          .split(":")
                                          .map(Number);
                                        let mins =
                                          eh * 60 + em - (sh * 60 + sm);
                                        if (mins < 0) mins += 24 * 60;
                                        const hrs = Math.floor(mins / 60);
                                        const remMins = mins % 60;
                                        return `${hrs}h ${remMins}m duration`;
                                      })()}
                                    </div>
                                  </div>
                                </motion.div>
                                {/* Break Duration */}
                                <motion.div
                                  className="col-span-12 sm:col-span-2"
                                  whileHover={{ scale: 1.02 }}
                                >
                                  <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                    <div className="w-1 h-4 bg-pink-600 rounded-full" />{" "}
                                    BREAK
                                  </div>
                                  <div className="bg-white rounded-xl p-4 border border-gray-100 text-center">
                                    <div className="text-2xl font-bold text-gray-900">
                                      {selectedItem.breakDurationMins}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1">
                                      minutes
                                    </div>
                                  </div>
                                </motion.div>
                              </div>

                              {/* Assigned Staff Overview in Summary */}
                              <div>
                                <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                  <div className="w-1 h-4 bg-purple-600 rounded-full" />{" "}
                                  ASSIGNED STAFF (
                                  {selectedItem.employees.length})
                                </div>
                                {selectedItem.employees.length > 0 ? (
                                  <div className="flex flex-wrap gap-3">
                                    {employeesInCurrentItem
                                      .slice(0, 10)
                                      .map((emp) => (
                                        <div
                                          key={emp.id}
                                          className="flex items-center gap-2 px-3 py-2 bg-white rounded-full text-sm font-medium border border-gray-200 shadow-sm cursor-pointer hover:bg-indigo-50 transition"
                                          onClick={() =>
                                            handleEmployeeClick(emp)
                                          }
                                        >
                                          <div className="w-6 h-6 bg-indigo-500 rounded-full text-white flex items-center justify-center text-xs">
                                            {emp.name
                                              .split(" ")
                                              .map((n) => n[0])
                                              .join("")
                                              .toUpperCase()
                                              .slice(0, 2)}
                                          </div>
                                          {emp.name}
                                        </div>
                                      ))}
                                    {selectedItem.employees.length > 10 && (
                                      <div className="flex items-center px-3 py-2 bg-white rounded-full text-sm font-medium border border-gray-200 shadow-sm text-gray-500">
                                        +{selectedItem.employees.length - 10}{" "}
                                        more...
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-sm text-gray-500 italic">
                                    No staff assigned yet.
                                  </p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {/* EMPLOYEES TAB (Shift) */}
                        {detailTab === "Employees" && selectedShiftId && (
                          <motion.div
                            key="employees-shift"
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
                                {/* Individual Employee Detail View (omitted for brevity) */}
                                <div className="flex items-center justify-between mb-6">
                                  <h4 className="text-2xl font-bold text-gray-900">
                                    {selectedEmployee.name}
                                  </h4>
                                  <motion.button
                                    onClick={() => setSelectedEmployee(null)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="text-sm text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-indigo-50 transition"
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
                                {/* Details for employee */}
                                <div className="space-y-6">
                                  <div>
                                    <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                      <div className="w-1 h-4 bg-indigo-600 rounded-full" />
                                      ASSIGNED SHIFT
                                    </div>
                                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                                      <div className="font-bold text-lg text-gray-900 mb-4">
                                        {selectedItem.name}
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
                                            Timings:
                                          </span>{" "}
                                          <span className="font-bold text-gray-900">
                                            {formatTime12(
                                              selectedItem.startTime
                                            )}{" "}
                                            -{" "}
                                            {formatTime12(selectedItem.endTime)}
                                          </span>
                                        </div>
                                        <div className="col-span-2">
                                          <span className="text-gray-500 font-medium">
                                            Working Days:
                                          </span>
                                          <div className="flex flex-wrap gap-2 mt-2">
                                            {selectedItem.days.map((day) => (
                                              <span
                                                key={day}
                                                className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs font-medium"
                                              >
                                                {day}
                                              </span>
                                            ))}
                                          </div>
                                        </div>
                                        <div>
                                          <span className="text-gray-500 font-medium">
                                            Break:
                                          </span>{" "}
                                          <span className="font-bold text-gray-900">
                                            {selectedItem.breakDurationMins}{" "}
                                            mins
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                      <div className="w-1 h-4 bg-purple-600 rounded-full" />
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
                                            {selectedEmployee.id}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            ) : (
                              /* Assigned Employee List View (Shift) */
                              <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200/50 shadow-lg">
                                {currentAssignedEmployees.length === 0 ? (
                                  <div className="text-center py-12">
                                    <div className="text-gray-400 mb-2">
                                      <svg
                                        className="w-16 h-16 mx-auto"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={1.5}
                                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                                        />
                                      </svg>
                                    </div>
                                    <div className="text-sm text-gray-500 font-medium">
                                      No employees assigned to this shift yet.
                                      Click 'Assign Staff' to add employees.
                                    </div>
                                  </div>
                                ) : (
                                  <div>
                                    {/* Header with Search (RESTORED) */}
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
                                            setEmployeeSearchTerm(
                                              e.target.value
                                            )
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
                                      employeesInCurrentItem={
                                        employeesInCurrentItem
                                      }
                                      toggleAssignment={toggleAssignment}
                                      handleEmployeeClick={handleEmployeeClick}
                                    />
                                  </div>
                                )}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ) : (
                    /* Placeholder when no shift is selected */
                    <div className="text-center py-16 text-gray-500">
                      <svg
                        className="w-20 h-20 mx-auto mb-4 text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p className="font-medium">
                        Select a shift to view details
                      </p>
                    </div>
                  )}
                </section>
              </div>
            </motion.div>
          )}

          {/* WEEKLY OFFS CONTENT */}
          {isWeeklyOffActive && (
            <motion.div
              key="weeklyoffs"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6 }}
              className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden"
            >
              <div className="grid grid-cols-12 gap-0">
                {/* LEFT SIDEBAR (Weekly Off List) */}
                <motion.aside
                  className="col-span-12 md:col-span-4 lg:col-span-3 border-r border-gray-200/50 p-6 bg-gradient-to-b from-gray-50/50 to-white/30"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="mb-6">
                    <motion.div
                      className="relative"
                      whileHover={{ scale: 1.02 }}
                    >
                      <input
                        type="text"
                        placeholder="Search weekly offs..."
                        value={weeklyOffSearchTerm}
                        onChange={(e) => setWeeklyOffSearchTerm(e.target.value)}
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

                  {/* Weekly Off List Items */}
                  <motion.div className="space-y-3">
                    <AnimatePresence mode="popLayout">
                      {filteredWeeklyOffs.length === 0 && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-center py-12"
                        >
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", bounce: 0.5 }}
                          >
                            <svg
                              className="w-20 h-20 mx-auto mb-4 text-gray-300"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </motion.div>
                          <p className="text-sm text-gray-500 font-medium mb-2">
                            No weekly off policies created yet
                          </p>
                          <p className="text-xs text-gray-400">
                            Click "Add Weekly Off Policy" to create your first
                            policy
                          </p>
                        </motion.div>
                      )}

                      {filteredWeeklyOffs.map((weeklyOff, idx) => {
                        const active = selectedWeeklyOffId === weeklyOff.id;
                        // Format days string for display
                        const displayDays = weeklyOff.policyRules
                          .map((r) => r.day.slice(0, 3))
                          .join(", ");

                        return (
                          <motion.button
                            key={weeklyOff.id}
                            onClick={() => selectWeeklyOff(weeklyOff.id)}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ delay: idx * 0.05 }}
                            whileHover={{ scale: 1.02, x: 4 }}
                            whileTap={{ scale: 0.98 }}
                            className={`w-full text-left p-4 rounded-xl flex items-center justify-between transition-all duration-300 ${
                              active
                                ? "bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-indigo-600 shadow-md"
                                : "hover:bg-white/80 hover:shadow-sm border-l-4 border-transparent"
                            }`}
                          >
                            <div className="flex-1">
                              <div className="font-semibold text-gray-900 mb-1 truncate">
                                {weeklyOff.policyName}
                              </div>
                              <div className="text-xs text-gray-500 flex items-center gap-1 truncate">
                                <svg
                                  className="w-3 h-3"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M8 7V3m8 4V3m-9 8h10"
                                  />
                                </svg>
                                {displayDays}
                              </div>
                            </div>
                            <div className="text-right ml-3">
                              <div className="text-lg font-bold text-indigo-600">
                                {weeklyOff.employees?.length || 0}
                              </div>
                              <div className="text-xs text-gray-500">staff</div>
                            </div>
                          </motion.button>
                        );
                      })}
                    </AnimatePresence>
                  </motion.div>
                </motion.aside>

                {/* RIGHT CONTENT (Weekly Off Details) */}
                <section className="col-span-12 md:col-span-8 lg:col-span-9 p-8">
                  {selectedWeeklyOffId ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      {/* Weekly Off Title and Code */}
                      <div className="mb-6">
                        <motion.h3
                          className="text-3xl font-bold text-gray-900 mb-2"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          {selectedItem.policyName}
                        </motion.h3>
                        <motion.div
                          className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-semibold"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.1 }}
                        >
                          {selectedItem.code}
                        </motion.div>
                      </div>

                      {/* Detail Tabs: Summary | Employees | Track Off Versions */}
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
                                      ? "text-indigo-600"
                                      : "text-gray-500 hover:text-indigo-600"
                                  }`}
                                >
                                  {tab}
                                  {detailTab === tab && (
                                    <motion.div
                                      layoutId="detailTabIndicator"
                                      className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full"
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
                          {/* Assign Employee Button */}
                          {detailTab === "Employees" && (
                            <motion.button
                              onClick={() => setShowAssignEmployeeModal(true)}
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.97 }}
                              className="px-4 py-2 text-sm font-semibold bg-indigo-500 text-white rounded-lg shadow-md hover:bg-indigo-600 transition-colors flex items-center gap-1"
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

                      {/* Tab Content */}
                      <AnimatePresence mode="wait">
                        {/* WEEKLY OFF SUMMARY TAB (MODIFIED for image style) */}
                        {detailTab === "Summary" && (
                          <motion.div
                            key="weeklyoff-summary"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.4 }}
                          >
                            <div className="space-y-6">
                              {/* Policy Details Section */}
                              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                                <div className="text-xs font-bold text-gray-400 tracking-wider mb-4 border-b pb-2">
                                  POLICY DETAILS
                                </div>
                                <div className="overflow-x-auto">
                                  <table className="min-w-full divide-y divide-gray-100">
                                    <thead className="bg-gray-50">
                                      <tr>
                                        <th className="px-4 py-2 text-left text-xs font-bold text-gray-600 uppercase w-1/2">
                                          WEEKLY OFFS
                                        </th>
                                        <th className="px-4 py-2 text-left text-xs font-bold text-gray-600 uppercase w-1/2">
                                          DAY OFF
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-100">
                                      {selectedItem.policyRules.map(
                                        (rule, idx) => (
                                          <tr
                                            key={idx}
                                            className="hover:bg-gray-50 transition-colors"
                                          >
                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                              All {rule.day}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                              {rule.type}
                                            </td>
                                          </tr>
                                        )
                                      )}
                                    </tbody>
                                  </table>
                                </div>
                              </div>

                              {/* Assigned Staff Overview Section */}
                              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                                <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                  <div className="w-1 h-4 bg-purple-600 rounded-full" />{" "}
                                  ASSIGNED STAFF (
                                  {selectedItem.employees.length})
                                </div>
                                {selectedItem.employees.length > 0 ? (
                                  <div className="flex flex-wrap gap-3">
                                    {employeesInCurrentItem
                                      .slice(0, 10)
                                      .map((emp) => (
                                        <div
                                          key={emp.id}
                                          className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-full text-sm font-medium border border-gray-200 shadow-sm cursor-pointer hover:bg-indigo-50 transition"
                                          onClick={() =>
                                            handleEmployeeClick(emp)
                                          }
                                        >
                                          <div className="w-6 h-6 bg-indigo-500 rounded-full text-white flex items-center justify-center text-xs">
                                            {emp.name
                                              .split(" ")
                                              .map((n) => n[0])
                                              .join("")
                                              .toUpperCase()
                                              .slice(0, 2)}
                                          </div>
                                          {emp.name}
                                        </div>
                                      ))}
                                    {selectedItem.employees.length > 10 && (
                                      <div className="flex items-center px-3 py-2 bg-white rounded-full text-sm font-medium border border-gray-200 shadow-sm text-gray-500">
                                        +{selectedItem.employees.length - 10}{" "}
                                        more...
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-sm text-gray-500 italic">
                                    No staff assigned yet. Click "Employees" tab
                                    to assign.
                                  </p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {/* EMPLOYEES TAB (Weekly Off) */}
                        {detailTab === "Employees" && selectedWeeklyOffId && (
                          <motion.div
                            key="employees-weeklyoff"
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
                                {/* Individual Employee Detail View (omitted for brevity) */}
                                <div className="flex items-center justify-between mb-6">
                                  <h4 className="text-2xl font-bold text-gray-900">
                                    {selectedEmployee.name}
                                  </h4>
                                  <motion.button
                                    onClick={() => setSelectedEmployee(null)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="text-sm text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-indigo-50 transition"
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
                                {/* Details for employee */}
                                <div className="space-y-6">
                                  <div>
                                    <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                      <div className="w-1 h-4 bg-indigo-600 rounded-full" />
                                      ASSIGNED POLICY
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
                                        <div className="col-span-2">
                                          <span className="text-gray-500 font-medium">
                                            Off Days:
                                          </span>
                                          <div className="flex flex-wrap gap-2 mt-2">
                                            {selectedItem.policyRules.map(
                                              (rule, idx) => (
                                                <span
                                                  key={idx}
                                                  className="px-2 py-1 bg-green-50 text-green-700 rounded text-xs font-medium"
                                                >
                                                  {rule.day} (
                                                  {rule.type.split(" ")[0]})
                                                </span>
                                              )
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-xs font-bold text-gray-400 tracking-wider mb-3 flex items-center gap-2">
                                      <div className="w-1 h-4 bg-purple-600 rounded-full" />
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
                                            {selectedEmployee.id}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            ) : (
                              /* Assigned Employee List View (Weekly Off) */
                              <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200/50 shadow-lg">
                                {currentAssignedEmployees.length === 0 ? (
                                  <div className="text-center py-12">
                                    <div className="text-sm text-gray-500 font-medium">
                                      No employees assigned to this weekly off
                                      policy yet. Click 'Assign Staff' to add
                                      employees.
                                    </div>
                                  </div>
                                ) : (
                                  <div>
                                    {/* Header with Search (RESTORED) */}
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
                                            setEmployeeSearchTerm(
                                              e.target.value
                                            )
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
                                      employeesInCurrentItem={
                                        employeesInCurrentItem
                                      }
                                      toggleAssignment={toggleAssignment}
                                      handleEmployeeClick={handleEmployeeClick}
                                    />
                                  </div>
                                )}
                              </div>
                            )}
                          </motion.div>
                        )}
                        {/* TRACK OFF VERSIONS TAB */}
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
                    /* Placeholder when no weekly off is selected */
                    <div className="text-center py-16 text-gray-500">
                      <svg
                        className="w-20 h-20 mx-auto mb-4 text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <p className="font-medium">
                        Select a Weekly Off policy to view details
                      </p>
                    </div>
                  )}
                </section>
              </div>
            </motion.div>
          )}

          {/* SHIFT & WEEKLY OFF RULES CONTENT (omitted for brevity) */}
          {primaryTab === "Shifts & Weekly Offs" &&
            tertiaryTab === "Shift & Weekly Off Rules" && (
              <motion.div
                key="rules"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.6 }}
                className="p-8 bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20"
              >
                <div className="text-center py-16">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", bounce: 0.5 }}
                  >
                    <svg
                      className="w-24 h-24 mx-auto mb-4 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                      ></path>
                    </svg>
                  </motion.div>
                  <p className="text-gray-700 text-lg font-semibold">
                    <strong>Shift & Weekly Off Rules</strong> section coming
                    soon
                  </p>
                </div>
              </motion.div>
            )}

          {/* SHIFT ALLOWANCE CONTENT (omitted for brevity) */}
          {primaryTab === "Shift Allowance" && (
            <motion.div
              key="allowance"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.6 }}
              className="p-8 bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20"
            >
              <div className="text-center py-16">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", bounce: 0.5 }}
                >
                  <svg
                    className="w-24 h-24 mx-auto mb-4 text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </motion.div>
                <p className="text-gray-700 text-lg font-semibold">
                  <strong>Shift Allowance</strong> section coming soon
                </p>
              </div>
            </motion.div>
          )}

          {/* ASSIGNMENTS CONTENT (omitted for brevity) */}
          {primaryTab === "Assignments" && (
            <motion.div
              key="assignments"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6 }}
              className="p-8 bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20"
            >
              <div className="text-center py-16">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", bounce: 0.5 }}
                >
                  <svg
                    className="w-24 h-24 mx-auto mb-4 text-pink-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                    />
                  </svg>
                </motion.div>
                <p className="text-gray-700 text-lg font-semibold">
                  <strong>Assignments</strong> section coming soon
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ADD SHIFT MODAL - (omitted for brevity) */}
      <AnimatePresence>
        {showAddShiftModal && (
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAddShiftModal(false)}
          >
            <motion.div
              className="bg-white rounded-3xl p-8 w-full max-w-3xl shadow-2xl relative overflow-hidden"
              initial={{ scale: 0.9, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 50 }}
              transition={{ type: "spring", bounce: 0.3 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600" />

              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
                  <svg
                    className="w-8 h-8 text-indigo-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  Add New Shift
                </h3>
                <motion.button
                  className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition"
                  onClick={() => setShowAddShiftModal(false)}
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

              <form onSubmit={handleAddShift} className="space-y-6">
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-12 sm:col-span-6">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Shift Name
                    </label>
                    <input
                      type="text"
                      value={newShift.name}
                      onChange={(e) =>
                        setNewShift((p) => ({ ...p, name: e.target.value }))
                      }
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                      placeholder="e.g., Morning Shift"
                      required
                    />
                  </div>
                  <div className="col-span-12 sm:col-span-3">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Shift Code
                    </label>
                    <input
                      type="text"
                      value={newShift.code}
                      onChange={(e) =>
                        setNewShift((p) => ({ ...p, code: e.target.value }))
                      }
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                      placeholder="e.g., MS"
                      required
                    />
                  </div>
                  <div className="col-span-12 sm:col-span-3">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Break (mins)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newShift.breakDurationMins}
                      onChange={(e) =>
                        setNewShift((p) => ({
                          ...p,
                          breakDurationMins: e.target.value,
                        }))
                      }
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                      placeholder="60"
                    />
                  </div>
                  <div className="col-span-12 sm:col-span-6">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={newShift.startTime}
                      onChange={(e) =>
                        setNewShift((p) => ({
                          ...p,
                          startTime: e.target.value,
                        }))
                      }
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                      required
                    />
                  </div>
                  <div className="col-span-12 sm:col-span-6">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={newShift.endTime}
                      onChange={(e) =>
                        setNewShift((p) => ({ ...p, endTime: e.target.value }))
                      }
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                      required
                    />
                  </div>
                </div>

                {/* Days Selection */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">
                    Select Working Days
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 border-2 border-gray-200 rounded-xl p-4 bg-gray-50">
                    {daysOfWeek.map((d) => (
                      <motion.label
                        key={d}
                        className="flex items-center gap-2 text-sm cursor-pointer p-2 rounded-lg hover:bg-white transition"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <input
                          type="checkbox"
                          checked={newShift.days.includes(d)}
                          onChange={() => toggleShiftDay(d)}
                          className="w-4 h-4 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                        />
                        <span className="font-medium text-gray-700">{d}</span>
                      </motion.label>
                    ))}
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end gap-3 pt-4">
                  <motion.button
                    type="button"
                    onClick={() => setShowAddShiftModal(false)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 font-semibold text-gray-700 transition-all"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all"
                  >
                    Save Shift
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADD WEEKLY OFF MODAL (Employee selection REMOVED) */}
      <AnimatePresence>
        {showAddWeeklyOffModal && (
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAddWeeklyOffModal(false)}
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
                  <svg
                    className="w-8 h-8 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  Add New Weekly Off Policy
                </h3>
                <motion.button
                  className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition"
                  onClick={() => setShowAddWeeklyOffModal(false)}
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

              <form onSubmit={handleAddWeeklyOff} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Policy Name
                    </label>
                    <input
                      type="text"
                      value={newWeeklyOff.policyName}
                      onChange={(e) =>
                        setNewWeeklyOff((p) => ({
                          ...p,
                          policyName: e.target.value,
                        }))
                      }
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                      placeholder="e.g., Weekend Off"
                      required
                    />
                  </div>

                  {/* Policy Rules Section */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Policy Rules
                    </label>
                    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                      {newWeeklyOff.policyRules.map((rule, index) => (
                        <div
                          key={index}
                          className="flex items-center space-x-3"
                        >
                          <div className="w-1/2">
                            <label className="block text-xs font-semibold text-gray-500 mb-1">
                              Day
                            </label>
                            <select
                              value={rule.day}
                              onChange={(e) =>
                                updateWeeklyOffRule(
                                  index,
                                  "day",
                                  e.target.value
                                )
                              }
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                              {daysOfWeek.map((d) => (
                                <option
                                  key={d}
                                  value={d}
                                  disabled={newWeeklyOff.policyRules.some(
                                    (r, i) => i !== index && r.day === d
                                  )}
                                >
                                  {d}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="w-1/2">
                            <label className="block text-xs font-semibold text-gray-500 mb-1">
                              Type
                            </label>
                            <select
                              value={rule.type}
                              onChange={(e) =>
                                updateWeeklyOffRule(
                                  index,
                                  "type",
                                  e.target.value
                                )
                              }
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                              {offTypes.map((type) => (
                                <option key={type} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>
                          </div>

                          {newWeeklyOff.policyRules.length > 1 && (
                            <motion.button
                              type="button"
                              onClick={() => removeWeeklyOffRule(index)}
                              className="text-gray-400 hover:text-red-500 p-2 transition mt-auto"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3"
                                ></path>
                              </svg>
                            </motion.button>
                          )}
                        </div>
                      ))}

                      {/* Add Another Day Button */}
                      {newWeeklyOff.policyRules.length < daysOfWeek.length && (
                        <motion.button
                          type="button"
                          onClick={addWeeklyOffRule}
                          className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold flex items-center gap-1 mt-2"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          + Add another day
                        </motion.button>
                      )}
                    </div>
                  </div>

                  {/* Select Employees - REMOVED AS REQUESTED */}
                  {/* The previous placeholder block is now completely removed */}
                </div>

                {/* Form Actions */}
                <div className="flex justify-end gap-3 pt-4">
                  <motion.button
                    type="button"
                    onClick={() => setShowAddWeeklyOffModal(false)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 font-semibold text-gray-700 transition-all"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="submit"
                    disabled={
                      newWeeklyOff.policyRules.length === 0 ||
                      !newWeeklyOff.policyName
                    }
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                      newWeeklyOff.policyRules.length === 0 ||
                      !newWeeklyOff.policyName
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40"
                    }`}
                  >
                    Save Weekly Off
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ASSIGN EMPLOYEE MODAL (SHARED) - UPDATED LOCKING LOGIC */}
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
                  Assign Staff to:{" "}
                  <span
                    className={`${
                      isShiftActive ? "text-indigo-600" : "text-green-600"
                    }`}
                  >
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

              {/* Search Bar for All Employees */}
              <div className="mb-6">
                <motion.div className="relative" whileHover={{ scale: 1.01 }}>
                  <input
                    type="text"
                    placeholder="Search all available employees..."
                    value={allEmployeeSearchTerm}
                    onChange={(e) => setAllEmployeeSearchTerm(e.target.value)}
                    className="w-full px-4 py-3 pl-10 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-400 outline-none bg-white transition-all duration-300 placeholder-gray-400"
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
                  {masterEmployeeList.length} total employees.
                </p>
              </div>

              {/* Employee List with Assign/Remove Buttons - MODIFIED LOCKING LOGIC */}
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
                              No employees match your search criteria.
                            </td>
                          </tr>
                        ) : (
                          filteredAllEmployees.map((empDetail, idx) => {
                            const isAssignedToCurrent =
                              currentAssignedEmployees.includes(empDetail.name);

                            // Check occupancy based on the active tab type, excluding the current item's assignments
                            const isOccupiedByOther = isShiftActive
                              ? occupiedShiftEmployees.has(empDetail.name)
                              : occupiedWeeklyOffEmployees.has(
                                empDetail.name
                              );

                            const canAssign = !isOccupiedByOther;

                            let statusText = "Available";
                            if (isAssignedToCurrent) {
                              statusText = "Assigned Here";
                            } else if (isOccupiedByOther) {
                              statusText = isShiftActive
                                ? "Assigned to Other Shift"
                                : "Assigned to Other Policy";
                            }

                            return (
                              <motion.tr
                                key={empDetail.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ delay: idx * 0.02 }}
                                whileHover={{
                                  backgroundColor: isOccupiedByOther
                                    ? "rgb(254, 242, 242)"
                                    : "rgb(249, 250, 251)",
                                }}
                                className={`transition-all duration-200 ${
                                  isOccupiedByOther ? "opacity-50" : ""
                                }`}
                              >
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold text-xs">
                                      {empDetail.name
                                        .split(" ")
                                        .map((n) => n[0])
                                        .join("")
                                        .toUpperCase()
                                        .slice(0, 2)}
                                    </div>
                                    <span className="text-sm font-semibold text-gray-900">
                                      {empDetail.name}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 hidden sm:table-cell">
                                  {empDetail.job_title}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm hidden md:table-cell">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                      isAssignedToCurrent
                                        ? "bg-green-100 text-green-800"
                                        : isOccupiedByOther
                                        ? "bg-yellow-100 text-yellow-800"
                                        : "bg-gray-100 text-gray-600"
                                    }`}
                                  >
                                    {statusText}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                  <motion.button
                                    onClick={() =>
                                      toggleAssignment(empDetail.name)
                                    }
                                    disabled={!canAssign && !isAssignedToCurrent} // Disable if assigned elsewhere AND not assigned here
                                    whileHover={
                                      canAssign || isAssignedToCurrent ? { scale: 1.05 } : {}
                                    }
                                    whileTap={canAssign || isAssignedToCurrent ? { scale: 0.95 } : {}}
                                    className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${
                                      isAssignedToCurrent
                                        ? "bg-red-50 text-red-600 hover:bg-red-100"
                                        : canAssign
                                        ? "bg-indigo-500 text-white hover:bg-indigo-600 shadow-md"
                                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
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
                  </table >
                </div >
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div >
  );
};

export default ShiftManagement;