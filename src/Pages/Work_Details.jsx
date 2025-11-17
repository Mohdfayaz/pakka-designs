import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Siderbar";
import { formDataStorage } from "../utils/formDataStorage";
import { shiftAPI } from "../utils/api";

export default function WorkDetailsForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const empIdFromURL = queryParams.get("emp_id") || "";
  const [saved, setSaved] = useState(false);
  const savedWorkData = formDataStorage.getStepData("work_details");
  const empIdFromStorage = formDataStorage.getEmployeeId();
  const effectiveEmpId = empIdFromURL || empIdFromStorage;

  // Dropdown options state
  const [shiftOptions, setShiftOptions] = useState([]);
  const [weeklyOffOptions, setWeeklyOffOptions] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [formData, setFormData] = useState(
    savedWorkData || {
      emp_id: effectiveEmpId,
      shift: "",
      shift_code: "",
      leave_plan: "",
      week_off: "",
      week_off_code: "",
      holiday_list: "",
      attendance_track: "",
      isOnBoarding_required: true,
      isDevice_required: true,
    }
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch dropdown options on mount
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        setLoadingOptions(true);
        
        // Fetch shift options
        const shiftResponse = await shiftAPI.getShiftOptions();
        if (shiftResponse.data.msg_type === "success") {
          setShiftOptions(shiftResponse.data.data || []);
        }

        // Fetch weekly off options
        const weeklyOffResponse = await shiftAPI.getWeeklyOffOptions();
        if (weeklyOffResponse.data.msg_type === "success") {
          setWeeklyOffOptions(weeklyOffResponse.data.data || []);
        }

        console.log("✅ Dropdown options loaded");
      } catch (err) {
        console.error("Error fetching dropdown options:", err);
        setError("Failed to load shift/weekly off options");
      } finally {
        setLoadingOptions(false);
      }
    };

    fetchOptions();
  }, []);

  // Save to sessionStorage whenever formData changes
  useEffect(() => {
    if (formData.emp_id) {
      formDataStorage.saveStepData("work_details", formData);
    }
  }, [formData]);

  // Update emp_id if URL changes
  useEffect(() => {
    if (empIdFromURL) {
      setFormData((prev) => ({
        ...prev,
        emp_id: empIdFromURL,
      }));
    }
  }, [empIdFromURL]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError("");
  };

  // Handle shift selection
  const handleShiftChange = (e) => {
    const selectedShiftId = e.target.value;
    const selectedShift = shiftOptions.find(
      (shift) => shift.Shift_id === selectedShiftId
    );

    if (selectedShift) {
      setFormData((prev) => ({
        ...prev,
        shift: selectedShift.Shift_name,
        shift_code: selectedShift.Shift_code,
      }));
      console.log("✅ Selected shift:", selectedShift.Shift_name, selectedShift.Shift_code);
    }
    if (error) setError("");
  };

  // Handle weekly off selection
  const handleWeeklyOffChange = (e) => {
    const selectedPolicyId = e.target.value;
    const selectedPolicy = weeklyOffOptions.find(
      (policy) => policy.Policy_id === selectedPolicyId
    );

    if (selectedPolicy) {
      setFormData((prev) => ({
        ...prev,
        week_off: selectedPolicy.Policy_name,
        week_off_code: selectedPolicy.Policy_code,
      }));
      console.log("✅ Selected weekly off:", selectedPolicy.Policy_name, selectedPolicy.Policy_code);
    }
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validation
    const requiredFields = [
      "emp_id",
      "shift",
      "shift_code",
      "leave_plan",
      "week_off",
      "week_off_code",
      "holiday_list",
      "attendance_track",
    ];

    for (let field of requiredFields) {
      if (!formData[field]) {
        setError(`${field.replace(/_/g, " ")} is required`);
        return;
      }
    }

    try {
      setLoading(true);
      console.log("✅ Work details saved to sessionStorage:", formData);
      alert("Work details saved! Please continue to Bank Details.");
      navigate(`/bank-details?emp_id=${formData.emp_id}`);
    } catch (err) {
      console.error("Error:", err);
      setError("Error saving work details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1">
        <Header />
        <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md">
          {/* Stepper */}
          <div className="flex justify-between mb-6">
            <div className="px-4 py-2 rounded-full bg-gray-200">
              1 BASIC DETAILS
            </div>
            <div className="px-4 py-2 rounded-full bg-gray-200">
              2 JOB DETAILS
            </div>
            <div className="px-4 py-2 rounded-full bg-purple-600 text-white">
              3 WORK DETAILS
            </div>
          </div>

          {savedWorkData && (
            <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
              ℹ️ Previously entered data has been restored
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          {loadingOptions && (
            <div className="mb-4 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
              ⏳ Loading shift and weekly off options...
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <h2 className="text-lg font-semibold mb-4">Work Details</h2>

            <div className="grid grid-cols-2 gap-4">
              {/* Employee ID */}
              <div>
                <label className="block mb-1 font-medium">Employee ID*</label>
                <input
                  name="emp_id"
                  value={formData.emp_id}
                  readOnly
                  className="w-full border rounded p-2 bg-gray-100 cursor-not-allowed"
                />
              </div>

              {/* Shift Dropdown */}
              <div>
                <label className="block mb-1 font-medium">Shift*</label>
                <select
                  name="shift"
                  value={
                    shiftOptions.find(
                      (s) => s.Shift_name === formData.shift
                    )?.Shift_id || ""
                  }
                  onChange={handleShiftChange}
                  className="w-full border rounded p-2"
                  required
                  disabled={loadingOptions}
                >
                  <option value="">-- Select Shift --</option>
                  {shiftOptions.map((shift) => (
                    <option key={shift.Shift_id} value={shift.Shift_id}>
                      {shift.Shift_name} ({shift.Shift_code})
                    </option>
                  ))}
                </select>
                {formData.shift_code && (
                  <p className="text-xs text-gray-500 mt-1">
                    Code: {formData.shift_code}
                  </p>
                )}
              </div>

              {/* Leave Plan */}
              <div>
                <label className="block mb-1 font-medium">Leave Plan*</label>
                <input
                  name="leave_plan"
                  value={formData.leave_plan}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  placeholder="Enter leave plan"
                  required
                />
              </div>

              {/* Weekly Off Dropdown */}
              <div>
                <label className="block mb-1 font-medium">Week Off*</label>
                <select
                  name="week_off"
                  value={
                    weeklyOffOptions.find(
                      (p) => p.Policy_name === formData.week_off
                    )?.Policy_id || ""
                  }
                  onChange={handleWeeklyOffChange}
                  className="w-full border rounded p-2"
                  required
                  disabled={loadingOptions}
                >
                  <option value="">-- Select Weekly Off Policy --</option>
                  {weeklyOffOptions.map((policy) => (
                    <option key={policy.Policy_id} value={policy.Policy_id}>
                      {policy.Policy_name} ({policy.Policy_code})
                    </option>
                  ))}
                </select>
                {formData.week_off_code && (
                  <p className="text-xs text-gray-500 mt-1">
                    Code: {formData.week_off_code}
                  </p>
                )}
              </div>

              {/* Holiday List */}
              <div>
                <label className="block mb-1 font-medium">Holiday List*</label>
                <input
                  name="holiday_list"
                  value={formData.holiday_list}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  placeholder="Enter holiday list"
                  required
                />
              </div>

              {/* Attendance Track */}
              <div>
                <label className="block mb-1 font-medium">
                  Attendance Track*
                </label>
                <input
                  name="attendance_track"
                  value={formData.attendance_track}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  placeholder="Enter attendance tracking method"
                  required
                />
              </div>
            </div>

            {/* Toggle Switches Section */}
            <div className="mt-6">
              <div className="grid grid-cols-2 gap-4">
                {/* OnBoarding Required Toggle */}
                <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      OnBoarding Required*
                    </label>
                    <p className="text-xs text-gray-500">
                      Employee must complete onboarding
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      console.log(`=== TOGGLE CHANGE DEBUG ===`);
                      console.log(`Toggle: isOnBoarding_required`);
                      console.log(`Current value:`, formData.isOnBoarding_required);
                      console.log(`New value will be:`, !formData.isOnBoarding_required);
                      console.log(`===========================`);
                      setFormData((prev) => ({
                        ...prev,
                        isOnBoarding_required: !prev.isOnBoarding_required,
                      }));
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      formData.isOnBoarding_required
                        ? "bg-blue-600"
                        : "bg-gray-200"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        formData.isOnBoarding_required
                          ? "translate-x-6"
                          : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* Device Required Toggle */}
                <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Device Required*
                    </label>
                    <p className="text-xs text-gray-500">
                      Employee needs device allocation
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      console.log(`=== TOGGLE CHANGE DEBUG ===`);
                      console.log(`Toggle: isDevice_required`);
                      console.log(`Current value:`, formData.isDevice_required);
                      console.log(`New value will be:`, !formData.isDevice_required);
                      console.log(`===========================`);
                      setFormData((prev) => ({
                        ...prev,
                        isDevice_required: !prev.isDevice_required,
                      }));
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      formData.isDevice_required
                        ? "bg-blue-600"
                        : "bg-gray-200"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        formData.isDevice_required
                          ? "translate-x-6"
                          : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-6">
              <button
                type="button"
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                onClick={() => {
                  if (saved) {
                    navigate("/home");
                  } else {
                    navigate(-1);
                  }
                }}
                disabled={loading}
              >
                {saved ? "Home" : "Back"}
              </button>

              {!saved ? (
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white rounded disabled:opacity-50 hover:bg-purple-700"
                  disabled={loading || loadingOptions}
                >
                  {loading ? "Saving..." : "Save & Continue"}
                </button>
              ) : (
                <button
                  type="button"
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  onClick={() => navigate("/basic-details")}
                >
                  Add Employee
                </button>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
