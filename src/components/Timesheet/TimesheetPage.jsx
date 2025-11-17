import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import TimesheetWeeklyView from "../../components/Timesheet/TimesheetWeeklyView";
import TimesheetTabs from "../../components/Timesheet/TimesheetTabs";
import { timesheetAPI } from "../../api/timesheetApi";
import { useLocation } from "react-router-dom";
//import { Sidebar } from "lucide-react";
import Sidebar from "../Siderbar"; // check spelling, it's "Siderbar.jsx" in your repo
import Header from "../Header";

const TimesheetPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("all");
  const [timesheets, setTimesheets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  // Add this state at the top with other useState declarations
  const [pastDueTimesheets, setPastDueTimesheets] = useState([]);

  useEffect(() => {
    if (user?.emp_id) {
      fetchTimesheets();
    }
  }, [user, activeTab, currentPage]);

  // Refresh when redirected from email approval/rejection
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const status = params.get("status");
    if (status) {
      fetchTimesheets(); // re-fetch the updated timesheets

      // optional confirmation (replace with toast if you have one)
      alert(`Timesheet ${status}`);

      // clean up URL so alert doesn't repeat on reload
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location.search]);

  // Add this useEffect after the existing ones
  useEffect(() => {
    if (activeTab === "past-due" && user?.emp_id) {
      fetchPastDueTimesheets();
    }
  }, [activeTab, user]);

  // Add this useEffect after your existing useEffects in TimesheetPage.jsx
  useEffect(() => {
    const handleRefreshPastDue = () => {
      if (activeTab === "past-due" && user?.emp_id) {
        fetchPastDueTimesheets();
      }
    };

    // Listen for custom refresh event
    window.addEventListener("refreshPastDue", handleRefreshPastDue);

    return () => {
      window.removeEventListener("refreshPastDue", handleRefreshPastDue);
    };
  }, [activeTab, user]);

  // Add this function after fetchTimesheets
  const fetchPastDueTimesheets = async () => {
    try {
      setLoading(true);
      const response = await timesheetAPI.getPastDueTimesheets(user.emp_id);
      setPastDueTimesheets(response.pastDue || []);
    } catch (error) {
      console.error("Error fetching past due timesheets:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimesheets = async () => {
    try {
      setLoading(true);
      const response = await timesheetAPI.getEmployeeTimesheets(
        user.emp_id,
        activeTab === "all" ? null : activeTab,
        currentPage
      );

      setTimesheets(response.timesheets || []);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      console.error("Error fetching timesheets:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const refreshTimesheets = () => {
    fetchTimesheets();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />

        <div className="flex-1 overflow-y-auto">
          {/* Page title (optional, can delete if duplicate) */}
          <div className="bg-white shadow-sm border-b">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center py-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Timesheets
                  </h1>
                  <p className="text-sm text-gray-500">
                    Manage your weekly time entries
                  </p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-600">
                    Welcome, {user?.NAME || user?.name || "Employee"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Original Timesheet content */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* <TimesheetTabs
              activeTab={activeTab}
              onTabChange={handleTabChange}
            /> */}

            <TimesheetTabs
              activeTab={activeTab}
              onTabChange={handleTabChange}
              pastDueCount={pastDueTimesheets.length}
            />
            {/* ... keep ALL the rest of your content here (Submit New Timesheet, Recent, Past Due, Pagination) */}

            {/* Main Content */}
            <div className="mt-6">
              {activeTab === "all" && (
                <div className="space-y-6">
                  {/* New Timesheet Entry */}
                  <div className="bg-white rounded-lg shadow">
                    <div className="px-6 py-4 border-b border-gray-200">
                      <h2 className="text-lg font-medium text-gray-900">
                        Submit New Timesheet
                      </h2>
                    </div>
                    <div className="p-6">
                      <TimesheetWeeklyView
                        onSubmitSuccess={refreshTimesheets}
                      />
                    </div>
                  </div>

                  {/* Recent Timesheets */}
                  <div className="bg-white rounded-lg shadow">
                    <div className="px-6 py-4 border-b border-gray-200">
                      <h2 className="text-lg font-medium text-gray-900">
                        Recent Timesheets
                      </h2>
                    </div>
                    <div className="overflow-hidden">
                      {loading ? (
                        <div className="flex justify-center items-center py-12">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                      ) : timesheets.length === 0 ? (
                        <div className="text-center py-12">
                          <p className="text-gray-500">No timesheets found</p>
                        </div>
                      ) : (
                        // <div className="overflow-x-auto">
                        //   <table className="min-w-full divide-y divide-gray-200">
                        //     <thead className="bg-gray-50">
                        //       <tr>
                        //         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        //           Week Period
                        //         </th>
                        //         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        //           Project
                        //         </th>
                        //         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        //           Total Hours
                        //         </th>
                        //         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        //           Status
                        //         </th>
                        //         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        //           Submitted
                        //         </th>
                        //         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        //           Manager
                        //         </th>
                        //       </tr>
                        //     </thead>
                        //     <tbody className="bg-white divide-y divide-gray-200">
                        //       {timesheets.map((timesheet) => (
                        //         <tr
                        //           key={timesheet.id}
                        //           className="hover:bg-gray-50"
                        //         >
                        //           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        //             {formatDate(timesheet.week_start_date)} -{" "}
                        //             {formatDate(timesheet.week_end_date)}
                        //           </td>
                        //           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        //             {timesheet.project_name || "N/A"}
                        //           </td>
                        //           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        //             {timesheet.total_hrs || 0} hrs
                        //           </td>
                        //           <td className="px-6 py-4 whitespace-nowrap">
                        //             <span
                        //               className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                        //                 timesheet.status
                        //               )}`}
                        //             >
                        //               {timesheet.status
                        //                 ?.charAt(0)
                        //                 .toUpperCase() +
                        //                 timesheet.status?.slice(1)}
                        //             </span>
                        //           </td>
                        //           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        //             {timesheet.submitted_date
                        //               ? formatDate(timesheet.submitted_date)
                        //               : "Draft"}
                        //           </td>
                        //           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        //             {timesheet.manager_name || "N/A"}
                        //           </td>
                        //         </tr>
                        //       ))}
                        //     </tbody>
                        //   </table>
                        // </div>

                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Week Period
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Project
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Total Hours
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Submitted
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Submitted By
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Approved By
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Manager
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {timesheets.map((timesheet) => (
                                <tr
                                  key={timesheet.id}
                                  className="hover:bg-gray-50"
                                >
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {formatDate(timesheet.week_start_date)} -{" "}
                                    {formatDate(timesheet.week_end_date)}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {timesheet.project_name || "N/A"}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {timesheet.total_hrs || 0} hrs
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <span
                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                        timesheet.status
                                      )}`}
                                    >
                                      {timesheet.status
                                        ?.charAt(0)
                                        .toUpperCase() +
                                        timesheet.status?.slice(1)}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {timesheet.submitted_date
                                      ? formatDate(timesheet.submitted_date)
                                      : "Draft"}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                    {timesheet.submitted_by || "-"}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                    {timesheet.approved_by || "-"}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {timesheet.manager_name || "N/A"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "past-due" && (
                <div className="bg-white rounded-lg shadow">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-medium text-gray-900">
                      Past Due Timesheets
                    </h2>
                  </div>
                  <div className="overflow-hidden">
                    {loading ? (
                      <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      </div>
                    ) : pastDueTimesheets.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-gray-500">No past due timesheets</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Week Period
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Days Overdue
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Action Required
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {pastDueTimesheets.map((pastDue, index) => (
                              <tr key={index} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {formatDate(pastDue.week_start_date)} -{" "}
                                  {formatDate(pastDue.week_end_date)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                      pastDue.type === "missing"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-yellow-100 text-yellow-800"
                                    }`}
                                  >
                                    {pastDue.type === "missing"
                                      ? "Missing"
                                      : "Draft"}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                                  {pastDue.days_overdue} days
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {pastDue.type === "missing"
                                    ? "Submit timesheet"
                                    : "Complete and submit"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex justify-center">
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Previous
                  </button>

                  {[...Array(totalPages)].map((_, index) => (
                    <button
                      key={index + 1}
                      onClick={() => setCurrentPage(index + 1)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        currentPage === index + 1
                          ? "z-10 bg-blue-50 border-blue-500 text-blue-600"
                          : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}

                  <button
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Replace the debug button with this:
<button
  onClick={async () => {
    try {
      const empId = user?.emp_id || "s2i001";
      const response = await fetch(
        `http://localhost:5550/api/timesheet/debug-past-due-flow/${empId}`
      );
      const data = await response.json();
      console.log("Debug Results:", data);
      alert("Debug complete - check console");
    } catch (error) {
      console.error("Debug error:", error);
      alert("Debug failed - check console");
    }
  }}
  className="px-3 py-1 bg-yellow-500 text-white rounded text-sm"
>
  Debug Past Due
</button>;

export default TimesheetPage;