import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Siderbar";
import { formDataStorage } from "../utils/formDataStorage";

export default function BankDetailsForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const empIdFromURL = queryParams.get("emp_id") || "";
  const [saved, setSaved] = useState(false);
  const savedBankData = formDataStorage.getStepData("bank_details");
  const empIdFromStorage = formDataStorage.getEmployeeId();
  const effectiveEmpId = empIdFromURL || empIdFromStorage;

  // const [formData, setFormData] = useState({
  //   emp_id: empIdFromURL,
  //   bank_name: "",
  //   account_no: "",
  //   account_holder_name: "",
  //   ifsc_code: "",
  // });

  const [formData, setFormData] = useState(
    savedBankData || {
      emp_id: effectiveEmpId,
      bank_name: "",
      account_no: "",
      account_holder_name: "",
      ifsc_code: "",
    }
  );

  // Add useEffect to save data:
  useEffect(() => {
    if (formData.emp_id) {
      formDataStorage.saveStepData("bank_details", formData);
    }
  }, [formData]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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



  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validation
    // const requiredFields = [
    //   "emp_id",
    //   "bank_name",
    //   "account_no",
    //   "account_holder_name",
    //   "ifsc_code",
    // ];
    // for (let field of requiredFields) {
    //   if (!formData[field]) {
    //     setError(`${field.replace("_", " ")} is required`);
    //     return;
    //   }
    // }

    // ✅ NEW: Collect ALL form data and save to database in ONE API call
    try {
      setLoading(true);

      // Get all saved form data
      const basicDetails = formDataStorage.getStepData("basic_details");
      const jobDetails = formDataStorage.getStepData("job_details");
      const workDetails = formDataStorage.getStepData("work_details");
      const bankDetails = formData;

      // Validate we have all data
      if (!basicDetails || !jobDetails || !workDetails) {
        alert("⚠️ Missing form data. Please complete all previous steps.");
        setLoading(false);
        return;
      }

      console.log("=== SUBMITTING ALL FORMS ===");
      console.log("Basic:", basicDetails);
      console.log("Job:", jobDetails);
      console.log("Work:", workDetails);
      console.log("Bank:", bankDetails);

      // ✅ Save everything at once
      const res = await fetch(
        "http://127.0.0.1:5550/api/Add_Employee/save-all-employee-details",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            basicDetails,
            jobDetails,
            workDetails,
            bankDetails,
          }),
        }
      );

      const result = await res.json();

      if (res.ok && result.success) {
        alert(result.message || "✅ Employee registered successfully!");

        // Clear all saved form data
        formDataStorage.clearAllData();

        setSaved(true);

        // Navigate to home or employee list
        setTimeout(() => {
          navigate("/home");
        }, 1000);
      } else {
        setError(result.message || "Error saving employee details");
      }
    } catch (err) {
      console.error("Server error:", err);
      setError("Server error. Please try again.");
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
          {/* <div className="flex justify-between mb-6">
            <div className="px-4 py-2 rounded-full bg-gray-200">
              1 BASIC DETAILS
            </div>
            <div className="px-4 py-2 rounded-full bg-gray-200">
              2 JOB DETAILS
            </div>
            <div className="px-4 py-2 rounded-full bg-gray-200">
              3 WORK DETAILS
            </div>
            <div className="px-4 py-2 rounded-full bg-purple-600 text-white">
              4 BANK DETAILS
            </div>
          </div> */}
          <div className="flex justify-between mb-6">
            <div className="px-4 py-2 rounded-full bg-gray-200">
              1 BASIC DETAILS
            </div>
            <div className="px-4 py-2 rounded-full bg-gray-200">
              2 JOB DETAILS
            </div>
            <div className="px-4 py-2 rounded-full bg-gray-200">
              3 WORK DETAILS
            </div>
            <div className="px-4 py-2 rounded-full bg-purple-600 text-white">
              4 BANK DETAILS (OPTIONAL)
            </div>
          </div>

          {/* Add after stepper and before error message */}
          {savedBankData && (
            <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
              ℹ️ Previously entered data has been restored
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <h2 className="text-lg font-semibold mb-4">Bank Details - (OPTIONAL)</h2>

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
                <label>Bank Name</label>
                <input
                  name="bank_name"
                  value={formData.bank_name}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  //required
                  placeholder="Enter bank name"
                />
              </div>
              <div>
                <label>Account Number</label>
                <input
                  name="account_no"
                  value={formData.account_no}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  //required
                  placeholder="Enter account number"
                />
              </div>
              <div>
                <label>Account Holder Name</label>
                <input
                  name="account_holder_name"
                  value={formData.account_holder_name}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  //required
                  placeholder="Enter account holder name"
                />
              </div>
              <div>
                <label>IFSC Code</label>
                <input
                  name="ifsc_code"
                  value={formData.ifsc_code}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  //required
                  placeholder="Enter IFSC code"
                />
              </div>
            </div>

            <div className="flex justify-between mt-6">
              {/* Left button */}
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

              {/* Right button */}
              {!saved ? (
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white rounded disabled:opacity-50 hover:bg-purple-700"
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save & Complete"}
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
