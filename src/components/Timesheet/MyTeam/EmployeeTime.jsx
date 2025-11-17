import React, { useState, useEffect } from "react";
import { timesheetAPI } from "../../../api/timesheetApi";
import Sidebar from "../../Siderbar";
import Header from "../../Header";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";

const EmployeeTime = () => {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const [projects, setProjects] = useState([]);
  const [selectedProjects, setSelectedProjects] = useState([]);

  const [weekStart, setWeekStart] = useState("");
  const [weekEnd, setWeekEnd] = useState("");
  const [timesheets, setTimesheets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [allocationFilter, setAllocationFilter] = useState("all"); // ✅ ADD THIS
  const [filteredTimesheets, setFilteredTimesheets] = useState([]); // ✅ ADD THIS

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredEmployees(employees);
    } else {
      const filtered = employees.filter((e) =>
        e.employee_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredEmployees(filtered);
    }
  }, [searchTerm, employees]);

  // ✅ ADD THIS ENTIRE USEEFFECT
  useEffect(() => {
    if (allocationFilter === "all") {
      setFilteredTimesheets(timesheets);
    } else {
      const filtered = timesheets.filter(
        (t) =>
          t.allocation_type?.toLowerCase() === allocationFilter.toLowerCase()
      );
      setFilteredTimesheets(filtered);
    }
  }, [allocationFilter, timesheets]);

  const fetchEmployees = async () => {
    try {
      const { employees } = await timesheetAPI.getAllEmployees();
      setEmployees(employees);
      setFilteredEmployees(employees);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const handleEmployeeSelect = async (employee) => {
    setSelectedEmployee(employee);
    setSearchTerm(employee.employee_name);
    setShowDropdown(false);
    setProjects([]);
    setSelectedProjects([]);
    setTimesheets([]);
    setError("");

    try {
      const { projects } = await timesheetAPI.getEmployeeProjectsForTime(
        employee.emp_id
      );
      setProjects(projects);
    } catch (error) {
      console.error("Error fetching employee projects:", error);
      setError("Failed to fetch projects for this employee");
    }
  };

  const handleProjectToggle = (projectId) => {
    setSelectedProjects((prev) =>
      prev.includes(projectId)
        ? prev.filter((id) => id !== projectId)
        : [...prev, projectId]
    );
  };

  const handleSelectAllProjects = () => {
    if (selectedProjects.length === projects.length) {
      setSelectedProjects([]);
    } else {
      setSelectedProjects(projects.map((p) => p.id));
    }
  };

  const handleSearch = async () => {
    if (
      !selectedEmployee ||
      selectedProjects.length === 0 ||
      !weekStart ||
      !weekEnd
    ) {
      setError("Please select employee, at least one project, and date range");
      return;
    }

    if (weekStart > weekEnd) {
      setError("Start date must be before end date");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await timesheetAPI.getEmployeeTimeReport(
        selectedEmployee.emp_id,
        selectedProjects.join(","),
        weekStart,
        weekEnd
      );
      setTimesheets(data.timesheets);
      setFilteredTimesheets(data.timesheets); // ✅ ADD THIS

      if (data.timesheets.length === 0) {
        setError(
          `No timesheets found for ${selectedEmployee.employee_name} in selected projects between ${weekStart} and ${weekEnd}`
        );
      }
    } catch (err) {
      console.error("❌ Search error:", err);
      setError(err.message || "Failed to fetch data");
      setTimesheets([]);
    } finally {
      setLoading(false);
    }
  };

  const downloadExcel = () => {
    if (timesheets.length === 0) {
      alert("No data to download");
      return;
    }

    // const excelData = timesheets.map((t) => ({
    //   Employee: `${t.First_name} ${t.Last_name}`,
    //   "Timesheet Period": `${t.week_start} - ${t.week_end}`,
    //   "Date Submitted": t.submitted_date || "N/A",
    //   Client: t.client,
    //   Project: t.project,
    //   Status: t.status.charAt(0).toUpperCase() + t.status.slice(1),
    //   "Billable Hours": parseFloat(t.billable_hrs).toFixed(2),
    //   "Non Billable Hours": parseFloat(t.non_billable_hrs).toFixed(2),
    //   "Total Hours": parseFloat(t.total_hrs).toFixed(2),
    // }));

    const excelData = filteredTimesheets.map((t) => ({
      // ✅ Changed from timesheets
      Employee: `${t.First_name} ${t.Last_name}`,
      "Timesheet Period": `${t.week_start} - ${t.week_end}`,
      "Date Submitted": t.submitted_date || "N/A",
      Client: t.client,
      Project: t.project,
      "Allocation Type": t.allocation_type || "N/A", // ✅ ADD THIS
      Status: t.status.charAt(0).toUpperCase() + t.status.slice(1),
      "Billable Hours": parseFloat(t.billable_hrs).toFixed(2),
      "Non Billable Hours": parseFloat(t.non_billable_hrs).toFixed(2),
      "Total Hours": parseFloat(t.total_hrs).toFixed(2),
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    ws["!cols"] = [
      { wch: 25 },
      { wch: 25 },
      { wch: 15 },
      { wch: 15 },
      { wch: 25 },
      { wch: 15 }, // ✅ ADD THIS (Allocation Type column width)
      { wch: 12 },
      { wch: 15 },
      { wch: 18 },
      { wch: 15 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employee Time");

    const safeName = selectedEmployee.employee_name.replace(
      /[^a-zA-Z0-9]/g,
      "_"
    );
    const fileName = `${safeName}_${weekStart}_${weekEnd}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const downloadPDF = async () => {
    if (timesheets.length === 0) {
      alert("No data to download");
      return;
    }

    const { default: jsPDF } = await import("jspdf");
    await import("jspdf-autotable");

    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(
      selectedEmployee.employee_name,
      doc.internal.pageSize.getWidth() / 2,
      15,
      { align: "center" }
    );

    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    const subtitle = `Employee Project Time - ${weekStart} - ${weekEnd}`;
    doc.text(subtitle, doc.internal.pageSize.getWidth() / 2, 25, {
      align: "center",
    });

    // const tableData = timesheets.map((t) => [
    //   `${t.First_name} ${t.Last_name}`,
    //   `${t.week_start} - ${t.week_end}`,
    //   t.submitted_date || "N/A",
    //   t.client,
    //   t.project,
    //   t.status.charAt(0).toUpperCase() + t.status.slice(1),
    //   parseFloat(t.billable_hrs).toFixed(2),
    //   parseFloat(t.non_billable_hrs).toFixed(2),
    //   parseFloat(t.total_hrs).toFixed(2),
    // ]);

    const tableData = filteredTimesheets.map((t) => [
      // ✅ Changed from timesheets
      `${t.First_name} ${t.Last_name}`,
      `${t.week_start} - ${t.week_end}`,
      t.submitted_date || "N/A",
      t.client,
      t.project,
      t.allocation_type || "N/A", // ✅ ADD THIS
      t.status.charAt(0).toUpperCase() + t.status.slice(1),
      parseFloat(t.billable_hrs).toFixed(2),
      parseFloat(t.non_billable_hrs).toFixed(2),
      parseFloat(t.total_hrs).toFixed(2),
    ]);

    doc.autoTable({
      startY: 35,
      head: [
        [
          "Employee",
          "Timesheet Period",
          "Date Submitted",
          "Client",
          "Project",
          "Allocation Type", // ✅ ADD THIS
          "Status",
          "Billable Hours",
          "Non Billable Hours",
          "Total Hours",
        ],
      ],
      body: tableData,
      theme: "grid",
      headStyles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        fontStyle: "bold",
        lineWidth: 0.5,
        lineColor: [0, 0, 0],
        halign: "center",
      },
      bodyStyles: {
        textColor: [0, 0, 0],
        lineWidth: 0.5,
        lineColor: [0, 0, 0],
      },
      columnStyles: {
        0: { cellWidth: 35, halign: "left" },
        1: { cellWidth: 35, halign: "left" },
        2: { cellWidth: 25, halign: "left" },
        3: { cellWidth: 25, halign: "left" },
        4: { cellWidth: 35, halign: "left" },
        5: { cellWidth: 20, halign: "center" }, // ✅ Allocation Type
        6: { cellWidth: 20, halign: "center" },
        7: { cellWidth: 25, halign: "right" },
        8: { cellWidth: 30, halign: "right" },
        9: { cellWidth: 25, halign: "right" },
      },
      styles: { fontSize: 8, cellPadding: 3 },
      margin: { left: 10, right: 10 },
    });

    const safeName = selectedEmployee.employee_name.replace(
      /[^a-zA-Z0-9]/g,
      "_"
    );
    const fileName = `${safeName}_${weekStart}_${weekEnd}.pdf`;
    doc.save(fileName);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">Employee Time</h1>

            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="grid grid-cols-2 gap-4 mb-4">
                {/* Employee Search */}
                <div className="relative">
                  <label className="block text-sm font-medium mb-1">
                    Select Employee
                  </label>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setShowDropdown(true);
                    }}
                    onFocus={() => setShowDropdown(true)}
                    placeholder="Search employee..."
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                  {showDropdown && filteredEmployees.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {filteredEmployees.map((e) => (
                        <div
                          key={e.emp_id}
                          onClick={() => handleEmployeeSelect(e)}
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                        >
                          {e.employee_name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Projects Selection */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Select Projects
                  </label>
                  <div className="border rounded-lg p-3 max-h-40 overflow-y-auto bg-gray-50">
                    {projects.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        Select an employee first
                      </p>
                    ) : (
                      <>
                        <label className="flex items-center gap-2 mb-2 font-semibold">
                          <input
                            type="checkbox"
                            checked={
                              selectedProjects.length === projects.length
                            }
                            onChange={handleSelectAllProjects}
                            className="rounded"
                          />
                          <span className="text-sm">Select All</span>
                        </label>
                        <div className="border-t pt-2">
                          {projects.map((p) => (
                            <label
                              key={p.id}
                              className="flex items-center gap-2 mb-1"
                            >
                              <input
                                type="checkbox"
                                checked={selectedProjects.includes(p.id)}
                                onChange={() => handleProjectToggle(p.id)}
                                className="rounded"
                              />
                              <span className="text-sm">{p.project_name}</span>
                            </label>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={weekStart}
                    onChange={(e) => setWeekStart(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={weekEnd}
                    onChange={(e) => setWeekEnd(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    onClick={handleSearch}
                    disabled={loading}
                    className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? "Loading..." : "Search"}
                  </button>
                </div>
              </div>

              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 text-red-800 rounded">
                  ⚠️ {error}
                </div>
              )}
            </div>

            {timesheets.length > 0 && (
              <>
                {/* <div className="flex justify-between items-center mb-4">
                  <div className="text-sm text-gray-600">
                    Showing {timesheets.length} record(s) for{" "}
                    <strong>{selectedEmployee?.employee_name}</strong>
                    <div className="mt-1 text-xs">
                      ✅ Submitted:{" "}
                      <span className="font-semibold text-green-600">
                        {timesheets.filter((t) => t.timesheet_exists).length}
                      </span>{" "}
                      | ❌ Not Submitted:{" "}
                      <span className="font-semibold text-red-600">
                        {timesheets.filter((t) => !t.timesheet_exists).length}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={downloadExcel}
                      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2"
                    >
                      📊 Download Excel
                    </button>
                    <button
                      onClick={downloadPDF}
                      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 flex items-center gap-2"
                    >
                      📄 Download PDF
                    </button>
                  </div>
                </div> */}
                <div className="flex justify-between items-center mb-4">
                  <div className="text-sm text-gray-600">
                    Showing {filteredTimesheets.length} record(s) for{" "}
                    <strong>
                      {timesheets[0]?.project || selectedProject.project_name}
                    </strong>
                    <div className="mt-1 text-xs">
                      ✅ Submitted:{" "}
                      <span className="font-semibold text-green-600">
                        {
                          filteredTimesheets.filter((t) => t.timesheet_exists)
                            .length
                        }
                      </span>{" "}
                      | ❌ Not Submitted:{" "}
                      <span className="font-semibold text-red-600">
                        {
                          filteredTimesheets.filter((t) => !t.timesheet_exists)
                            .length
                        }
                      </span>
                    </div>
                  </div>

                  {/* ✅ ADD THIS FILTER DROPDOWN */}
                  <div className="flex items-center gap-3">
                    <select
                      value={allocationFilter}
                      onChange={(e) => setAllocationFilter(e.target.value)}
                      className="px-3 py-2 border rounded-lg text-sm bg-white"
                    >
                      <option value="all">All Users</option>
                      <option value="billable">Billable Only</option>
                      <option value="non-billable">Non-Billable Only</option>
                    </select>

                    <div className="flex gap-2">
                      <button
                        onClick={downloadExcel}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2"
                      >
                        📊 Download Excel
                      </button>
                      <button
                        onClick={downloadPDF}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 flex items-center gap-2"
                      >
                        📄 Download PDF
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold">
                          Employee Name
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">
                          Timesheet Period
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">
                          Date Submitted
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">
                          Client
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">
                          Project
                        </th>
                        <th className="px-4 py-3 text-center text-sm font-semibold">
                          Allocation Type
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">
                          Status
                        </th>
                        <th className="px-4 py-3 text-right text-sm font-semibold">
                          Billable
                        </th>
                        <th className="px-4 py-3 text-right text-sm font-semibold">
                          Non-Billable
                        </th>
                        <th className="px-4 py-3 text-right text-sm font-semibold">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* {timesheets.map((t, idx) => ( */}
                      {filteredTimesheets.map((t, idx) => (
                        <tr
                          key={idx}
                          className={`border-t hover:bg-gray-50 ${
                            !t.timesheet_exists ? "bg-red-50" : ""
                          }`}
                        >
                          <td className="px-4 py-3">
                            {t.First_name} {t.Last_name}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {t.week_start} - {t.week_end}
                          </td>
                          <td
                            className={`px-4 py-3 text-sm ${
                              !t.timesheet_exists
                                ? "text-red-600 font-semibold"
                                : ""
                            }`}
                          >
                            {t.submitted_date}
                          </td>
                          <td className="px-4 py-3">{t.client}</td>
                          <td className="px-4 py-3">{t.project}</td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                t.allocation_type === "Billable"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {t.allocation_type || "N/A"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                t.status === "approved"
                                  ? "bg-green-100 text-green-800"
                                  : t.status === "pending"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : t.status === "not_submitted"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {t.status === "not_submitted"
                                ? "NOT SUBMITTED"
                                : t.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right font-mono">
                            {t.billable_hrs}
                          </td>
                          <td className="px-4 py-3 text-right font-mono">
                            {t.non_billable_hrs}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold font-mono">
                            {t.total_hrs}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeTime;
