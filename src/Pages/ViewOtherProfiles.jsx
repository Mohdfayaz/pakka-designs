import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";
import Sidebar from "../components/Siderbar";

export default function ViewOtherProfiles() {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const navigate = useNavigate();
  const { user, isAdmin, isHR, isEmployee } = useAuth();

  const API_BASE_URL = "http://localhost:5550";

  // Redirect employees away from this page
  // useEffect(() => {
  //   if (user && isEmployee()) {
  //     navigate('/home');
  //     return;
  //   }
  // }, [user, isEmployee, navigate]);

  // Employees are NOT authorized to view other profiles — show an Access Denied message
  useEffect(() => {
    if (user && isEmployee()) {
      // Show the standard error UI you already have in this component
      setError("Access denied. Only Admin and HR can view other profiles.");
      setLoading(false);
      // do not call loadEmployeesWithRoles() — employees cannot load this data
      return;
    }
  }, [user, isEmployee]);

  useEffect(() => {
    if (user && (isAdmin() || isHR())) {
      loadEmployeesWithRoles();
    }
  }, [user, isAdmin, isHR]);

  useEffect(() => {
    filterEmployees();
  }, [employees, searchTerm, roleFilter]);

  const fetchWithAuth = async (url, options = {}) => {
    const defaultOptions = {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, defaultOptions);

      if (response.status === 401) {
        setError("Session expired. Please log in again.");
        setTimeout(() => navigate("/"), 2000);
        throw new Error("Authentication failed");
      }

      if (response.status === 403) {
        setError("Access denied. You don't have permission to view this data.");
        throw new Error("Access denied");
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return response;
    } catch (error) {
      console.error("Fetch error:", error);
      throw error;
    }
  };

  const loadEmployeesWithRoles = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/Add_Employee/employees-with-roles`
      );
      const data = await response.json();

      if (data.msg_type === "success") {
        setEmployees(data.employees);
      } else {
        setError(data.msg || "Failed to load employees");
      }
    } catch (error) {
      console.error("Error loading employees:", error);
      setError(`Failed to load employee data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const filterEmployees = () => {
    let filtered = employees;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (emp) =>
          emp.Emp_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          emp.First_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          emp.Last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          emp.Work_email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by role
    if (roleFilter !== "All") {
      filtered = filtered.filter((emp) => emp.emp_role === roleFilter);
    }

    setFilteredEmployees(filtered);
  };

  const handleViewProfile = (empId) => {
    navigate(`/profile?emp_id=${empId}`);
  };

  if (!user) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <main className="flex-1">
          <Header />
          <div className="flex justify-center items-center h-full">
            <div className="text-xl">Loading...</div>
          </div>
        </main>
      </div>
    );
  }

  // Access control - only Admin/HR can access
  if (isEmployee()) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <main className="flex-1">
          <Header />
          <div className="flex justify-center items-center h-full">
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <h2 className="text-2xl font-bold text-red-600 mb-4">
                Access Denied
              </h2>
              <p className="text-gray-700 mb-4">
                Employees can only view their own profile.
              </p>
              <button
                onClick={() => navigate("/home")}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Go to Home
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <main className="flex-1">
          <Header />
          <div className="flex justify-center items-center h-full">
            <div className="text-xl">Loading employee data...</div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <main className="flex-1">
          <Header />
          <div className="p-6">
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              <h2 className="font-bold">Error</h2>
              <p>{error}</p>
              <button
                onClick={() => {
                  setError("");
                  loadEmployeesWithRoles();
                }}
                className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1">
        <Header />
        <div className="p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">
              {isAdmin()
                ? "All Profiles (Admin View)"
                : "All Profiles (HR View)"}
            </h1>
            <div className="text-sm text-gray-600">
              Total: {filteredEmployees.length}{" "}
              {roleFilter !== "All"
                ? roleFilter.toLowerCase() + "s"
                : "profiles"}
            </div>
          </div>

          {/* Search and Filter Controls */}
          <div className="bg-white p-4 rounded-lg shadow space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search Input */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Search Employees
                </label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by ID, name, or email..."
                  className="w-full border rounded p-2 focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Role Filter */}
              <div className="md:w-48">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Filter by Role
                </label>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full border rounded p-2 focus:ring-2 focus:ring-purple-500"
                >
                  <option value="All">All Roles</option>
                  <option value="HR">HR Only</option>
                  <option value="Employee">Employee Only</option>
                </select>
              </div>
            </div>
          </div>

          {/* Employee List */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {filteredEmployees.length === 0 ? (
              <div className="p-8 text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No profiles found
                </h3>
                <p className="text-gray-600">
                  {employees.length === 0
                    ? "No employees have been added to the system yet."
                    : "No employees match your search criteria."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Employee ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Account Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredEmployees.map((employee) => (
                      <tr key={employee.Emp_id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {employee.Emp_id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {employee.Display_name ||
                            `${employee.First_name} ${employee.Last_name}`}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {employee.Work_email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              employee.emp_role === "HR"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {employee.emp_role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              employee.user_role
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {employee.user_role ? "Active" : "Pending"}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleViewProfile(employee.Emp_id)}
                            className="text-purple-600 hover:text-purple-900 hover:underline"
                          >
                            View Profile
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Role Distribution Summary */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-3">Role Distribution</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {employees.filter((emp) => emp.emp_role === "HR").length}
                </div>
                <div className="text-sm text-gray-600">HR Members</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {
                    employees.filter((emp) => emp.emp_role === "Employee")
                      .length
                  }
                </div>
                <div className="text-sm text-gray-600">Employees</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {employees.filter((emp) => emp.user_role).length}
                </div>
                <div className="text-sm text-gray-600">Active Accounts</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {employees.filter((emp) => !emp.user_role).length}
                </div>
                <div className="text-sm text-gray-600">Pending Accounts</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
