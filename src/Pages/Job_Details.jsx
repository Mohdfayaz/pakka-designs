import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Siderbar";
import { formDataStorage } from "../utils/formDataStorage";
import { employeeAPI } from "../utils/api";

// Date utility functions
const formatDateForDisplay = (mysqlDate) => {
  if (!mysqlDate) return "";

  try {
    if (mysqlDate.includes("/")) {
      return mysqlDate;
    }

    const date = new Date(mysqlDate);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error("Date display formatting error:", error);
    return mysqlDate;
  }
};

const validateDateFormat = (dateString) => {
  if (!dateString) return false;

  const dateRegex = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
  const match = dateString.match(dateRegex);

  if (!match) return false;

  const day = parseInt(match[1]);
  const month = parseInt(match[2]);
  const year = parseInt(match[3]);

  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  if (year < 1900 || year > 2100) return false;

  const testDate = new Date(year, month - 1, day);
  return (
    testDate.getFullYear() === year &&
    testDate.getMonth() === month - 1 &&
    testDate.getDate() === day
  );
};

export default function JobDetailsForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const empIdFromURL = queryParams.get("emp_id") || "";
  const isEditMode = queryParams.get("edit") === "true";
  const savedJobData = formDataStorage.getStepData("job_details");
  const empIdFromStorage = formDataStorage.getEmployeeId();
  const effectiveEmpId = empIdFromURL || empIdFromStorage;

  const [formData, setFormData] = useState(
    savedJobData || {
      emp_id: effectiveEmpId,
      joining_date: "",
      job_title: "",
      time_type: "",
      business_link: "",
      department: "",
      location: "",
      worker_type: "",
      reporting_manager: "",
      probation_policy: "",
      notice_period: "",
      isTimesheet_required: true,
      isLeaveRequest_required: true,
    }
  );

  const [branches, setBranches] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(false);

  // Fetch branches when work_country (from Basic Details) changes
  useEffect(() => {
    const fetchBranchesForLocation = async () => {
      // Get the work_country from Basic Details
      const basicDetails = formDataStorage.getStepData("basic_details");
      const workCountry = basicDetails?.work_country;

      if (workCountry) {
        setLoadingBranches(true);
        try {
          const response = await employeeAPI.getBranchesByLocation(workCountry);
          setBranches(response.data);
          console.log(`✅ Branches loaded for ${workCountry}:`, response.data);
        } catch (error) {
          console.error("Error fetching branches:", error);
          toast.error("Failed to load branches");
        } finally {
          setLoadingBranches(false);
        }
      }
    };

    fetchBranchesForLocation();
  }, []);

  // Add this useEffect after the existing useEffects:
  useEffect(() => {
    if (formData.emp_id) {
      formDataStorage.saveStepData("job_details", formData);
    }
  }, [formData]);

  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  // ✅ ADD THESE TWO NEW STATES
  const [timeTypes, setTimeTypes] = useState([]);
  const [workerTypes, setWorkerTypes] = useState([]);

  const [probationPolicies, setProbationPolicies] = useState([]);
  const [noticePeriods, setNoticePeriods] = useState([]);

  // Fetch departments on component mount
  useEffect(() => {
    fetchDepartments();
    fetchEmployees();
    fetchTimeTypes(); // ✅ ADD THIS
    fetchWorkerTypes(); // ✅ ADD THIS

    fetchProbationPolicies(); // ✅ ADD THIS
    fetchNoticePeriods(); // ✅ ADD THIS
  }, []);

  useEffect(() => {
    if (empIdFromURL) {
      setFormData((prev) => ({
        ...prev,
        emp_id: empIdFromURL,
      }));

      if (isEditMode) {
        fetchJobDetails(empIdFromURL);
      }
    }
  }, [empIdFromURL, isEditMode]);

  const fetchDepartments = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:5550/api/Add_Employee/departments"
      );

      if (response.ok) {
        const data = await response.json();
        setDepartments(data);
        console.log("Departments loaded:", data);
      } else {
        console.error("Error fetching departments");
      }
    } catch (err) {
      console.error("Error fetching departments:", err);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:5550/api/Add_Employee/employees"
      );

      if (response.ok) {
        const data = await response.json();
        setEmployees(data);
        console.log("Employees loaded:", data);
      } else {
        console.error("Error fetching employees");
      }
    } catch (err) {
      console.error("Error fetching employees:", err);
    }
  };

  // ✅ ADD THIS FUNCTION
  const fetchTimeTypes = async () => {
    try {
      const response = await employeeAPI.getActiveTimeTypes();
      setTimeTypes(response.data);
      console.log("Time types loaded:", response.data);
    } catch (err) {
      console.error("Error fetching time types:", err);
      // Don't show error to user, just use empty array
    }
  };

  // ✅ ADD THIS FUNCTION
  const fetchWorkerTypes = async () => {
    try {
      const response = await employeeAPI.getActiveWorkerTypes();
      setWorkerTypes(response.data);
      console.log("Worker types loaded:", response.data);
    } catch (err) {
      console.error("Error fetching worker types:", err);
      // Don't show error to user, just use empty array
    }
  };

  const fetchProbationPolicies = async () => {
    try {
      const response = await employeeAPI.getActiveProbationPolicies();
      setProbationPolicies(response.data);
      console.log("Probation policies loaded:", response.data);
    } catch (err) {
      console.error("Error fetching probation policies:", err);
    }
  };

  const fetchNoticePeriods = async () => {
    try {
      const response = await employeeAPI.getActiveNoticePeriods();
      setNoticePeriods(response.data);
      console.log("Notice periods loaded:", response.data);
    } catch (err) {
      console.error("Error fetching notice periods:", err);
    }
  };

  const fetchJobDetails = async (empId) => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://127.0.0.1:5550/api/Add_Employee/job-details/${empId}`
      );

      if (response.ok) {
        const jobDetails = await response.json();
        const formattedDate = formatDateForDisplay(jobDetails.Joining_date);

        console.log("=== FETCH JOB DETAILS DEBUG ===");
        console.log("Raw database values:", {
          isTimesheet_required: jobDetails.isTimesheet_required,
          isLeaveRequest_required: jobDetails.isLeaveRequest_required,
        });

        setFormData({
          emp_id: jobDetails.Emp_id || empId,
          joining_date: formattedDate,
          job_title: jobDetails.Job_title || "",
          time_type: jobDetails.Time_type || "",
          business_link: jobDetails.Business_link || "",
          department: jobDetails.Department || "",
          location: jobDetails.Location || "",
          worker_type: jobDetails.Worker_type || "",
          reporting_manager: jobDetails.Reporting_Manager || "",
          probation_policy: jobDetails.Probation_policy || "",
          notice_period: jobDetails.Notice_period || "",
          isTimesheet_required:
            jobDetails.isTimesheet_required === 1 ||
            jobDetails.isTimesheet_required === true,
          isLeaveRequest_required:
            jobDetails.isLeaveRequest_required === 1 ||
            jobDetails.isLeaveRequest_required === true,
        });

        console.log("Converted to form state:", {
          isTimesheet_required:
            jobDetails.isTimesheet_required === 1 ||
            jobDetails.isTimesheet_required === true,
          isLeaveRequest_required:
            jobDetails.isLeaveRequest_required === 1 ||
            jobDetails.isLeaveRequest_required === true,
        });
        console.log("===============================");
      } else if (response.status === 404) {
        setError("No existing job details found. You can create new ones.");
      } else {
        setError("Error fetching job details");
      }
    } catch (err) {
      console.error("Error fetching job details:", err);
      setError("Failed to fetch job details");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const handleToggleChange = (toggleName) => {
    console.log(`=== TOGGLE CHANGE DEBUG ===`);
    console.log(`Toggle: ${toggleName}`);
    console.log(`Current value:`, formData[toggleName]);
    console.log(`New value will be:`, !formData[toggleName]);
    console.log(`===========================`);

    setFormData((prev) => ({
      ...prev,
      [toggleName]: !prev[toggleName],
    }));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") e.preventDefault();
  };

  const validateForm = () => {
    const errors = {};

    const requiredFields = [
      "joining_date",
      "job_title",
      "time_type",
      "business_link",
      "department",
      "location",
      "worker_type",
      "reporting_manager",
      "probation_policy",
      "notice_period",
    ];

    for (let field of requiredFields) {
      if (!formData[field]) {
        errors[field] = "This field is required";
      }
    }

    if (formData.joining_date && !validateDateFormat(formData.joining_date)) {
      errors.joining_date =
        "Please enter date in DD/MM/YYYY format (e.g., 12/12/2020)";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) {
      setError("Please fix the validation errors before continuing.");
      return;
    }

    // ✅ NEW: Just save to sessionStorage and navigate - NO database save
    try {
      setLoading(true);

      const submitData = {
        ...formData,
        isTimesheet_required: formData.isTimesheet_required === true ? 1 : 0,
        isLeaveRequest_required:
          formData.isLeaveRequest_required === true ? 1 : 0,
      };

      console.log("✅ Job details saved to sessionStorage");

      if (!isEditMode) {
        navigate(`/work-details?emp_id=${formData.emp_id}`);
      } else {
        navigate(-1);
      }
    } catch (err) {
      console.error("Error:", err);
      setError("Error saving job details.");
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode && !formData.job_title) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <main className="flex-1">
          <Header />
          <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md">
            <div className="text-center">Loading job details...</div>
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

        <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md">
          {!isEditMode && (
            <div className="flex justify-between mb-6">
              <div className="px-4 py-2 rounded-full bg-gray-200">
                1 BASIC DETAILS
              </div>
              <div className="px-4 py-2 rounded-full bg-purple-600 text-white">
                2 JOB DETAILS
              </div>
              <div className="px-4 py-2 rounded-full bg-gray-200">
                3 WORK DETAILS
              </div>
            </div>
          )}

          {/* Add this after the stepper div and before the error message */}
          {savedJobData && !isEditMode && (
            <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
              ℹ️ Previously entered data has been restored
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
            <h2 className="text-lg font-semibold mb-4">
              {isEditMode ? "Edit Job Details" : "Job Details"}
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label>Employee ID*</label>
                <input
                  name="emp_id"
                  value={formData.emp_id}
                  readOnly
                  className="w-full border rounded p-2 bg-gray-100 cursor-not-allowed"
                />
              </div>

              <div>
                <label>Joining Date*</label>
                <input
                  type="date"
                  name="joining_date"
                  value={
                    formData.joining_date
                      ? (() => {
                          const [day, month, year] =
                            formData.joining_date.split("/");
                          return `${year}-${month}-${day}`;
                        })()
                      : ""
                  }
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value) {
                      const [year, month, day] = value.split("-");
                      const formatted = `${day}/${month}/${year}`;
                      setFormData((prev) => ({
                        ...prev,
                        joining_date: formatted,
                      }));
                    } else {
                      setFormData((prev) => ({
                        ...prev,
                        joining_date: "",
                      }));
                    }
                  }}
                  className={`w-full border rounded p-2 ${
                    validationErrors.joining_date
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {validationErrors.joining_date && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.joining_date}
                  </div>
                )}
              </div>

              <div>
                <label>Job Title*</label>
                <input
                  name="job_title"
                  value={formData.job_title}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.job_title
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {validationErrors.job_title && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.job_title}
                  </div>
                )}
              </div>

              {/* <div>
                <label>Time Type*</label>
                <select
                  name="time_type"
                  value={formData.time_type}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.time_type
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                >
                  <option value="">Select Time Type</option>
                  <option value="Full Time">Full Time</option>
                  <option value="Part Time">Part Time</option>
                </select>
                {validationErrors.time_type && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.time_type}
                  </div>
                )}
              </div> */}

              <div>
                <label>Time Type*</label>
                <select
                  name="time_type"
                  value={formData.time_type}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.time_type
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                >
                  <option value="">Select Time Type</option>
                  {timeTypes.map((type) => (
                    <option key={type.id} value={type.name}>
                      {type.name}
                    </option>
                  ))}
                </select>
                {validationErrors.time_type && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.time_type}
                  </div>
                )}
              </div>

              <div>
                <label>Business Link*</label>
                <input
                  name="business_link"
                  value={formData.business_link}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.business_link
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {validationErrors.business_link && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.business_link}
                  </div>
                )}
              </div>

              <div>
                <label>Department*</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.department
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                {validationErrors.department && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.department}
                  </div>
                )}
              </div>

              {/* <div>
                <label>Location*</label>
                <input
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.location
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {validationErrors.location && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.location}
                  </div>
                )}
              </div> */}

              <div>
                <label>Location*</label>
                <select
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.location
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                  disabled={loadingBranches}
                >
                  <option value="">
                    {loadingBranches ? "Loading branches..." : "Select Branch"}
                  </option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.name}>
                      {branch.name}
                    </option>
                  ))}
                </select>
                {validationErrors.location && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.location}
                  </div>
                )}
                {branches.length === 0 && !loadingBranches && (
                  <p className="text-xs text-gray-500 mt-1">
                    No branches available for the selected country
                  </p>
                )}
              </div>

              {/* <div>
                <label>Worker Type*</label>
                <select
                  name="worker_type"
                  value={formData.worker_type}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.worker_type
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                >
                  <option value="">Select Worker Type</option>
                  <option value="Permanent">Permanent</option>
                  <option value="Intern">Intern</option>
                  <option value="Contract">Contract</option>
                </select>
                {validationErrors.worker_type && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.worker_type}
                  </div>
                )}
              </div> */}

              <div>
                <label>Worker Type*</label>
                <select
                  name="worker_type"
                  value={formData.worker_type}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.worker_type
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                >
                  <option value="">Select Worker Type</option>
                  {workerTypes.map((type) => (
                    <option key={type.id} value={type.name}>
                      {type.name}
                    </option>
                  ))}
                </select>
                {validationErrors.worker_type && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.worker_type}
                  </div>
                )}
              </div>

              {/* <div>

              </div> */}
              <div>
                <label>Reporting Manager*</label>
                <select
                  name="reporting_manager"
                  value={formData.reporting_manager}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.reporting_manager
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                >
                  <option value="">Select Reporting Manager</option>
                  {employees.map((emp) => (
                    <option key={emp.emp_id} value={emp.full_name}>
                      {emp.full_name}
                    </option>
                  ))}
                </select>
                {validationErrors.reporting_manager && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.reporting_manager}
                  </div>
                )}
              </div>

              <div>
                <label>Probation Policy*</label>
                <select
                  name="probation_policy"
                  value={formData.probation_policy}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.probation_policy
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                >
                  <option value="">Select Probation Policy</option>
                  {probationPolicies.map((policy) => (
                    <option key={policy.id} value={policy.name}>
                      {policy.name} ({policy.days} days)
                    </option>
                  ))}
                </select>
                {validationErrors.probation_policy && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.probation_policy}
                  </div>
                )}
              </div>

              <div>
                <label>Notice Period*</label>
                <select
                  name="notice_period"
                  value={formData.notice_period}
                  onChange={handleChange}
                  className={`w-full border rounded p-2 ${
                    validationErrors.notice_period
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                >
                  <option value="">Select Notice Period</option>
                  {noticePeriods.map((period) => (
                    <option key={period.id} value={period.name}>
                      {period.name} ({period.days} days)
                    </option>
                  ))}
                </select>
                {validationErrors.notice_period && (
                  <div className="text-red-500 text-sm mt-1">
                    {validationErrors.notice_period}
                  </div>
                )}
              </div>

              <div className="col-span-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Timesheet Required*
                      </label>
                      <p className="text-xs text-gray-500">
                        Employee must submit timesheets
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleChange("isTimesheet_required")}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        formData.isTimesheet_required
                          ? "bg-blue-600"
                          : "bg-gray-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          formData.isTimesheet_required
                            ? "translate-x-6"
                            : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Leave Request Required*
                      </label>
                      <p className="text-xs text-gray-500">
                        Employee can request leaves
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleChange("isLeaveRequest_required")
                      }
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        formData.isLeaveRequest_required
                          ? "bg-blue-600"
                          : "bg-gray-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          formData.isLeaveRequest_required
                            ? "translate-x-6"
                            : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-6">
              <button
                type="button"
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                onClick={() => navigate(-1)}
                disabled={loading}
              >
                Back
              </button>

              <button
                type="submit"
                className="px-4 py-2 bg-purple-600 text-white rounded disabled:opacity-50 hover:bg-purple-700"
                disabled={loading}
              >
                {loading ? "Saving..." : isEditMode ? "Update" : "Continue"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
