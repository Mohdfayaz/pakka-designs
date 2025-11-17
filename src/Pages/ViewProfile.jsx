import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Header from "../components/Header";
import Sidebar from "../components/Siderbar";
import IdCardModal from "../components/Id Card/IdCardModal";
import HRInitiateExitModal from "../components/exitHR/HRInitiateExitModal.jsx";
import TimesheetWeeklyView from "../components/Timesheet/TimesheetWeeklyView";
import LeaveBalances from "../Pages/PAKKA_Pages/LeaveBalances";
import LeaveHistory from "../Pages/PAKKA_Pages/LeaveHistory";
import RequestLeaveModal from "../Pages/PAKKA_Pages/RequestLeaveModal";
import Assits from "./PAKKA_Pages/Assits.jsx";
import ProfileCompletionRing from "../components/ProfileCompletionRing.jsx";
import { pagesAPI } from "../utils/api"; // Make sure this import exists

// Utility functions for date handling
const formatDateForDisplay = (mysqlDate) => {
  if (!mysqlDate) return "";

  try {
    // Handle different date formats
    if (mysqlDate.includes("/")) {
      return mysqlDate; // Already in DD/MM/YYYY format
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

// Document validation and masking utilities
const validateAadhaar = (aadhaar) => {
  const cleaned = aadhaar.replace(/\s/g, "");
  return /^\d{12}$/.test(cleaned);
};

const validatePAN = (pan) => {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.toUpperCase());
};

const validateDrivingLicense = (license) => {
  const cleaned = license.replace(/\s/g, "");
  // First 2 characters: state code (letters)
  // Next 2 characters: RTO code (digits)
  // Next 4 characters: year (digits)
  // Last 7 characters: serial number (digits)
  return /^[A-Z]{2}\d{2}\d{11}$/.test(cleaned.toUpperCase());
};

const formatAadhaar = (aadhaar) => {
  const cleaned = aadhaar.replace(/\s/g, "");
  return cleaned.replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3");
};

const maskAadhaar = (aadhaar) => {
  const cleaned = aadhaar.replace(/\s/g, "");
  const lastFour = cleaned.slice(-4);
  return `XXXX-XXXX-${lastFour}`;
};

const formatPAN = (pan) => {
  return pan.toUpperCase();
};

const maskPAN = (pan) => {
  const upper = pan.toUpperCase();
  const lastFour = upper.slice(-4);
  return `XXXXXX${lastFour}`;
};

const formatDrivingLicense = (license) => {
  const cleaned = license.replace(/\s/g, "").toUpperCase();
  const stateRTO = cleaned.slice(0, 4);
  const rest = cleaned.slice(4);
  return `${stateRTO} ${rest}`;
};

const validateDateFormat = (dateString) => {
  if (!dateString) return false;

  // Check DD/MM/YYYY format
  const dateRegex = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
  const match = dateString.match(dateRegex);

  if (!match) return false;

  const day = parseInt(match[1]);
  const month = parseInt(match[2]);
  const year = parseInt(match[3]);

  // Validate ranges
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  if (year < 1900 || year > 2100) return false;

  // Create date to validate it exists
  const testDate = new Date(year, month - 1, day);
  return (
    testDate.getFullYear() === year &&
    testDate.getMonth() === month - 1 &&
    testDate.getDate() === day
  );
};
// id card

// InputField component
const InputField = ({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  fieldKey,
  disabled = false,
  validationErrors,
  isEditing,
  canEdit,
}) => (
  <div className="mb-2">
    <strong>{label}:</strong>{" "}
    {isEditing && canEdit && !disabled ? (
      <div>
        <input
          type={type}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`border rounded px-2 py-1 ml-2 ${
            validationErrors[fieldKey] ? "border-red-500" : "border-gray-300"
          }`}
        />
        {validationErrors[fieldKey] && (
          <div className="text-red-500 text-sm mt-1">
            {validationErrors[fieldKey]}
          </div>
        )}
      </div>
    ) : (
      <span className="ml-2">{value || "-"}</span>
    )}
  </div>
);
const DocumentUploadModal = ({
  isOpen,
  onClose,
  documentType,
  category,
  onSave,
  isMyProfile,
  selectedEmpId,
  editMode = false,
  editDocumentId = null,
  initialData = null,
}) => {
  const [formData, setFormData] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [keepExistingFile, setKeepExistingFile] = useState(true);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionResult, setExtractionResult] = useState(null);

  const API_BASE_URL = "http://localhost:5550";

  useEffect(() => {
    if (!isOpen) {
      setFormData({});
      setSelectedFile(null);
      setKeepExistingFile(true);
      setIsExtracting(false);
      setExtractionResult(null);
    } else if (editMode && initialData) {
      setFormData(initialData);
      setKeepExistingFile(true);
    }
  }, [isOpen, editMode, initialData]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // ocr

  const handleFileChangeWithOCR = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    console.log("📁 File selected:", file.name, "Type:", file.type);

    setSelectedFile(file);
    setKeepExistingFile(false);

    // ========== AADHAAR OCR ==========
    const isAadhaarDocument =
      category === "identity" &&
      documentType === "aadhaar" &&
      ["image/jpeg", "image/jpg", "image/png", "application/pdf"].includes(
        file.type
      );

    if (isAadhaarDocument) {
      setIsExtracting(true);
      console.log("🔍 Starting Aadhaar OCR extraction...");

      try {
        const ocrFormData = new FormData();
        ocrFormData.append("aadhaar_image", file);

        const apiUrl = `${API_BASE_URL}/api/ocr/aadhaar`;
        console.log("📤 Sending to:", apiUrl);

        const response = await fetch(apiUrl, {
          method: "POST",
          credentials: "include",
          body: ocrFormData,
        });

        console.log("📥 Response status:", response.status);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        console.log("📊 Aadhaar OCR Result:", result);

        setExtractionResult(result);

        if (result.data) {
          const ocrData = result.data;

          setFormData((prev) => ({
            ...prev,
            aadhaar_number: ocrData.aadhaar_number || prev.aadhaar_number || "",
            name: ocrData.name || prev.name || "",
            date_of_birth: ocrData.date_of_birth || prev.date_of_birth || "",
            gender: ocrData.gender || prev.gender || "",
            address: ocrData.address || prev.address || "",
          }));

          const confidence = result.metadata?.confidence || 0;
          const processingTime = result.metadata?.processingTime || 0;

          console.log("✅ Aadhaar OCR completed! Data extracted:", ocrData);

          if (result.success) {
            alert(
              `✅ Aadhaar data extracted successfully!\n\n` +
                `📊 Confidence: ${confidence.toFixed(1)}%\n` +
                `⏱️ Time: ${processingTime}ms\n\n` +
                `Please review the fields before saving.`
            );
          } else {
            alert(
              `⚠️ ${
                result.message || "Partial extraction - manual review required"
              }\n\n` +
                `📊 Confidence: ${confidence.toFixed(1)}%\n\n` +
                `You can fill the remaining fields manually.`
            );
          }
        }
      } catch (error) {
        console.error("❌ Aadhaar OCR Error:", error);
        alert(
          `❌ Aadhaar OCR processing failed\n\n` +
            `Error: ${error.message}\n\n` +
            `Please fill the form manually.`
        );
      } finally {
        setIsExtracting(false);
        console.log("🏁 Aadhaar OCR process finished");
      }
      return;
    }

    // ========== PAN CARD OCR (NEW - ADD THIS SECTION) ==========
    const isPanDocument =
      category === "identity" &&
      documentType === "pan" &&
      ["image/jpeg", "image/jpg", "image/png", "application/pdf"].includes(
        file.type
      );

    if (isPanDocument) {
      setIsExtracting(true);
      console.log("🔍 Starting PAN Card OCR extraction...");

      try {
        const ocrFormData = new FormData();
        ocrFormData.append("file", file);

        const apiUrl = `${API_BASE_URL}/api/pan/extract`;
        console.log("📤 Sending PAN to:", apiUrl);

        const response = await fetch(apiUrl, {
          method: "POST",
          credentials: "include",
          body: ocrFormData,
        });

        console.log("📥 PAN Response status:", response.status);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        console.log("📊 PAN OCR Result:", result);

        setExtractionResult(result);

        if (result.success && result.data?.parsed_fields) {
          const panData = result.data.parsed_fields;

          setFormData((prev) => ({
            ...prev,
            permanent_account:
              panData.permanent_account || prev.permanent_account || "",
            name: panData.name || prev.name || "",
            date_of_birth: panData.date_of_birth || prev.date_of_birth || "",
            parent_name: panData.parent_name || prev.parent_name || "",
          }));

          const confidence = result.data?.confidence || 0;
          const processingTime = result.data?.processingTime || 0;
          const qualityScore = result.data?.validation?.qualityScore || 0;

          console.log("✅ PAN OCR completed! Data extracted:", panData);

          alert(
            `✅ PAN Card data extracted!\n\n` +
              `📊 Confidence: ${confidence.toFixed(1)}%\n` +
              `⏱️ Processing Time: ${processingTime}ms\n` +
              `🎯 Quality Score: ${qualityScore.toFixed(1)}%\n\n` +
              `${result.message}\n\n` +
              `Please review the fields before saving.`
          );
        } else {
          alert(
            `⚠️ ${
              result.message || "PAN extraction completed with warnings"
            }\n\n` + `Some fields may need manual entry.`
          );
        }
      } catch (error) {
        console.error("❌ PAN OCR Error:", error);
        alert(
          `❌ PAN Card OCR processing failed\n\n` +
            `Error: ${error.message}\n\n` +
            `Please fill the form manually.`
        );
      } finally {
        setIsExtracting(false);
        console.log("🏁 PAN OCR process finished");
      }
      return;
    }

    // ========== VOTER ID OCR (ADD THIS NEW SECTION) ==========
    const isVoterIdDocument =
      category === "identity" &&
      documentType === "voter_id" &&
      ["image/jpeg", "image/jpg", "image/png", "application/pdf"].includes(
        file.type
      );

    if (isVoterIdDocument) {
      setIsExtracting(true);
      console.log("🔍 Starting Voter ID OCR extraction...");

      try {
        const ocrFormData = new FormData();
        ocrFormData.append("file", file);

        const apiUrl = `${API_BASE_URL}/api/voter-id/extract`;
        console.log("📤 Sending Voter ID to:", apiUrl);

        const response = await fetch(apiUrl, {
          method: "POST",
          credentials: "include",
          body: ocrFormData,
        });

        console.log("📥 Voter ID Response status:", response.status);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        console.log("📊 Voter ID OCR Result:", result);

        setExtractionResult(result);

        if (result.success && result.data?.parsed_fields) {
          const voterData = result.data.parsed_fields;

          setFormData((prev) => ({
            ...prev,
            voter_id_number:
              voterData.voter_id_number || prev.voter_id_number || "",
            name: voterData.name || prev.name || "",
            date_of_birth: voterData.date_of_birth || prev.date_of_birth || "",
            parent_spouse_name:
              voterData.parent_spouse_name || prev.parent_spouse_name || "",
            gender: voterData.gender || prev.gender || "",
            address: voterData.address || prev.address || "",
            issued_on: voterData.issued_on || prev.issued_on || "",
          }));

          const confidence = result.metadata?.confidence || 0;
          const processingTime = result.metadata?.processingTime || 0;
          const qualityScore = result.metadata?.qualityScore || 0;

          console.log("✅ Voter ID OCR completed! Data extracted:", voterData);

          alert(
            `✅ Voter ID data extracted!\n\n` +
              `📊 Confidence: ${confidence.toFixed(1)}%\n` +
              `⏱️ Processing Time: ${processingTime}ms\n` +
              `🎯 Quality Score: ${qualityScore.toFixed(1)}%\n\n` +
              `${result.message}\n\n` +
              `Please review the fields before saving.`
          );
        } else {
          alert(
            `⚠️ ${
              result.message || "Voter ID extraction completed with warnings"
            }\n\n` + `Some fields may need manual entry.`
          );
        }
      } catch (error) {
        console.error("❌ Voter ID OCR Error:", error);
        alert(
          `❌ Voter ID OCR processing failed\n\n` +
            `Error: ${error.message}\n\n` +
            `Please fill the form manually.`
        );
      } finally {
        setIsExtracting(false);
        console.log("🏁 Voter ID OCR process finished");
      }
      return;
    }

    // ========== DRIVING LICENSE OCR (ADD THIS NEW SECTION) ==========
    const isDrivingLicenseDocument =
      category === "identity" &&
      documentType === "driving_license" &&
      ["image/jpeg", "image/jpg", "image/png", "application/pdf"].includes(
        file.type
      );

    if (isDrivingLicenseDocument) {
      setIsExtracting(true);
      console.log("🔍 Starting Driving License OCR extraction...");

      try {
        const ocrFormData = new FormData();
        ocrFormData.append("file", file);

        const apiUrl = `${API_BASE_URL}/api/driving-license/extract`;
        console.log("📤 Sending Driving License to:", apiUrl);

        const response = await fetch(apiUrl, {
          method: "POST",
          credentials: "include",
          body: ocrFormData,
        });

        console.log("📥 Driving License Response status:", response.status);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        console.log("📊 Driving License OCR Result:", result);

        setExtractionResult(result);

        if (result.success && result.data?.parsed_fields) {
          const dlData = result.data.parsed_fields;

          setFormData((prev) => ({
            ...prev,
            license_number: dlData.license_number || prev.license_number || "",
            name: dlData.name || prev.name || "",
            date_of_birth: dlData.date_of_birth || prev.date_of_birth || "",
            blood_group: dlData.blood_group || prev.blood_group || "",
            father_name: dlData.father_name || prev.father_name || "",
            issue_date: dlData.issue_date || prev.issue_date || "",
            address: dlData.address || prev.address || "",
          }));

          const confidence = result.metadata?.confidence || 0;
          const processingTime = result.metadata?.processingTime || 0;
          const qualityScore = result.metadata?.qualityScore || 0;

          console.log(
            "✅ Driving License OCR completed! Data extracted:",
            dlData
          );

          alert(
            `✅ Driving License data extracted!\n\n` +
              `📊 Confidence: ${confidence.toFixed(1)}%\n` +
              `⏱️ Processing Time: ${processingTime}ms\n` +
              `🎯 Quality Score: ${qualityScore.toFixed(1)}%\n\n` +
              `${result.message}\n\n` +
              `Please review the fields before saving.`
          );
        } else {
          alert(
            `⚠️ ${
              result.message ||
              "Driving License extraction completed with warnings"
            }\n\n` + `Some fields may need manual entry.`
          );
        }
      } catch (error) {
        console.error("❌ Driving License OCR Error:", error);
        alert(
          `❌ Driving License OCR processing failed\n\n` +
            `Error: ${error.message}\n\n` +
            `Please fill the form manually.`
        );
      } finally {
        setIsExtracting(false);
        console.log("🏁 Driving License OCR process finished");
      }
      return;
    }

    // ========== PASSPORT OCR (ADD THIS NEW SECTION) ==========
    const isPassportDocument =
      category === "identity" &&
      documentType === "passport" &&
      ["image/jpeg", "image/jpg", "image/png", "application/pdf"].includes(
        file.type
      );

    if (isPassportDocument) {
      setIsExtracting(true);
      console.log("🔍 Starting Passport OCR extraction...");

      try {
        const ocrFormData = new FormData();
        ocrFormData.append("file", file);

        const apiUrl = `${API_BASE_URL}/api/passport/extract`;
        console.log("📤 Sending Passport to:", apiUrl);

        const response = await fetch(apiUrl, {
          method: "POST",
          credentials: "include",
          body: ocrFormData,
        });

        console.log("📥 Passport Response status:", response.status);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        console.log("📊 Passport OCR Result:", result);

        setExtractionResult(result);

        if (result.success && result.data?.parsed_fields) {
          const passportData = result.data.parsed_fields;

          setFormData((prev) => ({
            ...prev,
            passport_number:
              passportData.passport_number || prev.passport_number || "",
            name: passportData.name || prev.name || "",
            date_of_birth:
              passportData.date_of_birth || prev.date_of_birth || "",
            gender: passportData.gender || prev.gender || "",
            country_code: passportData.country_code || prev.country_code || "",
            passport_type:
              passportData.passport_type || prev.passport_type || "",
            place_of_birth:
              passportData.place_of_birth || prev.place_of_birth || "",
            place_of_issue:
              passportData.place_of_issue || prev.place_of_issue || "",
            date_of_issue:
              passportData.date_of_issue || prev.date_of_issue || "",
            expires_on: passportData.expires_on || prev.expires_on || "",
            address: passportData.address || prev.address || "",
          }));

          const confidence = result.metadata?.confidence || 0;
          const processingTime = result.metadata?.processingTime || 0;
          const qualityScore = result.metadata?.qualityScore || 0;

          console.log(
            "✅ Passport OCR completed! Data extracted:",
            passportData
          );

          alert(
            `✅ Passport data extracted!\n\n` +
              `📊 Confidence: ${confidence.toFixed(1)}%\n` +
              `⏱️ Processing Time: ${processingTime}ms\n` +
              `🎯 Quality Score: ${qualityScore.toFixed(1)}%\n\n` +
              `${result.message}\n\n` +
              `Please review the fields before saving.`
          );
        } else {
          alert(
            `⚠️ ${
              result.message || "Passport extraction completed with warnings"
            }\n\n` + `Some fields may need manual entry.`
          );
        }
      } catch (error) {
        console.error("❌ Passport OCR Error:", error);
        alert(
          `❌ Passport OCR processing failed\n\n` +
            `Error: ${error.message}\n\n` +
            `Please fill the form manually.`
        );
      } finally {
        setIsExtracting(false);
        console.log("🏁 Passport OCR process finished");
      }
      return;
    }

    // No OCR for other document types
    console.log("ℹ️ OCR skipped - not an Aadhaar or PAN document");
  };

  const getFieldStatus = (fieldName) => {
    if (!extractionResult?.metadata?.validations) return null; // ✅ plural
    return extractionResult.metadata.validations[fieldName];
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
    setKeepExistingFile(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation based on document type
    if (category === "identity") {
      if (documentType === "aadhaar") {
        if (!formData.aadhaar_number) {
          alert("Aadhaar number is required");
          return;
        }
        if (!validateAadhaar(formData.aadhaar_number)) {
          alert("Please enter a valid 12-digit Aadhaar number");
          return;
        }
      }

      if (documentType === "pan") {
        if (!formData.permanent_account) {
          alert("PAN number is required");
          return;
        }
        if (!validatePAN(formData.permanent_account)) {
          alert("Please enter a valid PAN number (format: ABCDE1234F)");
          return;
        }
      }

      if (documentType === "driving_license") {
        if (!formData.license_number) {
          alert("License number is required");
          return;
        }
        if (!validateDrivingLicense(formData.license_number)) {
          alert(
            "Please enter a valid 15-character Driving License number (format: TN2220200006161)"
          );
          return;
        }
      }
    }

    setUploading(true);

    try {
      const formDataToSend = new FormData();

      // Add all form fields
      Object.keys(formData).forEach((key) => {
        if (
          formData[key] &&
          ![
            "id",
            "file_path",
            "file_name",
            "uploaded_at",
            "updated_at",
            "Emp_id",
            "verification_status",
          ].includes(key)
        ) {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Add document type for identity documents
      if (category === "identity") {
        formDataToSend.append("document_type", documentType);
      }

      // Add file if selected, or skip if keeping existing file
      if (selectedFile) {
        formDataToSend.append("document_file", selectedFile);
      }

      const uploadUrl = editMode
        ? isMyProfile
          ? `${API_BASE_URL}/api/documents/me/documents/${category}/${editDocumentId}`
          : `${API_BASE_URL}/api/documents/employee/${selectedEmpId}/documents/${category}/${editDocumentId}`
        : isMyProfile
        ? `${API_BASE_URL}/api/documents/me/documents/${category}`
        : `${API_BASE_URL}/api/documents/employee/${selectedEmpId}/documents/${category}`;

      const response = await fetch(uploadUrl, {
        method: editMode ? "PUT" : "POST",
        credentials: "include",
        body: formDataToSend,
      });

      const result = await response.json();

      if (response.ok) {
        alert(
          result.message ||
            `Document ${editMode ? "updated" : "uploaded"} successfully!`
        );
        onSave();
        onClose();
      } else {
        alert(
          result.error || `Failed to ${editMode ? "update" : "upload"} document`
        );
      }
    } catch (error) {
      console.error(`${editMode ? "Update" : "Upload"} error:`, error);
      alert(
        `Failed to ${
          editMode ? "update" : "upload"
        } document. Please try again.`
      );
    } finally {
      setUploading(false);
    }
  };
  // ocr
  const renderIdentityFields = () => {
    switch (documentType) {
      case "aadhaar":
        return (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <span className="text-indigo-600">#</span>
                  Aadhaar Number <span className="text-red-500">*</span>
                  {getFieldStatus("aadhaar_number") && (
                    <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                      <span>✓</span>
                      Auto-filled
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={formData.aadhaar_number || ""}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\s/g, "");
                    if (/^\d*$/.test(value) && value.length <= 12) {
                      handleInputChange("aadhaar_number", value);
                    }
                  }}
                  placeholder="123456789123"
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm font-mono ${
                    getFieldStatus("aadhaar_number")
                      ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                      : "border-gray-200 focus:border-indigo-500 focus:ring-indigo-200"
                  }`}
                  maxLength={12}
                />
                {formData.aadhaar_number &&
                  !validateAadhaar(formData.aadhaar_number) && (
                    <p className="text-red-500 text-xs mt-1">
                      Must be exactly 12 digits
                    </p>
                  )}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <span className="text-pink-600">📅</span>
                  Date of Birth
                  {getFieldStatus("date_of_birth") && (
                    <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                      <span>✓</span>
                      Auto-filled
                    </span>
                  )}
                </label>
                <input
                  type="date"
                  value={formData.date_of_birth || ""}
                  onChange={(e) =>
                    handleInputChange("date_of_birth", e.target.value)
                  }
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                    getFieldStatus("date_of_birth")
                      ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                      : "border-gray-200 focus:border-pink-500 focus:ring-pink-200"
                  }`}
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <span className="text-blue-600">👤</span>
                  Name
                  {getFieldStatus("name") && (
                    <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                      <span>✓</span>
                      Auto-filled
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={formData.name || ""}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                    getFieldStatus("name")
                      ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                      : "border-gray-200 focus:border-blue-500 focus:ring-blue-200"
                  }`}
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <span className="text-teal-600">👤</span>
                  Gender
                  {getFieldStatus("gender") && (
                    <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                      <span>✓</span>
                      Auto-filled
                    </span>
                  )}
                </label>
                <select
                  value={formData.gender || ""}
                  onChange={(e) => handleInputChange("gender", e.target.value)}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm appearance-none bg-white cursor-pointer ${
                    getFieldStatus("gender")
                      ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                      : "border-gray-200 focus:border-teal-500 focus:ring-teal-200"
                  }`}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-orange-600">📍</span>
                Address
                {getFieldStatus("address") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <textarea
                value={formData.address || ""}
                onChange={(e) => handleInputChange("address", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm resize-none ${
                  getFieldStatus("address")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-orange-500 focus:ring-orange-200"
                }`}
                rows={3}
              />
            </div>
          </>
        );

      case "pan":
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-indigo-600">#</span>
                PAN Number <span className="text-red-500">*</span>
                {getFieldStatus("permanent_account") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.permanent_account || ""}
                onChange={(e) => {
                  const value = e.target.value.toUpperCase();
                  if (/^[A-Z0-9]*$/.test(value) && value.length <= 10) {
                    handleInputChange("permanent_account", value);
                  }
                }}
                placeholder="ABCDE1234F"
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm font-mono ${
                  getFieldStatus("permanent_account")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-indigo-500 focus:ring-indigo-200"
                }`}
                maxLength={10}
              />
              {formData.permanent_account &&
                !validatePAN(formData.permanent_account) && (
                  <p className="text-red-500 text-xs mt-1">
                    Format: 5 letters, 4 digits, 1 letter (e.g., ABCDE1234F)
                  </p>
                )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-blue-600">👤</span>
                Name
                {getFieldStatus("name") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.name || ""}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("name")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-blue-500 focus:ring-blue-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-pink-600">📅</span>
                Date of Birth
                {getFieldStatus("date_of_birth") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="date"
                value={formData.date_of_birth || ""}
                onChange={(e) =>
                  handleInputChange("date_of_birth", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("date_of_birth")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-pink-500 focus:ring-pink-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-purple-600">👨‍👩‍👦</span>
                Parent's Name
                {getFieldStatus("parent_name") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.parent_name || ""}
                onChange={(e) =>
                  handleInputChange("parent_name", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("parent_name")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-purple-500 focus:ring-purple-200"
                }`}
              />
            </div>
          </div>
        );

      case "voter_id":
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-indigo-600">#</span>
                Voter ID Number <span className="text-red-500">*</span>
                {getFieldStatus("voter_id_number") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.voter_id_number || ""}
                onChange={(e) =>
                  handleInputChange("voter_id_number", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("voter_id_number")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-indigo-500 focus:ring-indigo-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-blue-600">👤</span>
                Name
                {getFieldStatus("name") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.name || ""}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("name")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-blue-500 focus:ring-blue-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-purple-600">👨‍👩‍👦</span>
                Parent's/Spouse's Name
                {getFieldStatus("parent_spouse_name") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.parent_spouse_name || ""}
                onChange={(e) =>
                  handleInputChange("parent_spouse_name", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("parent_spouse_name")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-purple-500 focus:ring-purple-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-teal-600">⚧️</span>
                Gender
                {getFieldStatus("gender") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <select
                value={formData.gender || ""}
                onChange={(e) => handleInputChange("gender", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm appearance-none bg-white cursor-pointer ${
                  getFieldStatus("gender")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-teal-500 focus:ring-teal-200"
                }`}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-pink-600">📅</span>
                Date of Birth
                {getFieldStatus("date_of_birth") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="date"
                value={formData.date_of_birth || ""}
                onChange={(e) =>
                  handleInputChange("date_of_birth", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("date_of_birth")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-pink-500 focus:ring-pink-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-blue-600">📅</span>
                Issued On
                {getFieldStatus("issued_on") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="date"
                value={formData.issued_on || ""}
                onChange={(e) => handleInputChange("issued_on", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("issued_on")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-blue-500 focus:ring-blue-200"
                }`}
              />
            </div>

            <div className="col-span-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-orange-600">📍</span>
                Address
                {getFieldStatus("address") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <textarea
                value={formData.address || ""}
                onChange={(e) => handleInputChange("address", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm resize-none ${
                  getFieldStatus("address")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-orange-500 focus:ring-orange-200"
                }`}
                rows={3}
              />
            </div>
          </div>
        );
      case "driving_license":
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-indigo-600">#</span>
                License Number <span className="text-red-500">*</span>
                {getFieldStatus("license_number") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.license_number || ""}
                onChange={(e) => {
                  const value = e.target.value.toUpperCase().replace(/\s/g, "");
                  if (value.length <= 15) {
                    handleInputChange("license_number", value);
                  }
                }}
                placeholder="TN2220200006161"
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm font-mono ${
                  getFieldStatus("license_number")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-indigo-500 focus:ring-indigo-200"
                }`}
                maxLength={15}
              />
              {formData.license_number &&
                !validateDrivingLicense(formData.license_number) && (
                  <p className="text-red-500 text-xs mt-1">
                    Format: 2 letters + 2 digits + 11 digits (15 chars total)
                  </p>
                )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-blue-600">👤</span>
                Name
                {getFieldStatus("name") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.name || ""}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("name")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-blue-500 focus:ring-blue-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-pink-600">📅</span>
                Date of Birth
                {getFieldStatus("date_of_birth") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="date"
                value={formData.date_of_birth || ""}
                onChange={(e) =>
                  handleInputChange("date_of_birth", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("date_of_birth")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-pink-500 focus:ring-pink-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-red-600">🩸</span>
                Blood Group
                {getFieldStatus("blood_group") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.blood_group || ""}
                onChange={(e) =>
                  handleInputChange("blood_group", e.target.value)
                }
                placeholder="O+, A+, B+, AB+, etc."
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("blood_group")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-red-500 focus:ring-red-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-purple-600">👨</span>
                Father's Name
                {getFieldStatus("father_name") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.father_name || ""}
                onChange={(e) =>
                  handleInputChange("father_name", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("father_name")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-purple-500 focus:ring-purple-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-teal-600">📅</span>
                Issue Date
                {getFieldStatus("issue_date") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="date"
                value={formData.issue_date || ""}
                onChange={(e) =>
                  handleInputChange("issue_date", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("issue_date")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-teal-500 focus:ring-teal-200"
                }`}
              />
            </div>

            <div className="col-span-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-orange-600">📍</span>
                Address
                {getFieldStatus("address") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <textarea
                value={formData.address || ""}
                onChange={(e) => handleInputChange("address", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm resize-none ${
                  getFieldStatus("address")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-orange-500 focus:ring-orange-200"
                }`}
                rows={3}
              />
            </div>
          </div>
        );

      case "passport":
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-blue-600">🌍</span>
                Country Code
                {getFieldStatus("country_code") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.country_code || ""}
                onChange={(e) =>
                  handleInputChange(
                    "country_code",
                    e.target.value.toUpperCase()
                  )
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("country_code")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-blue-500 focus:ring-blue-200"
                }`}
                maxLength={3}
                placeholder="IND"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-purple-600">📋</span>
                Passport Type
                {getFieldStatus("passport_type") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.passport_type || ""}
                onChange={(e) =>
                  handleInputChange(
                    "passport_type",
                    e.target.value.toUpperCase()
                  )
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("passport_type")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-purple-500 focus:ring-purple-200"
                }`}
                placeholder="P (Personal)"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-indigo-600">#</span>
                Passport Number <span className="text-red-500">*</span>
                {getFieldStatus("passport_number") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.passport_number || ""}
                onChange={(e) =>
                  handleInputChange(
                    "passport_number",
                    e.target.value.toUpperCase()
                  )
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm font-mono ${
                  getFieldStatus("passport_number")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-indigo-500 focus:ring-indigo-200"
                }`}
                placeholder="A1234567"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-pink-600">📅</span>
                Date of Birth
                {getFieldStatus("date_of_birth") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="date"
                value={formData.date_of_birth || ""}
                onChange={(e) =>
                  handleInputChange("date_of_birth", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("date_of_birth")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-pink-500 focus:ring-pink-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-blue-600">👤</span>
                Name
                {getFieldStatus("name") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.name || ""}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("name")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-blue-500 focus:ring-blue-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-teal-600">⚧️</span>
                Gender
                {getFieldStatus("gender") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <select
                value={formData.gender || ""}
                onChange={(e) => handleInputChange("gender", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm appearance-none bg-white cursor-pointer ${
                  getFieldStatus("gender")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-teal-500 focus:ring-teal-200"
                }`}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-green-600">🏙️</span>
                Place of Birth
                {getFieldStatus("place_of_birth") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.place_of_birth || ""}
                onChange={(e) =>
                  handleInputChange("place_of_birth", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("place_of_birth")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-green-500 focus:ring-green-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-yellow-600">📅</span>
                Date of Issue
                {getFieldStatus("date_of_issue") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="date"
                value={formData.date_of_issue || ""}
                onChange={(e) =>
                  handleInputChange("date_of_issue", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("date_of_issue")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-yellow-500 focus:ring-yellow-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-orange-600">🏢</span>
                Place of Issue
                {getFieldStatus("place_of_issue") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formData.place_of_issue || ""}
                onChange={(e) =>
                  handleInputChange("place_of_issue", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("place_of_issue")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-orange-500 focus:ring-orange-200"
                }`}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-red-600">⏰</span>
                Expires On
                {getFieldStatus("expires_on") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <input
                type="date"
                value={formData.expires_on || ""}
                onChange={(e) =>
                  handleInputChange("expires_on", e.target.value)
                }
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm ${
                  getFieldStatus("expires_on")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-red-500 focus:ring-red-200"
                }`}
              />
            </div>

            <div className="col-span-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <span className="text-gray-600">📍</span>
                Address
                {getFieldStatus("address") && (
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-600 font-medium">
                    <span>✓</span>
                    Auto-filled
                  </span>
                )}
              </label>
              <textarea
                value={formData.address || ""}
                onChange={(e) => handleInputChange("address", e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 outline-none transition-all text-sm resize-none ${
                  getFieldStatus("address")
                    ? "border-green-300 bg-green-50 focus:border-green-500 focus:ring-green-200"
                    : "border-gray-200 focus:border-gray-500 focus:ring-gray-200"
                }`}
                rows={3}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const renderExperienceFields = () => (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Company Name *
        </label>
        <input
          type="text"
          value={formData.company_name || ""}
          onChange={(e) => handleInputChange("company_name", e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Job Title *
        </label>
        <input
          type="text"
          value={formData.job_title || ""}
          onChange={(e) => handleInputChange("job_title", e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Date of Joining
        </label>
        <input
          type="date"
          value={formData.date_of_joining || ""}
          onChange={(e) => handleInputChange("date_of_joining", e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Date of Relieving
        </label>
        <input
          type="date"
          value={formData.date_of_relieving || ""}
          onChange={(e) =>
            handleInputChange("date_of_relieving", e.target.value)
          }
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>
      <div className="col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Location
        </label>
        <input
          type="text"
          value={formData.location || ""}
          onChange={(e) => handleInputChange("location", e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>
      <div className="col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={formData.description || ""}
          onChange={(e) => handleInputChange("description", e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
          rows={3}
        />
      </div>
    </div>
  );

  const renderCertificateFields = () => (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Degree *
        </label>
        <input
          type="text"
          value={formData.degree || ""}
          onChange={(e) => handleInputChange("degree", e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Branch / Specialization
        </label>
        <input
          type="text"
          value={formData.branch_specialization || ""}
          onChange={(e) =>
            handleInputChange("branch_specialization", e.target.value)
          }
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Year of Joining
        </label>
        <input
          type="date"
          value={formData.year_of_joining || ""}
          onChange={(e) => handleInputChange("year_of_joining", e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Year of Completion
        </label>
        <input
          type="date"
          value={formData.year_of_completion || ""}
          onChange={(e) =>
            handleInputChange("year_of_completion", e.target.value)
          }
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          CGPA / Percentage
        </label>
        <input
          type="text"
          value={formData.cgpa_percentage || ""}
          onChange={(e) => handleInputChange("cgpa_percentage", e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          University / College
        </label>
        <input
          type="text"
          value={formData.university_college || ""}
          onChange={(e) =>
            handleInputChange("university_college", e.target.value)
          }
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>
    </div>
  );
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            {editMode ? "Edit" : "Add"}{" "}
            {category === "identity"
              ? `${documentType.replace("_", " ").toUpperCase()}`
              : category === "experience"
              ? "Previous Experience"
              : "Degree/Certificate"}{" "}
            Document
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="lg:col-span-1">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                {editMode &&
                  keepExistingFile &&
                  !selectedFile &&
                  formData.file_name && (
                    <div className="mb-3 text-sm text-green-600">
                      Current file: {formData.file_name}
                      <br />
                      <span className="text-xs text-gray-500">
                        Upload a new file to replace
                      </span>
                    </div>
                  )}
                {/* ✅ FIXED: Loading indicator */}
                {isExtracting && (
                  <div className="mb-4 flex flex-col items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-2"></div>
                    <p className="text-blue-600 font-medium">
                      🔍 Extracting Aadhaar data...
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      This may take 10-30 seconds
                    </p>
                  </div>
                )}

                <input
                  type="file"
                  onChange={handleFileChangeWithOCR}
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xlsx,.xls"
                  className="hidden"
                  id="file-upload"
                  disabled={uploading || isExtracting}
                />
                <label
                  htmlFor="file-upload"
                  className={`cursor-pointer ${
                    uploading || isExtracting
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                >
                  <div className="text-gray-500">
                    <svg
                      className="w-12 h-12 mx-auto mb-2"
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
                    <p className="font-medium">
                      {editMode
                        ? "Click to upload new document"
                        : documentType === "aadhaar"
                        ? "📸 Upload Aadhaar Image (Auto-fill enabled)"
                        : documentType === "pan"
                        ? "🪪 Upload PAN Card (Auto-fill enabled)"
                        : documentType === "voter_id"
                        ? "🗳️ Upload Voter ID (Auto-fill enabled)"
                        : documentType === "driving_license"
                        ? "🚗 Upload Driving License (Auto-fill enabled)"
                        : documentType === "passport"
                        ? "✈️ Upload Passport (Auto-fill enabled)"
                        : "Click to upload document"}
                    </p>
                    {(documentType === "aadhaar" ||
                      documentType === "pan" ||
                      documentType === "voter_id" ||
                      documentType === "driving_license" ||
                      documentType === "passport") &&
                      !isExtracting && (
                        <p className="text-xs text-blue-600 mt-2">
                          ✨ OCR will automatically extract:{" "}
                          {documentType === "aadhaar"
                            ? "Name, Aadhaar No, DOB, Gender, Address"
                            : documentType === "pan"
                            ? "PAN No, Name, DOB, Parent's Name"
                            : documentType === "voter_id"
                            ? "Voter ID No, Name, DOB, Parent/Spouse, Gender, Address, Issue Date"
                            : documentType === "driving_license"
                            ? "License No, Name, DOB, Blood Group, Father's Name, Issue Date"
                            : "Passport No, Name, DOB, Gender, Country, Issue/Expiry Dates"}
                        </p>
                      )}
                    <p className="text-sm mt-2">
                      PDF, JPG, PNG, DOC, DOCX, XLSX, XLS (max 20MB)
                    </p>
                  </div>
                </label>
                {selectedFile && !isExtracting && (
                  <div className="mt-2 text-sm text-green-600 font-medium">
                    ✅ Selected: {selectedFile.name}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-1 space-y-4">
              {category === "identity" && renderIdentityFields()}
              {category === "experience" && renderExperienceFields()}
              {category === "certificates" && renderCertificateFields()}
            </div>
          </div>

          <div className="flex justify-end space-x-2 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
              disabled={uploading || isExtracting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              disabled={uploading || isExtracting}
            >
              {uploading
                ? editMode
                  ? "Updating..."
                  : "Uploading..."
                : isExtracting
                ? "Processing OCR..."
                : editMode
                ? "Update Document"
                : "Save Document"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Document Verification Modal Component
const DocumentVerificationModal = ({
  isOpen,
  onClose,
  document,
  category,
  empId,
  onVerify,
}) => {
  const [loading, setLoading] = useState(false);
  const API_BASE_URL = "http://localhost:5550";

  if (!isOpen || !document) return null;

  const handleVerify = async (status) => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/documents/employee/${empId}/documents/${category}/${document.id}/verify`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        alert(
          result.message || `Document ${status.toLowerCase()} successfully!`
        );
        onVerify();
        onClose();
      } else {
        alert(result.error || "Failed to update verification status");
      }
    } catch (error) {
      console.error("Verification error:", error);
      alert("Failed to update verification status. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const renderDocumentDetails = () => {
    if (category === "identity") {
      return (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <strong>Name:</strong> {document.name || "-"}
          </div>
          <div>
            <strong>DOB:</strong>{" "}
            {formatDateForDisplay(document.date_of_birth) || "-"}
          </div>
          <div>
            <strong>Gender:</strong> {document.gender || "-"}
          </div>
          {document.aadhaar_number && (
            <div>
              <strong>Aadhaar:</strong> {formatAadhaar(document.aadhaar_number)}
            </div>
          )}
          {document.permanent_account && (
            <div>
              <strong>PAN:</strong> {formatPAN(document.permanent_account)}
            </div>
          )}
          {document.voter_id_number && (
            <div>
              <strong>Voter ID:</strong> {document.voter_id_number}
            </div>
          )}
          {document.license_number && (
            <div>
              <strong>License:</strong>{" "}
              {formatDrivingLicense(document.license_number)}
            </div>
          )}
          {document.passport_number && (
            <div>
              <strong>Passport:</strong> {document.passport_number}
            </div>
          )}
          {document.address && (
            <div className="col-span-2">
              <strong>Address:</strong> {document.address}
            </div>
          )}
        </div>
      );
    } else if (category === "experience") {
      return (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <strong>Company:</strong> {document.company_name || "-"}
          </div>
          <div>
            <strong>Job Title:</strong> {document.job_title || "-"}
          </div>
          <div>
            <strong>Joining:</strong>{" "}
            {formatDateForDisplay(document.date_of_joining) || "-"}
          </div>
          <div>
            <strong>Relieving:</strong>{" "}
            {formatDateForDisplay(document.date_of_relieving) || "-"}
          </div>
          <div>
            <strong>Location:</strong> {document.location || "-"}
          </div>
          {document.description && (
            <div className="col-span-2">
              <strong>Description:</strong> {document.description}
            </div>
          )}
        </div>
      );
    } else if (category === "certificates") {
      return (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <strong>Degree:</strong> {document.degree || "-"}
          </div>
          <div>
            <strong>Specialization:</strong>{" "}
            {document.branch_specialization || "-"}
          </div>
          <div>
            <strong>University:</strong> {document.university_college || "-"}
          </div>
          <div>
            <strong>CGPA:</strong> {document.cgpa_percentage || "-"}
          </div>
          <div>
            <strong>Year Joining:</strong>{" "}
            {formatDateForDisplay(document.year_of_joining) || "-"}
          </div>
          <div>
            <strong>Year Completion:</strong>{" "}
            {formatDateForDisplay(document.year_of_completion) || "-"}
          </div>
        </div>
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Verify Document</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="space-y-6">
          {/* Current Status */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-600">
              Current Status:
            </span>
            <span
              className={`px-3 py-1 rounded text-xs font-medium uppercase ${
                document.verification_status === "Approved"
                  ? "bg-green-100 text-green-700"
                  : document.verification_status === "Rejected"
                  ? "bg-red-100 text-red-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {document.verification_status}
            </span>
          </div>

          {/* Document Preview */}
          {document.file_name && (
            <div className="border rounded p-4">
              <h3 className="font-semibold mb-2">Attached Document</h3>
              <a
                href={`${API_BASE_URL}/uploads/documents/${category}/${document.file_name}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 flex items-center gap-2"
              >
                <span>📎</span>
                <span>{document.file_name}</span>
                <span className="text-sm">(Click to view)</span>
              </a>
            </div>
          )}

          {/* Document Details */}
          <div className="border rounded p-4">
            <h3 className="font-semibold mb-3">Document Details</h3>
            {renderDocumentDetails()}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              onClick={() => handleVerify("Rejected")}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              disabled={loading || document.verification_status === "Rejected"}
            >
              {loading ? "Processing..." : "Reject"}
            </button>
            <button
              onClick={() => handleVerify("Approved")}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
              disabled={loading || document.verification_status === "Approved"}
            >
              {loading ? "Processing..." : "Approve"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function ViewProfile() {
  // --- Your State Declarations (All are correct here) ---
  const [showIdCard, setShowIdCard] = useState(false);
  const [employeeIDs, setEmployeeIDs] = useState([]);
  const [employeeList, setEmployeeList] = useState([]);
  const [selectedEmpId, setSelectedEmpId] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [profileTabData, setProfileTabData] = useState(null);
  const [jobDetails, setJobDetails] = useState(null);
  const [timeDetails, setTimeDetails] = useState(null);
  const [documentsData, setDocumentsData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    primaryDetails: {},
    contactDetails: {},
  });
  const [editJobData, setEditJobData] = useState({});
  const [editTimeData, setEditTimeData] = useState({});
  const [profilePic, setProfilePic] = useState(null);
  const [previewPic, setPreviewPic] = useState(null);
  const [activeTab, setActiveTab] = useState("about");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showProfileCards, setShowProfileCards] = useState(true);
  const [validationErrors, setValidationErrors] = useState({});

  // Modal state for document upload
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [modalDocumentType, setModalDocumentType] = useState("");
  const [modalCategory, setModalCategory] = useState("");
  const [activeFolder, setActiveFolder] = useState("identity");
  const [visibleDocuments, setVisibleDocuments] = useState({});
  const [editDocumentId, setEditDocumentId] = useState(null);
  const [editDocumentData, setEditDocumentData] = useState(null);
  const [editMode, setEditMode] = useState(false);

  // States for Resignation Modal
  const [showResignationModal, setShowResignationModal] = useState(false);
  const [resignationReasons, setResignationReasons] = useState([]);
  const [resignationFormData, setResignationFormData] = useState({
    hadDiscussion: "Yes",
    discussionSummary: "",
    reason: "",
    otherReason: "",
    additionalComment: "",
  });
  const [resignationLoading, setResignationLoading] = useState(false);
  const [resignationError, setResignationError] = useState("");

  // HR exit modal
  const [showHRExitModal, setShowHRExitModal] = useState(false);

  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [verificationDocument, setVerificationDocument] = useState(null);
  const [verificationCategory, setVerificationCategory] = useState("");

  const [bankDetails, setBankDetails] = useState(null);
  const [editBankData, setEditBankData] = useState({});

  const [timesheetData, setTimesheetData] = useState(null);
  const [timesheetLoading, setTimesheetLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  const [showLeaveModal, setShowLeaveModal] = useState(false);
  //const [leaveBalancesRef, setLeaveBalancesRef] = useState(null);
  //const [leaveHistoryRef, setLeaveHistoryRef] = useState(null);

  const leaveBalancesRef = useRef(null);
  const leaveHistoryRef = useRef(null);
  const [activeTimeTab, setActiveTimeTab] = useState("timesheet");

  const [attendanceData, setAttendanceData] = useState(null);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [selectedAttendanceDate, setSelectedAttendanceDate] = useState(
    new Date()
  );

  // ✅ Insurance state
  const [insuranceData, setInsuranceData] = useState([]);
  const [editInsuranceData, setEditInsuranceData] = useState({});
  const [showInsuranceModal, setShowInsuranceModal] = useState(false);
  const [editInsuranceId, setEditInsuranceId] = useState(null);
  const [assetsData, setAssetsData] = useState(null);

  // ✅ ADD THIS STATE:
  const [profileCompletion, setProfileCompletion] = useState(null);

  // --- All your other functions and logic go here ---
  // (like useEffect, handleSave, handleEditToggle, etc.)
  // For example:
  useEffect(() => {
    // This is where you would fetch your initial data
    console.log("Component has mounted. Fetch data here.");
  }, []);

  //   // --- CRUCIAL: The component must return JSX to render ---
  //   return (
  //     <div>
  //       {/* All of your page's visible content (HTML, other components)
  //         that you had before should go inside this return statement.
  //       */}
  //       <h1>Profile Page</h1>
  //       <p>Your component's structure is now correct.</p>
  //     </div>
  //   );
  // }

  const navigate = useNavigate();
  const { user, isAdmin, isHR, isEmployee } = useAuth();
  const location = useLocation();

  // Check if this is the "my profile" route
  const isMyProfile = location.pathname === "/profile/me";

  // Get emp_id from URL for viewing other employees (admin/HR only)
  const query = new URLSearchParams(location.search);
  const empIdFromURL = query.get("emp_id");

  const API_BASE_URL = "http://localhost:5550";

  // Enhanced fetchWithAuth with better error handling
  const fetchWithAuth = async (url, options = {}) => {
    const defaultOptions = {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    console.log(`Making authenticated request to: ${url}`);

    try {
      const response = await fetch(url, defaultOptions);

      if (response.status === 401) {
        console.error("Authentication failed - session expired or invalid");
        setError("Session expired. Please log in again.");
        setTimeout(() => navigate("/"), 2000);
        throw new Error("Authentication failed");
      }

      if (response.status === 403) {
        console.error("Access denied - insufficient permissions");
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

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }

    initializeProfileView();
  }, [user, empIdFromURL, isMyProfile]);
  // id card show
  const handleShowIdCard = () => {
    setShowIdCard(true);
  };

  const handleBankInputChange = (key, value) => {
    setEditBankData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // resignation modal functions
  const handleOpenResignationModal = async () => {
    try {
      // Change 'resignation' to 'resignations' to match your backend route
      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/resignations/reasons`
      );
      const reasons = await response.json();
      setResignationReasons(reasons);
      setShowResignationModal(true);
    } catch (error) {
      console.error("Error fetching resignation reasons:", error);
      setResignationError(
        "Failed to load resignation reasons. Please try again."
      );
      setShowResignationModal(true);
    }
  };

  // ✅ ADD THIS FUNCTION:
  const loadProfileCompletion = async (empId) => {
    try {
      console.log("🔄 Loading profile completion for:", empId);
      const response = await pagesAPI.getProfileCompletion(empId);
      console.log("✅ Profile completion loaded:", response.data);
      setProfileCompletion(response.data);
    } catch (error) {
      console.error("❌ Error loading profile completion:", error);
      setProfileCompletion(null);
    }
  };

  const handleResignationSubmit = async () => {
    if (!resignationFormData.discussionSummary.trim()) {
      setResignationError("Please provide discussion summary");
      return;
    }

    if (!resignationFormData.reason) {
      setResignationError("Please select a reason");
      return;
    }

    if (
      resignationFormData.reason === "Other" &&
      !resignationFormData.otherReason.trim()
    ) {
      setResignationError("Please specify your reason");
      return;
    }

    setResignationLoading(true);
    setResignationError("");

    try {
      // Change to 'resignations' to match backend
      const submitUrl = `${API_BASE_URL}/api/resignations/submit`;

      const response = await fetchWithAuth(submitUrl, {
        method: "POST",
        body: JSON.stringify(resignationFormData),
      });

      const result = await response.json();

      if (response.ok) {
        alert("Resignation submitted successfully!");
        setShowResignationModal(false);
        setResignationFormData({
          hadDiscussion: "Yes",
          discussionSummary: "",
          reason: "",
          otherReason: "",
          additionalComment: "",
        });
      } else {
        setResignationError(result.message || "Failed to submit resignation");
      }
    } catch (error) {
      console.error("Error submitting resignation:", error);
      setResignationError("Failed to submit resignation. Please try again.");
    } finally {
      setResignationLoading(false);
    }
  };

  //HR INITIATE
  const handleInitiateExit = () => {
    // Only HR can initiate exits
    if (!isHR() && !isAdmin()) {
      alert("Only HR can initiate employee exits.");
      return;
    }

    // Must have employee selected
    if (!selectedEmpId) {
      alert("Please select an employee first.");
      return;
    }

    setShowHRExitModal(true);
  };

  const handleHRExitSuccess = () => {
    // Refresh the page or show success message
    alert("Exit initiated successfully!");
    // Optionally reload employee data
    if (selectedEmpId) {
      loadEmployeeData(selectedEmpId);
    }
  };

  // line end of resignation modal functions

  const initializeProfileView = async () => {
    setLoading(true);
    try {
      if (location.pathname === "/profile/me") {
        await loadCurrentUserProfile();
        setShowProfileCards(false);
      } else if (isAdmin() || isHR()) {
        await loadEmployeeList();
        await loadEmployeeIDs();
        setShowProfileCards(true);

        if (empIdFromURL) {
          setSelectedEmpId(empIdFromURL);
          setShowProfileCards(false);
          await loadEmployeeData(empIdFromURL);
        }
      } else {
        await loadCurrentUserProfile();
        setShowProfileCards(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEditDocument = async (documentId, category) => {
    try {
      const fetchUrl = isMyProfile
        ? `${API_BASE_URL}/api/documents/me/documents/${category}/${documentId}`
        : `${API_BASE_URL}/api/documents/employee/${selectedEmpId}/documents/${category}/${documentId}`;

      const response = await fetchWithAuth(fetchUrl);
      const documentData = await response.json();

      setEditDocumentId(documentId);
      setEditDocumentData(documentData);
      setEditMode(true);
      setModalCategory(category);
      setModalDocumentType(documentData.document_type || "");
      setShowDocumentModal(true);
    } catch (error) {
      console.error("Error fetching document for edit:", error);
      alert("Failed to load document for editing. Please try again.");
    }
  };

  const handleVerifyDocument = async (documentId, category) => {
    try {
      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/documents/employee/${selectedEmpId}/documents/${category}/${documentId}/verify`
      );
      const document = await response.json();

      setVerificationDocument(document);
      setVerificationCategory(category);
      setShowVerificationModal(true);
    } catch (error) {
      console.error("Error fetching document for verification:", error);
      alert("Failed to load document for verification. Please try again.");
    }
  };

  const loadUserTimesheetData = async (empId) => {
    if (!empId) return;

    try {
      setTimesheetLoading(true);
      console.log(`🔍 Loading timesheet data for user: ${empId}`);

      // Set the selected user ID for TimesheetWeeklyView
      setSelectedUserId(empId);

      // Optionally fetch timesheet summary/stats
      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/timesheet/employee/${empId}?status=all&page=1&limit=5`
      );
      const data = await response.json();
      setTimesheetData(data);

      console.log(`✅ Timesheet data loaded for ${empId}:`, data);
    } catch (error) {
      console.error(`❌ Error loading timesheet data for ${empId}:`, error);
      setTimesheetData(null);
    } finally {
      setTimesheetLoading(false);
    }
  };

  const handleVerificationComplete = () => {
    // Reload documents after verification
    if (selectedEmpId) {
      loadEmployeeDocuments(selectedEmpId);
    }
  };

  const loadUserLeaveData = async (empId) => {
    if (!empId) return;

    try {
      console.log(`🔍 Loading leave data for user: ${empId}`);

      // The LeaveBalances and LeaveHistory components will fetch their own data
      // We just need to trigger their refresh methods if available
      if (leaveBalancesRef?.current) {
        leaveBalancesRef.current.refreshBalances();
      }
      if (leaveHistoryRef?.current) {
        leaveHistoryRef.current.fetchHistory();
      }

      console.log(`✅ Leave data loaded for ${empId}`);
    } catch (error) {
      console.error(`❌ Error loading leave data for ${empId}:`, error);
    }
  };

  const loadUserAttendanceData = async (empId) => {
    if (!empId) return;

    try {
      setAttendanceLoading(true);
      console.log(`🔍 Loading attendance data for user: ${empId}`);

      const year = selectedAttendanceDate.getFullYear();
      const month = selectedAttendanceDate.getMonth() + 1;

      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/attendance/${empId}/${year}/${month}`
      );
      const data = await response.json();
      setAttendanceData(data);

      console.log(`✅ Attendance data loaded for ${empId}:`, data);
    } catch (error) {
      console.error(`❌ Error loading attendance data for ${empId}:`, error);
      setAttendanceData(null);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handleCardClick = async (empId) => {
    setSelectedEmpId(empId);
    setShowProfileCards(false);
    setLoading(true);
    await loadEmployeeData(empId);
    navigate(`/profile?emp_id=${empId}`);
    setLoading(false);
    setAssetsData(null); // ✅ ADD THIS LINE
  };

  const handleAttendanceDateChange = async (e) => {
    const [year, month] = e.target.value.split("-");
    const newDate = new Date(Date.UTC(year, month - 1, 1));
    setSelectedAttendanceDate(newDate);

    // Reload attendance with new date
    const empIdToUse = isMyProfile ? user?.emp_id : selectedEmpId;
    if (empIdToUse) {
      await loadUserAttendanceData(empIdToUse);
    }
  };

  const handleDeleteEmployee = async (empId, employeeName) => {
    if (
      !window.confirm(
        `⚠️ WARNING: This will permanently delete ${employeeName} and ALL associated data including:\n\n` +
          `• User account and login credentials\n` +
          `• Job details, work schedule, bank info\n` +
          `• Documents (identity, certificates, experience)\n` +
          `• Timesheets and notifications\n` +
          `• All project allocations\n\n` +
          `This action CANNOT be undone!\n\nAre you absolutely sure?`
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/Add_Employee/delete-employee/${empId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (response.ok && result.success) {
        alert(
          `✅ ${employeeName} (${empId}) has been permanently deleted along with all associated data.`
        );

        // Refresh the employee list
        await loadEmployeeList();

        // Close the menu
        setVisibleDocuments({});
      } else {
        alert(
          `❌ Failed to delete employee: ${result.message || "Unknown error"}`
        );
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert(`❌ Error deleting employee: ${error.message}`);
    }
  };

  const loadCurrentUserProfile = async () => {
    try {
      console.log("Loading current user profile...");

      if (isAdmin()) {
        const response = await fetchWithAuth(
          `${API_BASE_URL}/api/View_Profile/me`
        );
        const data = await response.json();
        console.log("Admin profile data received:", data);
        setProfileData(data);
        setShowProfileCards(false);
      } else if (isHR() || isEmployee()) {
        const response = await fetchWithAuth(
          `${API_BASE_URL}/api/View_Profile/me`
        );
        const data = await response.json();
        console.log("HR/Employee profile data received:", data);
        setProfileData(data);
        setProfilePic(data?.topBar?.profile_picture || null);

        await loadCurrentUserEmployeeDetails();
        // NEW: Load documents for current user
        await loadCurrentUserDocuments();
        setShowProfileCards(false);
      }
    } catch (error) {
      console.error("Error loading current user profile:", error);
      setError(`Failed to load your profile: ${error.message}`);
    }
  };

  // const loadCurrentUserEmployeeDetails = async () => {
  //   try {
  //     const profileResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/me/profile_tab`
  //     );
  //     const profileTabData = await profileResponse.json();

  //     const formattedProfileData = {
  //       primaryDetails: {
  //         ...profileTabData?.primaryDetails,
  //         dob: formatDateForDisplay(profileTabData?.primaryDetails?.dob),
  //       },
  //       contactDetails: profileTabData?.contactDetails || {},
  //     };

  //     setProfileTabData(formattedProfileData);
  //     setEditData(formattedProfileData);

  //     const jobResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/me/job_details`
  //     );
  //     const jobData = await jobResponse.json();

  //     const formattedJobData = {
  //       ...jobData,
  //       Joining_date: formatDateForDisplay(jobData?.Joining_date),
  //     };

  //     setJobDetails(formattedJobData);
  //     setEditJobData(formattedJobData || {});

  //     const timeResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/me/time_details`
  //     );
  //     const timeData = await timeResponse.json();
  //     setTimeDetails(timeData);
  //     setEditTimeData(timeData || {});
  //   } catch (error) {
  //     console.error("Error loading current user employee details:", error);
  //   }
  // };

  // NEW: Load current user documents

  // const loadCurrentUserEmployeeDetails = async () => {
  //   try {
  //     const profileResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/me/profile_tab`
  //     );
  //     const profileTabData = await profileResponse.json();

  //     const formattedProfileData = {
  //       primaryDetails: {
  //         ...profileTabData?.primaryDetails,
  //         dob: formatDateForDisplay(profileTabData?.primaryDetails?.dob),
  //       },
  //       contactDetails: profileTabData?.contactDetails || {},
  //     };

  //     setProfileTabData(formattedProfileData);
  //     setEditData(formattedProfileData);

  //     const jobResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/me/job_details`
  //     );
  //     const jobData = await jobResponse.json();

  //     const formattedJobData = {
  //       ...jobData,
  //       Joining_date: formatDateForDisplay(jobData?.Joining_date),
  //     };

  //     setJobDetails(formattedJobData);
  //     setEditJobData(formattedJobData || {});

  //     const timeResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/me/time_details`
  //     );
  //     const timeData = await timeResponse.json();
  //     setTimeDetails(timeData);
  //     setEditTimeData(timeData || {});

  //     // ADD THIS: Fetch bank details
  //     const bankResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/me/bank_details`
  //     );
  //     const bankData = await bankResponse.json();
  //     setBankDetails(bankData);
  //     setEditBankData(bankData || {});

  //     // ✅ ADD THIS: Load timesheet data for current user
  //     if (user?.emp_id) {
  //       await loadUserTimesheetData(user.emp_id);
  //     }

  //     // ✅ ADD THIS: Load attendance data for current user
  //     if (user?.emp_id) {
  //       await loadUserAttendanceData(user.emp_id);
  //     }
  //   } catch (error) {
  //     console.error("Error loading current user employee details:", error);

  //     // ✅ Fetch insurance data
  //     const insuranceResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/insurance/me/insurance`
  //     );
  //     const insuranceData = await insuranceResponse.json();
  //     setInsuranceData(insuranceData);
  //     await loadCurrentUserAssets();
  //   }
  // };

  const loadCurrentUserEmployeeDetails = async () => {
    try {
      const profileResponse = await fetchWithAuth(
        `${API_BASE_URL}/api/View_Profile/me/profile_tab`
      );
      const profileTabData = await profileResponse.json();

      const formattedProfileData = {
        primaryDetails: {
          ...profileTabData?.primaryDetails,
          dob: formatDateForDisplay(profileTabData?.primaryDetails?.dob),
        },
        contactDetails: profileTabData?.contactDetails || {},
      };

      setProfileTabData(formattedProfileData);
      setEditData(formattedProfileData);

      const jobResponse = await fetchWithAuth(
        `${API_BASE_URL}/api/View_Profile/me/job_details`
      );
      const jobData = await jobResponse.json();

      const formattedJobData = {
        ...jobData,
        Joining_date: formatDateForDisplay(jobData?.Joining_date),
      };

      setJobDetails(formattedJobData);
      setEditJobData(formattedJobData || {});

      const timeResponse = await fetchWithAuth(
        `${API_BASE_URL}/api/View_Profile/me/time_details`
      );
      const timeData = await timeResponse.json();
      setTimeDetails(timeData);
      setEditTimeData(timeData || {});

      // Bank details
      const bankResponse = await fetchWithAuth(
        `${API_BASE_URL}/api/View_Profile/me/bank_details`
      );
      const bankData = await bankResponse.json();
      setBankDetails(bankData);
      setEditBankData(bankData || {});

      // Load timesheet data for current user
      if (user?.emp_id) {
        await loadUserTimesheetData(user.emp_id);
      }

      // Load attendance data for current user
      if (user?.emp_id) {
        await loadUserAttendanceData(user.emp_id);
      }

      // ✅ ADD THIS: Load insurance data for current user
      const insuranceResponse = await fetchWithAuth(
        `${API_BASE_URL}/api/insurance/me/insurance`
      );
      const insuranceData = await insuranceResponse.json();
      setInsuranceData(insuranceData);

      // Load assets data
      await loadCurrentUserAssets();
      await loadProfileCompletion(null); // null means current user
    } catch (error) {
      console.error("Error loading current user employee details:", error);
    }
  };

  // NEW: Load current user assets
  const loadCurrentUserAssets = async () => {
    try {
      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/assets/me/assets`
      );
      const assetsData = await response.json();
      console.log("Current user assets data received:", assetsData);
      setAssetsData(assetsData);
    } catch (error) {
      console.error("Error loading current user assets:", error);
    }
  };

  // NEW: Load employee assets
  const loadEmployeeAssets = async (empId) => {
    try {
      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/assets/employee/${empId}/assets`
      );
      const assetsData = await response.json();
      console.log("Employee assets data received:", assetsData);
      setAssetsData(assetsData);
    } catch (error) {
      console.error("Error loading employee assets:", error);
    }
  };

  const loadCurrentUserDocuments = async () => {
    try {
      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/documents/me/documents`
      );
      const documentsData = await response.json();
      console.log("Current user documents data received:", documentsData);
      setDocumentsData(documentsData);
    } catch (error) {
      console.error("Error loading current user documents:", error);
      // Don't set error here as documents might be optional
    }
  };

  const loadEmployeeList = async () => {
    try {
      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/View_Profile/employee-list`
      );
      const data = await response.json();
      setEmployeeList(data);
    } catch (error) {
      console.error("Error fetching employee list:", error);
      setError(`Failed to load employee list: ${error.message}`);
    }
  };

  const loadEmployeeIDs = async () => {
    try {
      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/View_Profile/employees`
      );
      const data = await response.json();
      setEmployeeIDs(data);
    } catch (error) {
      console.error("Error fetching employee IDs:", error);
      setError(`Failed to load employee list: ${error.message}`);
    }
  };

  // const loadEmployeeData = async (empId) => {
  //   if (!empId) return;

  //   try {
  //     console.log(`Loading data for employee: ${empId}`);

  //     const aboutResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/employee/${empId}`
  //     );
  //     const aboutData = await aboutResponse.json();
  //     setProfileData(aboutData);
  //     setProfilePic(aboutData?.topBar?.profile_picture || null);

  //     const profileResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/employee/${empId}/profile_tab`
  //     );
  //     const profileTabData = await profileResponse.json();

  //     const formattedProfileData = {
  //       primaryDetails: {
  //         ...profileTabData?.primaryDetails,
  //         dob: formatDateForDisplay(profileTabData?.primaryDetails?.dob),
  //       },
  //       contactDetails: profileTabData?.contactDetails || {},
  //     };

  //     setProfileTabData(formattedProfileData);
  //     setEditData(formattedProfileData);

  //     const jobResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/employee/${empId}/job_details`
  //     );
  //     const jobData = await jobResponse.json();

  //     const formattedJobData = {
  //       ...jobData,
  //       Joining_date: formatDateForDisplay(jobData?.Joining_date),
  //     };

  //     setJobDetails(formattedJobData);
  //     setEditJobData(formattedJobData || {});

  //     const timeResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/employee/${empId}/time_details`
  //     );
  //     const timeData = await timeResponse.json();
  //     setTimeDetails(timeData);
  //     setEditTimeData(timeData || {});

  //     // NEW: Load documents for specific employee
  //     await loadEmployeeDocuments(empId);
  //   } catch (error) {
  //     console.error("Error loading employee data:", error);
  //     setError(`Failed to load employee details: ${error.message}`);
  //   }
  // };

  // NEW: Load employee documents

  // const loadEmployeeData = async (empId) => {
  //   if (!empId) return;

  //   try {
  //     console.log(`Loading data for employee: ${empId}`);

  //     const aboutResponse = await fetchWithAuth(
  //       `${API_BASE_URL}/api/View_Profile/employee/${empId}`
  //     );
  //     const aboutData = await aboutResponse.json();
  //     setProfileData(aboutData);
  //     // CHANGED: Get profile picture from topBar
  //     setProfilePic(aboutData?.topBar?.profile_picture || null);

  //     // ... rest of the function
  //   } catch (error) {
  //     console.error("Error loading employee data:", error);
  //     setError(`Failed to load employee details: ${error.message}`);
  //   }
  // };

  const loadEmployeeInsurance = async (empId) => {
    try {
      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/insurance/employee/${empId}/insurance`
      );
      const data = await response.json();
      setInsuranceData(data);
    } catch (error) {
      console.error("Error loading insurance data:", error);
      setInsuranceData([]);
    }
  };

  const loadEmployeeData = async (empId) => {
    if (!empId) return;

    try {
      console.log(`Loading data for employee: ${empId}`);

      const aboutResponse = await fetchWithAuth(
        `${API_BASE_URL}/api/View_Profile/employee/${empId}`
      );
      const aboutData = await aboutResponse.json();
      setProfileData(aboutData);
      setProfilePic(aboutData?.topBar?.profile_picture || null);

      const profileResponse = await fetchWithAuth(
        `${API_BASE_URL}/api/View_Profile/employee/${empId}/profile_tab`
      );
      const profileTabData = await profileResponse.json();

      const formattedProfileData = {
        primaryDetails: {
          ...profileTabData?.primaryDetails,
          dob: formatDateForDisplay(profileTabData?.primaryDetails?.dob),
        },
        contactDetails: profileTabData?.contactDetails || {},
      };

      setProfileTabData(formattedProfileData);
      setEditData(formattedProfileData);

      const jobResponse = await fetchWithAuth(
        `${API_BASE_URL}/api/View_Profile/employee/${empId}/job_details`
      );
      const jobData = await jobResponse.json();

      const formattedJobData = {
        ...jobData,
        Joining_date: formatDateForDisplay(jobData?.Joining_date),
      };

      setJobDetails(formattedJobData);
      setEditJobData(formattedJobData || {});

      const timeResponse = await fetchWithAuth(
        `${API_BASE_URL}/api/View_Profile/employee/${empId}/time_details`
      );
      const timeData = await timeResponse.json();
      setTimeDetails(timeData);
      setEditTimeData(timeData || {});

      // ADD THIS: Fetch bank details
      const bankResponse = await fetchWithAuth(
        `${API_BASE_URL}/api/View_Profile/employee/${empId}/bank_details`
      );
      const bankData = await bankResponse.json();
      setBankDetails(bankData);
      setEditBankData(bankData || {});

      await loadUserTimesheetData(empId);
      // ✅ ADD THIS: Load leave data
      await loadUserLeaveData(empId);

      // ✅ ADD THIS LINE
      await loadUserAttendanceData(empId);

      // ✅ Load insurance data
      await loadEmployeeInsurance(empId);

      // Load documents for specific employee
      await loadEmployeeDocuments(empId);
      // ✅ Load assets data
      await loadEmployeeAssets(empId);

      await loadProfileCompletion(empId);
    } catch (error) {
      console.error("Error loading employee data:", error);
      setError(`Failed to load employee details: ${error.message}`);
    }
  };

  const loadEmployeeDocuments = async (empId) => {
    try {
      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/documents/employee/${empId}/documents`
      );
      const documentsData = await response.json();
      console.log("Employee documents data received:", documentsData);
      setDocumentsData(documentsData);
    } catch (error) {
      console.error("Error loading employee documents:", error);
    }
  };

  const handleProfileCardClick = async (empId) => {
    setSelectedEmpId(empId);
    setShowProfileCards(false);
    setLoading(true);
    setError("");

    setProfileData(null);
    setProfileTabData(null);
    setJobDetails(null);
    setTimeDetails(null);
    setDocumentsData(null); // NEW: Clear documents data
    setAssetsData(null); // ✅ ADD THIS LINE

    await loadEmployeeData(empId);
    setLoading(false);
    navigate(`/profile?emp_id=${empId}`);
  };

  const handleBackToCards = () => {
    setShowProfileCards(true);
    setSelectedEmpId(null);
    setProfileData(null);
    setProfileTabData(null);
    setJobDetails(null);
    setTimeDetails(null);
    setDocumentsData(null); // NEW: Clear documents data
    setAssetsData(null); // ✅ ADD THIS LINE
    navigate("/profile");
  };

  const handleEmpChange = async (e) => {
    const empId = e.target.value;

    if (empId) {
      setSelectedEmpId(empId);
      setShowProfileCards(false);
      setLoading(true);
      setError("");

      setProfileData(null);
      setProfileTabData(null);
      setJobDetails(null);
      setTimeDetails(null);
      setDocumentsData(null); // NEW: Clear documents data

      await loadEmployeeData(empId);
      setLoading(false);
      navigate(`/profile?emp_id=${empId}`);
    } else {
      setSelectedEmpId(null);
      setProfileData(null);
      setProfileTabData(null);
      setJobDetails(null);
      setTimeDetails(null);
      setDocumentsData(null); // NEW: Clear documents data
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    setValidationErrors({});
  };

  const handleInputChange = (section, key, value) => {
    setEditData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }));

    if (validationErrors[key]) {
      setValidationErrors((prev) => ({
        ...prev,
        [key]: null,
      }));
    }
  };

  const handleJobInputChange = (key, value) => {
    setEditJobData((prev) => ({
      ...prev,
      [key]: value,
    }));

    if (validationErrors[key]) {
      setValidationErrors((prev) => ({
        ...prev,
        [key]: null,
      }));
    }
  };

  const handleTimeInputChange = (key, value) => {
    setEditTimeData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const validateForm = () => {
    const errors = {};

    if (activeTab === "profile") {
      if (editData.primaryDetails.dob) {
        if (!validateDateFormat(editData.primaryDetails.dob)) {
          errors.dob =
            "Please enter date in DD/MM/YYYY format (e.g., 12/12/2020)";
        }
      }
    } else if (activeTab === "job") {
      if (editJobData.Joining_date) {
        if (!validateDateFormat(editJobData.Joining_date)) {
          errors.Joining_date =
            "Please enter date in DD/MM/YYYY format (e.g., 12/12/2020)";
        }
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      setError("Please fix the validation errors before saving.");
      return;
    }

    try {
      if (activeTab === "profile") {
        const flattened = {
          ...editData.primaryDetails,
          ...editData.contactDetails,
        };

        // ✅ DEBUG: Log what we're sending
        console.log("🚀 SENDING PROFILE UPDATE:");
        console.log("   - editData.primaryDetails:", editData.primaryDetails);
        console.log("   - editData.contactDetails:", editData.contactDetails);
        console.log("   - flattened data:", flattened);
        console.log("   - marital_status:", flattened.marital_status);
        console.log("   - blood_group:", flattened.blood_group);

        const saveUrl = isMyProfile
          ? `${API_BASE_URL}/api/View_Profile/me/profile_tab`
          : `${API_BASE_URL}/api/View_Profile/employee/${selectedEmpId}/profile_tab`;

        const response = await fetchWithAuth(saveUrl, {
          method: "PUT",
          body: JSON.stringify(flattened),
        });

        const result = await response.json();

        if (isMyProfile) {
          await loadCurrentUserEmployeeDetails();
        } else {
          await loadEmployeeData(selectedEmpId);
        }

        // ✅ ADD THIS: Refresh profile completion
        await loadProfileCompletion(isMyProfile ? null : selectedEmpId);
        setError("");
        alert("Profile updated successfully!");
      } else if (activeTab === "job") {
        const saveUrl = isMyProfile
          ? `${API_BASE_URL}/api/View_Profile/me/job_details`
          : `${API_BASE_URL}/api/View_Profile/employee/${selectedEmpId}/job_details`;

        const response = await fetchWithAuth(saveUrl, {
          method: "PUT",
          body: JSON.stringify(editJobData),
        });

        const result = await response.json();

        if (isMyProfile) {
          await loadCurrentUserEmployeeDetails();
        } else {
          await loadEmployeeData(selectedEmpId);
        }

        await loadProfileCompletion(isMyProfile ? null : selectedEmpId);

        setError("");
        alert("Job details updated successfully!");
      } else if (activeTab === "finance") {
        // ADD THIS BLOCK
        const saveUrl = isMyProfile
          ? `${API_BASE_URL}/api/View_Profile/me/bank_details`
          : `${API_BASE_URL}/api/View_Profile/employee/${selectedEmpId}/bank_details`;

        const response = await fetchWithAuth(saveUrl, {
          method: "PUT",
          body: JSON.stringify(editBankData),
        });

        const result = await response.json();

        if (isMyProfile) {
          await loadCurrentUserEmployeeDetails();
        } else {
          await loadEmployeeData(selectedEmpId);
        }

        await loadProfileCompletion(isMyProfile ? null : selectedEmpId);
        setError("");
        alert("Bank details updated successfully!");
      }

      setIsEditing(false);
    } catch (err) {
      console.error("Error saving data:", err);
      setError("Failed to save changes. Please try again.");
    }
  };

  // NEW: Handle document modal
  const handleOpenDocumentModal = (category, documentType = "") => {
    setModalCategory(category);
    setModalDocumentType(documentType);
    setShowDocumentModal(true);
  };

  // const handleCloseDocumentModal = () => {
  //   setShowDocumentModal(false);
  //   setModalCategory("");
  //   setModalDocumentType("");
  // };
  const handleCloseDocumentModal = () => {
    setShowDocumentModal(false);
    setModalCategory("");
    setModalDocumentType("");
    setEditMode(false);
    setEditDocumentId(null);
    setEditDocumentData(null);
  };

  const handleDocumentSave = () => {
    // Reload documents after save
    if (isMyProfile) {
      loadCurrentUserDocuments();
    } else if (selectedEmpId) {
      loadEmployeeDocuments(selectedEmpId);
    }
  };

  // NEW: Handle document delete
  const handleDeleteDocument = async (documentId, category) => {
    if (!confirm("Are you sure you want to delete this document?")) {
      return;
    }

    try {
      const deleteUrl = isMyProfile
        ? `${API_BASE_URL}/api/documents/me/documents/${category}/${documentId}`
        : `${API_BASE_URL}/api/documents/employee/${selectedEmpId}/documents/${category}/${documentId}`;

      const response = await fetchWithAuth(deleteUrl, {
        method: "DELETE",
      });

      const result = await response.json();

      if (response.ok) {
        alert(result.message || "Document deleted successfully!");
        // Reload documents
        if (isMyProfile) {
          loadCurrentUserDocuments();
        } else if (selectedEmpId) {
          loadEmployeeDocuments(selectedEmpId);
        }
      } else {
        alert(result.error || "Failed to delete document");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete document. Please try again.");
    }
  };

  const renderProfileCards = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employeeList.map((employee) => (
          <div
            key={employee.emp_id}
            className="bg-white rounded-lg shadow-md p-6 border border-gray-200 relative"
          >
            {/* 3-dot menu button */}
            <div className="absolute top-4 right-4">
              <button
                className="text-gray-400 hover:text-gray-600 p-1"
                onClick={(e) => {
                  e.stopPropagation();
                  setVisibleDocuments(
                    visibleDocuments[`menu_${employee.emp_id}`]
                      ? {}
                      : { [`menu_${employee.emp_id}`]: true }
                  );
                }}
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                </svg>
              </button>

              {/* Dropdown menu */}
              {visibleDocuments[`menu_${employee.emp_id}`] && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setVisibleDocuments({})}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-20 border border-gray-200">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteEmployee(
                          employee.emp_id,
                          `${employee.first_name} ${employee.last_name}`
                        );
                      }}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md"
                    >
                      🗑️ Delete Employee
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Rest of the card - make it clickable */}
            <div
              onClick={() => handleProfileCardClick(employee.emp_id)}
              className="cursor-pointer"
            >
              <div className="flex items-center space-x-4">
                {employee.profile_picture ? (
                  <img
                    src={`http://localhost:5550${employee.profile_picture}`}
                    alt={`${employee.first_name} ${employee.last_name}`}
                    className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-xl font-bold text-white">
                      {employee.first_name?.charAt(0)?.toUpperCase() || "E"}
                    </span>
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {employee.first_name} {employee.last_name}
                  </h3>
                  <p className="text-sm text-gray-600">ID: {employee.emp_id}</p>
                  <p className="text-sm text-gray-600">
                    {employee.job_title || "No Title"}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">
                    Department:
                  </span>
                  <span className="text-sm text-gray-700">
                    {employee.department || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">
                    Gender:
                  </span>
                  <span className="text-sm text-gray-700">
                    {employee.gender || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">
                    Country:
                  </span>
                  <span className="text-sm text-gray-700">
                    {employee.work_country || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">
                    Email:
                  </span>
                  <span className="text-sm text-gray-700 truncate">
                    {employee.work_email || "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderIdentityDocuments = () => {
    // const [visibleDocuments, setVisibleDocuments] = useState({});

    const category = "identity"; // ADD THIS LINE at the very beginning of the function
    const toggleVisibility = (docId) => {
      setVisibleDocuments((prev) => ({
        ...prev,
        [docId]: !prev[docId],
      }));
    };

    const identityTypes = [
      { type: "aadhaar", label: "Aadhaar Card", flag: "🇮🇳" },
      { type: "pan", label: "Pan Card", flag: "🇮🇳" },
      { type: "voter_id", label: "Voter Id Card", flag: "🇮🇳" },
      { type: "driving_license", label: "Driving License", flag: "🇮🇳" },
      { type: "passport", label: "Passport", flag: "🇮🇳" },
    ];

    return (
      <div className="space-y-4">
        {identityTypes.map((idType) => {
          const docs =
            documentsData.identity?.filter(
              (doc) => doc.document_type === idType.type
            ) || [];

          if (docs.length === 0) {
            return (
              <div
                key={idType.type}
                className="bg-white rounded-lg border border-gray-200"
              >
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{idType.flag}</span>
                    <span className="font-medium text-gray-700">
                      {idType.label}
                    </span>
                  </div>
                  {canEdit() && (
                    <button
                      onClick={() =>
                        handleOpenDocumentModal("identity", idType.type)
                      }
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      +Add details
                    </button>
                  )}
                </div>
              </div>
            );
          }

          return docs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-lg border border-gray-200"
            >
              <div className="p-4 flex items-center justify-between border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{idType.flag}</span>
                  <span className="font-medium text-gray-700">
                    {idType.label}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  {doc.file_name && (
                    <a
                      href={`${API_BASE_URL}/uploads/documents/identity/${doc.file_name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm"
                    >
                      <span>📎</span>
                      <span>1 file(s)</span>
                    </a>
                  )}

                  {/* <span
                    className={`px-3 py-1 rounded text-xs font-medium uppercase ${
                      doc.verification_status === "Verified"
                        ? "bg-green-100 text-green-700"
                        : doc.verification_status === "Rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {doc.verification_status}
                  </span> */}

                  {/* <span
                    className={`px-3 py-1 rounded text-xs font-medium uppercase ${
                      doc.verification_status === "Verified" ||
                      doc.verification_status === "Approved"
                        ? "bg-green-100 text-green-700"
                        : doc.verification_status === "Rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {doc.verification_status}
                  </span> */}

                  <span
                    className={`px-3 py-1 rounded text-xs font-medium uppercase ${
                      doc.verification_status === "Approved"
                        ? "bg-green-100 text-green-700"
                        : doc.verification_status === "Rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {doc.verification_status}
                  </span>

                  {/* {canEdit() && (
                    <button
                      onClick={() => handleDeleteDocument(doc.id, "identity")}
                      className="text-gray-400 hover:text-red-600"
                    >
                      ⋮
                    </button>
                  )} */}
                  {/* {canEdit() && (
                    <div className="relative group">
                      <button className="text-gray-400 hover:text-gray-600">
                        ⋮
                      </button>
                      <div className="hidden group-hover:block absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                        <button
                          onClick={() => handleEditDocument(doc.id, "identity")}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteDocument(doc.id, "identity")
                          }
                          className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )} */}
                  {/* {canEdit() && (
                    <div className="relative">
                      <button
                        className="text-gray-400 hover:text-gray-600 px-2 py-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVisibleDocuments((prev) => ({
                            ...prev,
                            [`menu_${doc.id}`]: !prev[`menu_${doc.id}`],
                          }));
                        }}
                      >
                        ⋮
                      </button>
                      {visibleDocuments[`menu_${doc.id}`] && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() =>
                              setVisibleDocuments((prev) => ({
                                ...prev,
                                [`menu_${doc.id}`]: false,
                              }))
                            }
                          />
                          <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-20 border border-gray-200">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${doc.id}`]: false,
                                }));
                                handleEditDocument(doc.id, "identity");
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-t-md"
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${doc.id}`]: false,
                                }));
                                handleDeleteDocument(doc.id, "identity");
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-md"
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )} */}

                  {canEdit() && (
                    <div className="relative">
                      <button
                        className="text-gray-400 hover:text-gray-600 px-2 py-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVisibleDocuments((prev) => ({
                            ...prev,
                            [`menu_${doc.id}`]: !prev[`menu_${doc.id}`],
                          }));
                        }}
                      >
                        ⋮
                      </button>
                      {visibleDocuments[`menu_${doc.id}`] && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() =>
                              setVisibleDocuments((prev) => ({
                                ...prev,
                                [`menu_${doc.id}`]: false,
                              }))
                            }
                          />
                          <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-20 border border-gray-200">
                            {/* Show Verify option only for Admin/HR viewing others */}
                            {!isMyProfile && (isAdmin() || isHR()) && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setVisibleDocuments((prev) => ({
                                    ...prev,
                                    [`menu_${doc.id}`]: false,
                                  }));
                                  handleVerifyDocument(doc.id, category); // 'identity', 'experience', or 'certificates'
                                }}
                                className="block w-full text-left px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-t-md"
                              >
                                ✓ Verify Document
                              </button>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${doc.id}`]: false,
                                }));
                                handleEditDocument(doc.id, category);
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${doc.id}`]: false,
                                }));
                                handleDeleteDocument(doc.id, category);
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-md"
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="p-4 grid grid-cols-4 gap-4 text-sm">
                {/* {idType.type === "aadhaar" && (
                  <>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Aadhaar Number
                      </div>
                      <div className="font-medium">
                        {doc.aadhaar_number || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Enrollment Number
                      </div>
                      <div className="font-medium">
                        {doc.enrollment_number || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Date of Birth
                      </div>
                      <div className="font-medium">
                        {formatDateForDisplay(doc.date_of_birth) || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Name
                      </div>
                      <div className="font-medium">{doc.name || "-"}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Address
                      </div>
                      <div className="font-medium">{doc.address || "-"}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Gender
                      </div>
                      <div className="font-medium">{doc.gender || "-"}</div>
                    </div>
                  </>
                )} */}
                {idType.type === "aadhaar" && (
                  <>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Aadhaar Number
                      </div>
                      <div className="font-medium flex items-center gap-2">
                        {visibleDocuments[doc.id]
                          ? formatAadhaar(doc.aadhaar_number || "-")
                          : maskAadhaar(doc.aadhaar_number || "-")}
                        <button
                          onClick={() => toggleVisibility(doc.id)}
                          className="text-blue-600 hover:text-blue-700 text-sm"
                          title={visibleDocuments[doc.id] ? "Hide" : "Show"}
                        >
                          {visibleDocuments[doc.id] ? "👁️" : "👁️‍🗨️"}
                        </button>
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Enrollment Number
                      </div>
                      <div className="font-medium">
                        {doc.enrollment_number || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Date of Birth
                      </div>
                      <div className="font-medium">
                        {formatDateForDisplay(doc.date_of_birth) || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Name
                      </div>
                      <div className="font-medium">{doc.name || "-"}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Address
                      </div>
                      <div className="font-medium">{doc.address || "-"}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Gender
                      </div>
                      <div className="font-medium">{doc.gender || "-"}</div>
                    </div>
                  </>
                )}
                {/* {idType.type === "pan" && (
                  <>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Permanent Account
                      </div>
                      <div className="font-medium">
                        {doc.permanent_account || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Name
                      </div>
                      <div className="font-medium">{doc.name || "-"}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Date of Birth
                      </div>
                      <div className="font-medium">
                        {formatDateForDisplay(doc.date_of_birth) || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Parent's Name
                      </div>
                      <div className="font-medium">
                        {doc.parent_name || "-"}
                      </div>
                    </div>
                  </>
                )} */}
                {idType.type === "pan" && (
                  <>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Permanent Account
                      </div>
                      <div className="font-medium flex items-center gap-2">
                        {visibleDocuments[doc.id]
                          ? formatPAN(doc.permanent_account || "-")
                          : maskPAN(doc.permanent_account || "-")}
                        <button
                          onClick={() => toggleVisibility(doc.id)}
                          className="text-blue-600 hover:text-blue-700 text-sm"
                          title={visibleDocuments[doc.id] ? "Hide" : "Show"}
                        >
                          {visibleDocuments[doc.id] ? "👁️" : "👁️‍🗨️"}
                        </button>
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Name
                      </div>
                      <div className="font-medium">{doc.name || "-"}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Date of Birth
                      </div>
                      <div className="font-medium">
                        {formatDateForDisplay(doc.date_of_birth) || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Parent's Name
                      </div>
                      <div className="font-medium">
                        {doc.parent_name || "-"}
                      </div>
                    </div>
                  </>
                )}

                {idType.type === "voter_id" && (
                  <>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Voter ID Number
                      </div>
                      <div className="font-medium">
                        {doc.voter_id_number || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Name
                      </div>
                      <div className="font-medium">{doc.name || "-"}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Parent/Spouse Name
                      </div>
                      <div className="font-medium">
                        {doc.parent_spouse_name || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Gender
                      </div>
                      <div className="font-medium">{doc.gender || "-"}</div>
                    </div>
                  </>
                )}
                {/* {idType.type === "driving_license" && (
                  <>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        License Number
                      </div>
                      <div className="font-medium">
                        {doc.license_number || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Name
                      </div>
                      <div className="font-medium">{doc.name || "-"}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Date of Birth
                      </div>
                      <div className="font-medium">
                        {formatDateForDisplay(doc.date_of_birth) || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Blood Group
                      </div>
                      <div className="font-medium">
                        {doc.blood_group || "-"}
                      </div>
                    </div>
                  </>
                )} */}

                {idType.type === "driving_license" && (
                  <>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        License Number
                      </div>
                      <div className="font-medium">
                        {formatDrivingLicense(doc.license_number || "-")}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Name
                      </div>
                      <div className="font-medium">{doc.name || "-"}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Date of Birth
                      </div>
                      <div className="font-medium">
                        {formatDateForDisplay(doc.date_of_birth) || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Blood Group
                      </div>
                      <div className="font-medium">
                        {doc.blood_group || "-"}
                      </div>
                    </div>
                  </>
                )}
                {idType.type === "passport" && (
                  <>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Passport Number
                      </div>
                      <div className="font-medium">
                        {doc.passport_number || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Name
                      </div>
                      <div className="font-medium">{doc.name || "-"}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Date of Birth
                      </div>
                      <div className="font-medium">
                        {formatDateForDisplay(doc.date_of_birth) || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs uppercase mb-1">
                        Gender
                      </div>
                      <div className="font-medium">{doc.gender || "-"}</div>
                    </div>
                  </>
                )}
              </div>
            </div>
          ));
        })}
      </div>
    );
  };

  const renderExperienceDocuments = () => {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          {canEdit() && (
            <button
              onClick={() => handleOpenDocumentModal("experience")}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm font-medium"
            >
              + Add Experience
            </button>
          )}
        </div>
        {documentsData.experience && documentsData.experience.length > 0 ? (
          documentsData.experience.map((exp) => (
            <div
              key={exp.id}
              className="bg-white rounded-lg border border-gray-200"
            >
              <div className="p-4 flex items-center justify-between border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">💼</span>
                  <span className="font-medium text-gray-700">
                    {exp.job_title} at {exp.company_name}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  {exp.file_name && (
                    <a
                      href={`${API_BASE_URL}/uploads/documents/experience/${exp.file_name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm"
                    >
                      <span>📎</span>
                      <span>1 file(s)</span>
                    </a>
                  )}

                  {/* ADD THIS BLOCK */}
                  <span
                    className={`px-3 py-1 rounded text-xs font-medium uppercase ${
                      exp.verification_status === "Approved"
                        ? "bg-green-100 text-green-700"
                        : exp.verification_status === "Rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {exp.verification_status}
                  </span>

                  {/* {canEdit() && (
                    <button
                      onClick={() => handleDeleteDocument(exp.id, "experience")}
                      className="text-gray-400 hover:text-red-600"
                    >
                      ⋮
                    </button>
                  )} */}
                  {/* {canEdit() && (
                    <div className="relative group">
                      <button className="text-gray-400 hover:text-gray-600">
                        ⋮
                      </button>
                      <div className="hidden group-hover:block absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                        <button
                          onClick={() =>
                            handleEditDocument(doc.id, "experience")
                          }
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteDocument(doc.id, "experience")
                          }
                          className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )} */}
                  {/* {canEdit() && (
                    <div className="relative">
                      <button
                        className="text-gray-400 hover:text-gray-600 px-2 py-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVisibleDocuments((prev) => ({
                            ...prev,
                            [`menu_${exp.id}`]: !prev[`menu_${exp.id}`],
                          }));
                        }}
                      >
                        ⋮
                      </button>
                      {visibleDocuments[`menu_${exp.id}`] && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() =>
                              setVisibleDocuments((prev) => ({
                                ...prev,
                                [`menu_${exp.id}`]: false,
                              }))
                            }
                          />
                          <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-20 border border-gray-200">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${exp.id}`]: false,
                                }));
                                handleEditDocument(exp.id, "experience");
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-t-md"
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${exp.id}`]: false,
                                }));
                                handleDeleteDocument(exp.id, "experience");
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-md"
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )} */}

                  {canEdit() && (
                    <div className="relative">
                      <button
                        className="text-gray-400 hover:text-gray-600 px-2 py-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVisibleDocuments((prev) => ({
                            ...prev,
                            [`menu_${exp.id}`]: !prev[`menu_${exp.id}`],
                          }));
                        }}
                      >
                        ⋮
                      </button>
                      {visibleDocuments[`menu_${exp.id}`] && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() =>
                              setVisibleDocuments((prev) => ({
                                ...prev,
                                [`menu_${exp.id}`]: false,
                              }))
                            }
                          />
                          <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-20 border border-gray-200">
                            {/* Show Verify option only for Admin/HR viewing others */}
                            {!isMyProfile && (isAdmin() || isHR()) && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setVisibleDocuments((prev) => ({
                                    ...prev,
                                    [`menu_${exp.id}`]: false,
                                  }));
                                  handleVerifyDocument(exp.id, "experience");
                                }}
                                className="block w-full text-left px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-t-md"
                              >
                                ✓ Verify Document
                              </button>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${exp.id}`]: false,
                                }));
                                handleEditDocument(exp.id, "experience");
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${exp.id}`]: false,
                                }));
                                handleDeleteDocument(exp.id, "experience");
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-md"
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="p-4 grid grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-gray-500 text-xs uppercase mb-1">
                    Company Name
                  </div>
                  <div className="font-medium">{exp.company_name || "-"}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase mb-1">
                    Job Title
                  </div>
                  <div className="font-medium">{exp.job_title || "-"}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase mb-1">
                    Date of Joining
                  </div>
                  <div className="font-medium">
                    {formatDateForDisplay(exp.date_of_joining) || "-"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase mb-1">
                    Date of Relieving
                  </div>
                  <div className="font-medium">
                    {formatDateForDisplay(exp.date_of_relieving) || "-"}
                  </div>
                </div>
                {exp.location && (
                  <div>
                    <div className="text-gray-500 text-xs uppercase mb-1">
                      Location
                    </div>
                    <div className="font-medium">{exp.location}</div>
                  </div>
                )}
                {exp.description && (
                  <div className="col-span-4">
                    <div className="text-gray-500 text-xs uppercase mb-1">
                      Description
                    </div>
                    <div className="font-medium">{exp.description}</div>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 py-12 bg-white rounded-lg border border-gray-200">
            No previous experience records found.
          </div>
        )}
      </div>
    );
  };

  const renderCertificatesDocuments = () => {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          {canEdit() && (
            <button
              onClick={() => handleOpenDocumentModal("certificates")}
              className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 text-sm font-medium"
            >
              + Add Certificate
            </button>
          )}
        </div>
        {documentsData.certificates && documentsData.certificates.length > 0 ? (
          documentsData.certificates.map((cert) => (
            <div
              key={cert.id}
              className="bg-white rounded-lg border border-gray-200"
            >
              <div className="p-4 flex items-center justify-between border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🎓</span>
                  <span className="font-medium text-gray-700">
                    {cert.degree}
                    {cert.branch_specialization &&
                      ` - ${cert.branch_specialization}`}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  {cert.file_name && (
                    <a
                      href={`${API_BASE_URL}/uploads/documents/certificates/${cert.file_name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm"
                    >
                      <span>📎</span>
                      <span>1 file(s)</span>
                    </a>
                  )}

                  {/* ADD THIS BLOCK */}
                  <span
                    className={`px-3 py-1 rounded text-xs font-medium uppercase ${
                      cert.verification_status === "Approved"
                        ? "bg-green-100 text-green-700"
                        : cert.verification_status === "Rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {cert.verification_status}
                  </span>

                  {/* {canEdit() && (
                    <button
                      onClick={() =>
                        handleDeleteDocument(cert.id, "certificates")
                      }
                      className="text-gray-400 hover:text-red-600"
                    >
                      ⋮
                    </button>
                  )} */}
                  {/* {canEdit() && (
                    <div className="relative group">
                      <button className="text-gray-400 hover:text-gray-600">
                        ⋮
                      </button>
                      <div className="hidden group-hover:block absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                        <button
                          onClick={() =>
                            handleEditDocument(doc.id, "certificates")
                          }
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteDocument(doc.id, "certificates")
                          }
                          className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )} */}
                  {/* {canEdit() && (
                    <div className="relative">
                      <button
                        className="text-gray-400 hover:text-gray-600 px-2 py-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVisibleDocuments((prev) => ({
                            ...prev,
                            [`menu_${cert.id}`]: !prev[`menu_${cert.id}`],
                          }));
                        }}
                      >
                        ⋮
                      </button>
                      {visibleDocuments[`menu_${cert.id}`] && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() =>
                              setVisibleDocuments((prev) => ({
                                ...prev,
                                [`menu_${cert.id}`]: false,
                              }))
                            }
                          />
                          <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-20 border border-gray-200">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${cert.id}`]: false,
                                }));
                                handleEditDocument(cert.id, "certificates");
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-t-md"
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${cert.id}`]: false,
                                }));
                                handleDeleteDocument(cert.id, "certificates");
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-md"
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )} */}
                  {canEdit() && (
                    <div className="relative">
                      <button
                        className="text-gray-400 hover:text-gray-600 px-2 py-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVisibleDocuments((prev) => ({
                            ...prev,
                            [`menu_${cert.id}`]: !prev[`menu_${cert.id}`],
                          }));
                        }}
                      >
                        ⋮
                      </button>
                      {visibleDocuments[`menu_${cert.id}`] && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() =>
                              setVisibleDocuments((prev) => ({
                                ...prev,
                                [`menu_${cert.id}`]: false,
                              }))
                            }
                          />
                          <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-20 border border-gray-200">
                            {/* Show Verify option only for Admin/HR viewing others */}
                            {!isMyProfile && (isAdmin() || isHR()) && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setVisibleDocuments((prev) => ({
                                    ...prev,
                                    [`menu_${cert.id}`]: false,
                                  }));
                                  handleVerifyDocument(cert.id, "certificates");
                                }}
                                className="block w-full text-left px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-t-md"
                              >
                                ✓ Verify Document
                              </button>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${cert.id}`]: false,
                                }));
                                handleEditDocument(cert.id, "certificates");
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleDocuments((prev) => ({
                                  ...prev,
                                  [`menu_${cert.id}`]: false,
                                }));
                                handleDeleteDocument(cert.id, "certificates");
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-md"
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="p-4 grid grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-gray-500 text-xs uppercase mb-1">
                    Degree
                  </div>
                  <div className="font-medium">{cert.degree || "-"}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase mb-1">
                    Specialization
                  </div>
                  <div className="font-medium">
                    {cert.branch_specialization || "-"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase mb-1">
                    University
                  </div>
                  <div className="font-medium">
                    {cert.university_college || "-"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase mb-1">
                    CGPA/Percentage
                  </div>
                  <div className="font-medium">
                    {cert.cgpa_percentage || "-"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase mb-1">
                    Year of Joining
                  </div>
                  <div className="font-medium">
                    {formatDateForDisplay(cert.year_of_joining) || "-"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase mb-1">
                    Year of Completion
                  </div>
                  <div className="font-medium">
                    {formatDateForDisplay(cert.year_of_completion) || "-"}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 py-12 bg-white rounded-lg border border-gray-200">
            No certificates uploaded yet.
          </div>
        )}
      </div>
    );
  };

  const renderDocumentsTab = () => {
    //const [activeFolder, setActiveFolder] = useState("identity");

    if (!documentsData) {
      return (
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold mb-3">Documents</h2>
          <p>Loading documents...</p>
        </div>
      );
    }

    // Calculate document counts
    const docCounts = {
      identity: documentsData.identity?.length || 0,
      experience: documentsData.experience?.length || 0,
      certificates: documentsData.certificates?.length || 0,
      letters: 0, // Add when implemented
      onboarding: 0, // Add when implemented
      exiting: 0, // Add when implemented
      signatures: 0, // Add when implemented
    };

    const folders = [
      {
        id: "letters",
        label: "Employee Letters",
        icon: "📄",
        count: docCounts.letters,
      },
      {
        id: "identity",
        label: "Identity",
        icon: "🪪",
        count: docCounts.identity,
      },
      {
        id: "experience",
        label: "Previous Experience",
        icon: "💼",
        count: docCounts.experience,
      },
      {
        id: "certificates",
        label: "Degrees & Certificates",
        icon: "🎓",
        count: docCounts.certificates,
      },
      {
        id: "onboarding",
        label: "Onboarding",
        icon: "👋",
        count: docCounts.onboarding,
      },
      {
        id: "exiting",
        label: "Exiting documents",
        icon: "🚪",
        count: docCounts.exiting,
      },
      {
        id: "signatures",
        label: "Signatures",
        icon: "✍️",
        count: docCounts.signatures,
      },
    ];

    return (
      <div className="flex gap-4">
        {/* Left Sidebar - Folders */}
        <div className="w-80 bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-600 mb-4 uppercase tracking-wide">
            Employee Document Folders
          </h3>
          <div className="space-y-2">
            {folders.map((folder) => (
              <button
                key={folder.id}
                onClick={() => setActiveFolder(folder.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                  activeFolder === folder.id
                    ? "bg-white shadow-sm border-l-4 border-blue-500"
                    : "hover:bg-white hover:shadow-sm"
                }`}
              >
                <div className="w-10 h-10 bg-cyan-400 rounded-full flex items-center justify-center text-white text-xl">
                  {folder.icon}
                </div>
                <div className="flex-1 text-left">
                  <div className="font-medium text-gray-800">
                    {folder.label}
                  </div>
                  <div className="text-sm text-gray-500">
                    {folder.count} document{folder.count !== 1 ? "s" : ""}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 space-y-4">
          {activeFolder === "identity" && renderIdentityDocuments()}
          {activeFolder === "experience" && renderExperienceDocuments()}
          {activeFolder === "certificates" && renderCertificatesDocuments()}
          {activeFolder === "letters" && (
            <div className="text-center text-gray-500 py-12">
              Employee Letters - Coming Soon
            </div>
          )}
          {activeFolder === "onboarding" && (
            <div className="text-center text-gray-500 py-12">
              Onboarding Documents - Coming Soon
            </div>
          )}
          {activeFolder === "exiting" && (
            <div className="text-center text-gray-500 py-12">
              Exiting Documents - Coming Soon
            </div>
          )}
          {activeFolder === "signatures" && (
            <div className="text-center text-gray-500 py-12">
              Signatures - Coming Soon
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <main className="flex-1">
          <Header />
          <div className="flex justify-center items-center h-full">
            <div className="text-xl">Loading profile data...</div>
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
                  setLoading(true);
                  initializeProfileView();
                }}
                className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Retry
              </button>
              {error.includes("Session expired") && (
                <button
                  onClick={() => navigate("/")}
                  className="mt-2 ml-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Go to Login
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  const getPageTitle = () => {
    if (isMyProfile) {
      if (isEmployee()) {
        return "My Profile";
      } else if (isAdmin()) {
        return "Admin Profile";
      } else if (isHR()) {
        return "My Profile";
      }
      return "My Profile";
    } else if (isAdmin() || isHR()) {
      return showProfileCards ? "Employee Profiles" : "Employee Profile";
    }
    return "Profile";
  };

  const canEdit = () => {
    if (isMyProfile) {
      return isEmployee() || isHR();
    } else {
      return (isAdmin() || isHR()) && selectedEmpId;
    }
  };

  const renderAdminHRProfile = () => {
    if (!profileData?.userProfile) return null;

    const { name, email, role } = profileData.userProfile;

    return (
      <div className="space-y-6">
        <div className="bg-white shadow-lg rounded-lg p-8">
          <div className="flex items-center space-x-6 mb-6">
            <div className="w-24 h-24 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
              <span className="text-3xl font-bold text-white">
                {name?.charAt(0)?.toUpperCase() || "U"}
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {name || "User"}
              </h2>
              <p className="text-lg text-gray-600 capitalize">
                {role || "Unknown Role"}
              </p>
              <p className="text-gray-500">{email || "No email available"}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-lg">
            <div className="space-y-3">
              <div>
                <span className="font-semibold text-gray-700">Full Name:</span>
                <p className="text-gray-900">{name || "Not specified"}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Role:</span>
                <p className="text-gray-900 capitalize">
                  {role || "Not specified"}
                </p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <span className="font-semibold text-gray-700">Work Email:</span>
                <p className="text-gray-900">{email || "Not specified"}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-700">
                  Access Level:
                </span>
                <p className="text-gray-900">
                  {role === "admin"
                    ? "Full System Access"
                    : "HR Management Access"}
                </p>
              </div>
            </div>
          </div>

          {(isAdmin() || isHR()) && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">
                Management Tools
              </h3>
              <p className="text-blue-700 text-sm">
                Use the sidebar to access employee management features like
                "View Other Profiles", "Add Employee", and other administrative
                functions.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1">
        <Header />
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">{getPageTitle()}</h1>
            {!isMyProfile && !showProfileCards && selectedEmpId && (
              <button
                onClick={handleBackToCards}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Back to Employee List
              </button>
            )}
          </div>

          {/* Employee Selection Dropdown - Only for Admin/HR viewing others */}
          {!isMyProfile && (isAdmin() || isHR()) && !showProfileCards && (
            <div className="mb-4">
              <label className="font-semibold mr-2">Select Employee ID:</label>
              <select
                value={selectedEmpId || ""}
                onChange={handleEmpChange}
                className="border px-3 py-2 rounded"
              >
                <option value="">-- Select Employee --</option>
                {employeeIDs.map((emp) => (
                  <option key={emp.emp_id} value={emp.emp_id}>
                    {emp.emp_id}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Admin/HR Simple Profile View */}
          {isMyProfile && (isAdmin() || isHR()) && renderAdminHRProfile()}

          {/* Employee/HR Welcome Message */}
          {isMyProfile && (isEmployee() || isHR()) && profileData && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-blue-800">
                Welcome, {profileData?.aboutPage?.first_name}{" "}
                {profileData?.aboutPage?.last_name}!
              </h2>
              <p className="text-blue-600">
                This is your {isHR() ? "HR" : "employee"} dashboard. You can
                view and edit your profile information below.
              </p>
            </div>
          )}

          {/* Profile Cards View - Only for Admin/HR viewing others */}
          {!isMyProfile && (isAdmin() || isHR()) && showProfileCards && (
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Select an Employee
                </h2>
                <p className="text-gray-600">
                  Click on any employee card to view their detailed profile.
                </p>
              </div>
              {renderProfileCards()}
            </div>
          )}

          {/* Employee/HR Detailed Profile (4-tab system with Documents) */}
          {profileData &&
            (isEmployee() ||
              isHR() ||
              (!isMyProfile && (isAdmin() || isHR()))) &&
            profileData.aboutPage &&
            !showProfileCards && (
              <>
                {/* Profile Header with Picture */}
                <div className="bg-white shadow rounded-lg overflow-hidden">
                  {/* Banner Background */}
                  <div className="h-32 bg-gradient-to-r from-green-400 via-blue-500 to-purple-600"></div>

                  {/* Profile Content */}
                  <div className="px-6 pb-6">
                    <div className="flex items-start -mt-16 mb-4">
                      {/* Profile Picture */}
                      <div className="relative">
                        {/* <img
                          src={
                            previewPic ||
                            profilePic ||
                            "https://via.placeholder.com/150?text=Profile+Photo"
                          }
                          alt="Profile"
                          className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                        /> */}

                        {/* <img
                          src={
                            previewPic ||
                            (profilePic
                              ? `http://localhost:5550${profilePic}`
                              : null) ||
                            "https://via.placeholder.com/150?text=Profile+Photo"
                          }
                          alt="Profile"
                          className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                        /> */}
                        {/* REPLACE THIS SECTION */}
                        <img
                          src={
                            previewPic ||
                            (profilePic
                              ? `http://localhost:5550${profilePic}` // profilePic already contains /uploads/...
                              : null) ||
                            "https://via.placeholder.com/150?text=Profile+Photo"
                          }
                          alt="Profile"
                          className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                        />
                        {canEdit() && (
                          <label className="absolute bottom-0 right-0 bg-green-600 text-white text-xs px-3 py-1 rounded-full cursor-pointer hover:bg-green-700 shadow-md">
                            Upload
                            {/* <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                  setPreviewPic(URL.createObjectURL(file));
                                  const formData = new FormData();
                                  formData.append("profile_picture", file);

                                  const uploadUrl = isMyProfile
                                    ? `${API_BASE_URL}/api/View_Profile/me/upload_pic`
                                    : `${API_BASE_URL}/api/View_Profile/employee/${selectedEmpId}/upload_pic`;

                                  fetchWithAuth(uploadUrl, {
                                    method: "POST",
                                    body: formData,
                                    headers: {},
                                  })
                                    .then((res) => res.json())
                                    .then((data) =>
                                      setProfilePic(data?.profile_picture_url)
                                    )
                                    .catch((err) => {
                                      console.error(
                                        "Error uploading picture:",
                                        err
                                      );
                                      setError(
                                        "Failed to upload profile picture"
                                      );
                                    });
                                }
                              }}
                              className="hidden"
                            /> */}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                  setPreviewPic(URL.createObjectURL(file));
                                  const formData = new FormData();
                                  formData.append("profile_picture", file);

                                  const uploadUrl = isMyProfile
                                    ? `${API_BASE_URL}/api/View_Profile/me/upload_pic`
                                    : `${API_BASE_URL}/api/View_Profile/employee/${selectedEmpId}/upload_pic`;

                                  fetchWithAuth(uploadUrl, {
                                    method: "POST",
                                    body: formData,
                                    headers: {},
                                  })
                                    .then((res) => res.json())
                                    .then((data) => {
                                      // CHANGED: Set the relative path directly
                                      setProfilePic(data?.profile_picture_url);
                                      // Reload profile data to get updated picture
                                      if (isMyProfile) {
                                        loadCurrentUserProfile();
                                      } else {
                                        loadEmployeeData(selectedEmpId);
                                      }
                                    })
                                    .catch((err) => {
                                      console.error(
                                        "Error uploading picture:",
                                        err
                                      );
                                      setError(
                                        "Failed to upload profile picture"
                                      );
                                      setPreviewPic(null); // Reset preview on error
                                    });
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>

                      {/* Profile Information */}
                      <div className="ml-6 mt-16 flex-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            {/* ✅ ADD PROGRESS RING HERE */}
                            {profileCompletion && (
                              <ProfileCompletionRing
                                percentage={profileCompletion.totalPercentage}
                              />
                            )}

                            <div>
                              <h2 className="text-3xl font-bold text-gray-900">
                                {profileData?.topBar?.display_name ||
                                  `${profileData?.aboutPage?.first_name} ${profileData?.aboutPage?.last_name}`}
                              </h2>
                              <p className="text-lg text-gray-600 mt-1">
                                {profileData?.topBar?.job_title ||
                                  "No Job Title"}
                              </p>
                              {/* ✅ ADD PERCENTAGE TEXT */}
                              {profileCompletion && (
                                <p
                                  className={`text-sm mt-1 font-medium ${
                                    profileCompletion.totalPercentage === 100
                                      ? "text-green-600"
                                      : "text-gray-500"
                                  }`}
                                >
                                  {profileCompletion.totalPercentage === 100
                                    ? "✅ Profile Setup Completed!"
                                    : `Profile Setup: ${profileCompletion.totalPercentage}%`}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {isMyProfile && (
                              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                NOT IN YET
                              </span>
                            )}
                            {/* Three Dot Menu */}
                            <div className="relative">
                              <button
                                className="text-gray-600 hover:text-gray-800 p-2 rounded-full hover:bg-gray-100"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setVisibleDocuments((prev) => ({
                                    ...prev,
                                    profileMenu: !prev.profileMenu,
                                  }));
                                }}
                              >
                                <svg
                                  className="w-6 h-6"
                                  fill="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <circle cx="12" cy="5" r="2" />
                                  <circle cx="12" cy="12" r="2" />
                                  <circle cx="12" cy="19" r="2" />
                                </svg>
                              </button>
                              {visibleDocuments.profileMenu && (
                                <>
                                  <div
                                    className="fixed inset-0 z-10"
                                    onClick={() =>
                                      setVisibleDocuments((prev) => ({
                                        ...prev,
                                        profileMenu: false,
                                      }))
                                    }
                                  />
                                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg z-20 border border-gray-200 py-1">
                                    {/* ID Card - Only for own profile */}
                                    {isMyProfile && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setVisibleDocuments((prev) => ({
                                            ...prev,
                                            profileMenu: false,
                                          }));
                                          handleShowIdCard();
                                        }}
                                        className="flex items-center w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                                      >
                                        <svg
                                          className="w-5 h-5 mr-3 text-gray-400"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
                                          />
                                        </svg>
                                        ID Card
                                      </button>
                                    )}

                                    {/* Resign from Job - Only for own profile */}
                                    {isMyProfile && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setVisibleDocuments((prev) => ({
                                            ...prev,
                                            profileMenu: false,
                                          }));
                                          handleOpenResignationModal();
                                        }}
                                        className="flex items-center w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50"
                                      >
                                        <svg
                                          className="w-5 h-5 mr-3 text-red-400"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                                          />
                                        </svg>
                                        Resign from Job
                                      </button>
                                    )}

                                    {/* Initiate Exit - Only for HR/Admin viewing other employees */}
                                    {(isHR() || isAdmin()) &&
                                      !isMyProfile &&
                                      selectedEmpId && (
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setVisibleDocuments((prev) => ({
                                              ...prev,
                                              profileMenu: false,
                                            }));
                                            handleInitiateExit();
                                          }}
                                          className="flex items-center w-full text-left px-4 py-3 text-sm text-orange-600 hover:bg-orange-50"
                                        >
                                          <svg
                                            className="w-5 h-5 mr-3 text-orange-400"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                          >
                                            <path
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              strokeWidth={2}
                                              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                                            />
                                          </svg>
                                          Initiate Exit
                                        </button>
                                      )}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Contact and Details Grid */}
                        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* Email */}
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <svg
                                className="w-5 h-5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                />
                              </svg>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase tracking-wide">
                                Email
                              </p>
                              <p className="text-sm font-medium text-gray-900">
                                {profileData?.topBar?.work_email || "N/A"}
                              </p>
                            </div>
                          </div>

                          {/* Phone */}
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <svg
                                className="w-5 h-5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                />
                              </svg>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase tracking-wide">
                                Phone
                              </p>
                              <p className="text-sm font-medium text-gray-900">
                                {profileData?.topBar?.mobile_no || "N/A"}
                              </p>
                            </div>
                          </div>

                          {/* Location */}
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <svg
                                className="w-5 h-5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                              </svg>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase tracking-wide">
                                Location
                              </p>
                              <p className="text-sm font-medium text-gray-900">
                                {profileData?.topBar?.location || "N/A"}
                              </p>
                            </div>
                          </div>

                          {/* Employee ID */}
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <svg
                                className="w-5 h-5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
                                />
                              </svg>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase tracking-wide">
                                Employee ID
                              </p>
                              <p className="text-sm font-medium text-gray-900">
                                {profileData?.aboutPage?.emp_id || "N/A"}
                              </p>
                            </div>
                          </div>

                          {/* Department */}
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <svg
                                className="w-5 h-5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                                />
                              </svg>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase tracking-wide">
                                Department
                              </p>
                              <p className="text-sm font-medium text-gray-900">
                                {profileData?.topBar?.department || "N/A"}
                              </p>
                            </div>
                          </div>

                          {/* Reporting Manager */}
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <svg
                                className="w-5 h-5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                />
                              </svg>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase tracking-wide">
                                Reporting Manager
                              </p>
                              <p className="text-sm font-medium text-gray-900">
                                {profileData?.topBar?.reporting_manager ||
                                  "N/A"}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tabs/BUTTON Section */}
                <div className="flex space-x-6 border-b pb-2 mt-6">
                  <button
                    onClick={() => setActiveTab("about")}
                    className={`cursor-pointer transition-colors ${
                      activeTab === "about"
                        ? "font-bold border-b-4 border-green-600 text-green-600"
                        : "hover:text-green-600"
                    }`}
                  >
                    ABOUT
                  </button>
                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`cursor-pointer transition-colors ${
                      activeTab === "profile"
                        ? "font-bold border-b-4 border-green-600 text-green-600"
                        : "hover:text-green-600"
                    }`}
                  >
                    PROFILE
                  </button>
                  <button
                    onClick={() => setActiveTab("job")}
                    className={`cursor-pointer transition-colors ${
                      activeTab === "job"
                        ? "font-bold border-b-4 border-green-600 text-green-600"
                        : "hover:text-green-600"
                    }`}
                  >
                    JOB
                  </button>
                  <button
                    onClick={() => setActiveTab("documents")}
                    className={`cursor-pointer transition-colors ${
                      activeTab === "documents"
                        ? "font-bold border-b-4 border-green-600 text-green-600"
                        : "hover:text-green-600"
                    }`}
                  >
                    DOCUMENTS
                  </button>

                  {/* ADD THIS FINANCE TAB */}
                  <button
                    onClick={() => setActiveTab("finance")}
                    className={`cursor-pointer transition-colors ${
                      activeTab === "finance"
                        ? "font-bold border-b-4 border-green-600 text-green-600"
                        : "hover:text-green-600"
                    }`}
                  >
                    FINANCE
                  </button>

                  {/* ✅ ADD THIS TIME TAB */}
                  <button
                    onClick={() => setActiveTab("time")}
                    className={`cursor-pointer transition-colors ${
                      activeTab === "time"
                        ? "font-bold border-b-4 border-green-600 text-green-600"
                        : "hover:text-green-600"
                    }`}
                  >
                    TIME
                  </button>

                  {/* ✅ INSURANCE TAB */}
                  <button
                    onClick={() => setActiveTab("insurance")}
                    className={`cursor-pointer transition-colors ${
                      activeTab === "insurance"
                        ? "font-bold border-b-4 border-green-600 text-green-600"
                        : "hover:text-green-600"
                    }`}
                  >
                    INSURANCE
                  </button>

                  {/* ✅ ASSETS TAB */}
                  <button
                    onClick={() => setActiveTab("assets")}
                    className={`cursor-pointer transition-colors ${
                      activeTab === "assets"
                        ? "font-bold border-b-4 border-green-600 text-green-600"
                        : "hover:text-green-600"
                    }`}
                  >
                    ASSETS
                  </button>
                </div>

                {/* About Section */}
                {activeTab === "about" && profileData?.aboutPage && (
                  <div className="bg-white p-4 rounded shadow">
                    <h2 className="text-xl font-semibold mb-3">About</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <strong>Employee ID:</strong>{" "}
                        {profileData.aboutPage?.emp_id}
                      </div>
                      <div>
                        <strong>First Name:</strong>{" "}
                        {profileData.aboutPage?.first_name}
                      </div>
                      <div>
                        <strong>Middle Name:</strong>{" "}
                        {profileData.aboutPage?.middle_name || "N/A"}
                      </div>
                      <div>
                        <strong>Last Name:</strong>{" "}
                        {profileData.aboutPage?.last_name}
                      </div>
                      <div>
                        <strong>Gender:</strong> {profileData.aboutPage?.gender}
                      </div>
                      <div>
                        <strong>DOB:</strong>{" "}
                        {formatDateForDisplay(profileData.aboutPage?.dob)}
                      </div>
                      <div>
                        <strong>Country:</strong>{" "}
                        {profileData.aboutPage?.work_country}
                      </div>
                    </div>
                  </div>
                )}

                {/* Profile Tab Section */}
                {activeTab === "profile" && profileTabData && (
                  <div className="bg-white p-4 rounded shadow mt-6">
                    <div className="flex justify-between items-center">
                      <h2 className="text-xl font-semibold mb-3">
                        Profile Details
                      </h2>
                      {canEdit() && !isEditing ? (
                        <button
                          onClick={handleEditToggle}
                          className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                        >
                          Edit
                        </button>
                      ) : canEdit() && isEditing ? (
                        <div className="space-x-2">
                          <button
                            onClick={handleSave}
                            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                          >
                            Save
                          </button>
                          <button
                            onClick={handleEditToggle}
                            className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : null}
                    </div>

                    {/* Primary Details */}
                    <div className="mb-4">
                      <h3 className="font-bold mb-2">Primary Details</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InputField
                          label="First Name"
                          value={editData.primaryDetails?.first_name}
                          onChange={(value) =>
                            handleInputChange(
                              "primaryDetails",
                              "first_name",
                              value
                            )
                          }
                          fieldKey="first_name"
                          validationErrors={validationErrors}
                          isEditing={isEditing}
                          canEdit={canEdit()}
                        />
                        <InputField
                          label="Middle Name"
                          value={editData.primaryDetails?.middle_name}
                          onChange={(value) =>
                            handleInputChange(
                              "primaryDetails",
                              "middle_name",
                              value
                            )
                          }
                          fieldKey="middle_name"
                          validationErrors={validationErrors}
                          isEditing={isEditing}
                          canEdit={canEdit()}
                        />
                        <InputField
                          label="Last Name"
                          value={editData.primaryDetails?.last_name}
                          onChange={(value) =>
                            handleInputChange(
                              "primaryDetails",
                              "last_name",
                              value
                            )
                          }
                          fieldKey="last_name"
                          validationErrors={validationErrors}
                          isEditing={isEditing}
                          canEdit={canEdit()}
                        />
                        <InputField
                          label="Display Name"
                          value={editData.primaryDetails?.display_name}
                          onChange={(value) =>
                            handleInputChange(
                              "primaryDetails",
                              "display_name",
                              value
                            )
                          }
                          fieldKey="display_name"
                          validationErrors={validationErrors}
                          isEditing={isEditing}
                          canEdit={canEdit()}
                        />
                        <InputField
                          label="Gender"
                          value={editData.primaryDetails?.gender}
                          onChange={(value) =>
                            handleInputChange("primaryDetails", "gender", value)
                          }
                          fieldKey="gender"
                          validationErrors={validationErrors}
                          isEditing={isEditing}
                          canEdit={canEdit()}
                        />
                        <InputField
                          label="Date of Birth"
                          value={editData.primaryDetails?.dob}
                          onChange={(value) =>
                            handleInputChange("primaryDetails", "dob", value)
                          }
                          placeholder="DD/MM/YYYY (e.g., 12/12/2020)"
                          fieldKey="dob"
                          validationErrors={validationErrors}
                          isEditing={isEditing}
                          canEdit={canEdit()}
                        />
                        <InputField
                          label="Work Country"
                          value={editData.primaryDetails?.work_country}
                          onChange={(value) =>
                            handleInputChange(
                              "primaryDetails",
                              "work_country",
                              value
                            )
                          }
                          fieldKey="work_country"
                          validationErrors={validationErrors}
                          isEditing={isEditing}
                          canEdit={canEdit()}
                        />

                        {/* ✅ ADD MARITAL STATUS DROPDOWN */}
                        {/* <div className="mb-2">
                          <strong>Marital Status:</strong>{" "}
                          {isEditing && canEdit() ? (
                            <select
                              value={
                                editData.primaryDetails?.marital_status || ""
                              }
                              onChange={(e) =>
                                handleInputChange(
                                  "primaryDetails",
                                  "marital_status",
                                  e.target.value
                                )
                              }
                              className="border rounded px-2 py-1 ml-2"
                            >
                              <option value="">Select Status</option>
                              <option value="Single">Single</option>
                              <option value="Married">Married</option>
                              <option value="Divorced">Divorced</option>
                              <option value="Widowed">Widowed</option>
                            </select>
                          ) : (
                            <span className="ml-2">
                              {editData.primaryDetails?.marital_status || "-"}
                            </span>
                          )}
                        </div> */}

                        {/* ✅ ADD BLOOD GROUP DROPDOWN */}
                        {/* <div className="mb-2">
                          <strong>Blood Group:</strong>{" "}
                          {isEditing && canEdit() ? (
                            <select
                              value={editData.primaryDetails?.blood_group || ""}
                              onChange={(e) =>
                                handleInputChange(
                                  "primaryDetails",
                                  "blood_group",
                                  e.target.value
                                )
                              }
                              className="border rounded px-2 py-1 ml-2"
                            >
                              <option value="">Select Blood Group</option>
                              <option value="A+">A+</option>
                              <option value="A-">A-</option>
                              <option value="B+">B+</option>
                              <option value="B-">B-</option>
                              <option value="O+">O+</option>
                              <option value="O-">O-</option>
                              <option value="AB+">AB+</option>
                              <option value="AB-">AB-</option>
                            </select>
                          ) : (
                            <span className="ml-2">
                              {editData.primaryDetails?.blood_group || "-"}
                            </span>
                          )}
                        </div> */}

                        {/* ✅ MARITAL STATUS - Use custom dropdown with proper styling */}
                        <div className="mb-2">
                          <strong>Marital Status:</strong>{" "}
                          {isEditing && canEdit() ? (
                            <div>
                              <select
                                value={
                                  editData.primaryDetails?.marital_status || ""
                                }
                                onChange={(e) => {
                                  console.log(
                                    "🔵 Marital Status changed to:",
                                    e.target.value
                                  );
                                  handleInputChange(
                                    "primaryDetails",
                                    "marital_status",
                                    e.target.value
                                  );
                                }}
                                className="border rounded px-2 py-1 ml-2"
                              >
                                <option value="">Select Status</option>
                                <option value="Single">Single</option>
                                <option value="Married">Married</option>
                                <option value="Divorced">Divorced</option>
                                <option value="Widowed">Widowed</option>
                              </select>
                            </div>
                          ) : (
                            <span className="ml-2">
                              {editData.primaryDetails?.marital_status || "-"}
                            </span>
                          )}
                        </div>

                        {/* ✅ BLOOD GROUP - Use custom dropdown with proper styling */}
                        <div className="mb-2">
                          <strong>Blood Group:</strong>{" "}
                          {isEditing && canEdit() ? (
                            <div>
                              <select
                                value={
                                  editData.primaryDetails?.blood_group || ""
                                }
                                onChange={(e) => {
                                  console.log(
                                    "🔵 Blood Group changed to:",
                                    e.target.value
                                  );
                                  handleInputChange(
                                    "primaryDetails",
                                    "blood_group",
                                    e.target.value
                                  );
                                }}
                                className="border rounded px-2 py-1 ml-2"
                              >
                                <option value="">Select Blood Group</option>
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                              </select>
                            </div>
                          ) : (
                            <span className="ml-2">
                              {editData.primaryDetails?.blood_group || "-"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Contact Details */}
                    <div>
                      <h3 className="font-bold mb-2">Contact Details</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InputField
                          label="Work Email"
                          value={editData.contactDetails?.work_email}
                          onChange={(value) =>
                            handleInputChange(
                              "contactDetails",
                              "work_email",
                              value
                            )
                          }
                          fieldKey="work_email"
                          type="email"
                          validationErrors={validationErrors}
                          isEditing={isEditing}
                          canEdit={canEdit()}
                        />
                        <InputField
                          label="Mobile Number"
                          value={editData.contactDetails?.mobile_no}
                          onChange={(value) =>
                            handleInputChange(
                              "contactDetails",
                              "mobile_no",
                              value
                            )
                          }
                          fieldKey="mobile_no"
                          validationErrors={validationErrors}
                          isEditing={isEditing}
                          canEdit={canEdit()}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Job Details Section */}
                {activeTab === "job" && (
                  <div className="space-y-6">
                    {jobDetails && (
                      <div className="bg-white p-4 rounded shadow">
                        <div className="flex justify-between items-center">
                          <h2 className="text-xl font-semibold mb-3">
                            Job Details
                          </h2>
                          {canEdit() && !isEditing ? (
                            <button
                              onClick={handleEditToggle}
                              className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                            >
                              Edit
                            </button>
                          ) : canEdit() && isEditing ? (
                            <div className="space-x-2">
                              <button
                                onClick={handleSave}
                                className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                              >
                                Save
                              </button>
                              <button
                                onClick={handleEditToggle}
                                className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : null}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <InputField
                            label="Employee ID"
                            value={editJobData.Emp_id}
                            onChange={() => {}}
                            fieldKey="Emp_id"
                            disabled={true}
                            validationErrors={validationErrors}
                            isEditing={isEditing}
                            canEdit={canEdit()}
                          />
                          <InputField
                            label="Joining Date"
                            value={editJobData.Joining_date}
                            onChange={(value) =>
                              handleJobInputChange("Joining_date", value)
                            }
                            placeholder="DD/MM/YYYY (e.g., 12/12/2020)"
                            fieldKey="Joining_date"
                            validationErrors={validationErrors}
                            isEditing={isEditing}
                            canEdit={canEdit()}
                          />
                          <InputField
                            label="Job Title"
                            value={editJobData.Job_title}
                            onChange={(value) =>
                              handleJobInputChange("Job_title", value)
                            }
                            fieldKey="Job_title"
                            validationErrors={validationErrors}
                            isEditing={isEditing}
                            canEdit={canEdit()}
                          />
                          <InputField
                            label="Time Type"
                            value={editJobData.Time_type}
                            onChange={(value) =>
                              handleJobInputChange("Time_type", value)
                            }
                            fieldKey="Time_type"
                            validationErrors={validationErrors}
                            isEditing={isEditing}
                            canEdit={canEdit()}
                          />
                          <InputField
                            label="Department"
                            value={editJobData.Department}
                            onChange={(value) =>
                              handleJobInputChange("Department", value)
                            }
                            fieldKey="Department"
                            validationErrors={validationErrors}
                            isEditing={isEditing}
                            canEdit={canEdit()}
                          />
                          <InputField
                            label="Worker Type"
                            value={editJobData.Worker_type}
                            onChange={(value) =>
                              handleJobInputChange("Worker_type", value)
                            }
                            fieldKey="Worker_type"
                            validationErrors={validationErrors}
                            isEditing={isEditing}
                            canEdit={canEdit()}
                          />
                          <InputField
                            label="Reporting Manager"
                            value={editJobData.Reporting_Manager}
                            onChange={(value) =>
                              handleJobInputChange("Reporting_Manager", value)
                            }
                            fieldKey="Reporting_Manager"
                            validationErrors={validationErrors}
                            isEditing={isEditing}
                            canEdit={canEdit()}
                          />
                          <InputField
                            label="Probation Policy"
                            value={editJobData.Probation_policy}
                            onChange={(value) =>
                              handleJobInputChange("Probation_policy", value)
                            }
                            fieldKey="Probation_policy"
                            validationErrors={validationErrors}
                            isEditing={isEditing}
                            canEdit={canEdit()}
                          />
                          <InputField
                            label="Notice Period"
                            value={editJobData.Notice_period}
                            onChange={(value) =>
                              handleJobInputChange("Notice_period", value)
                            }
                            fieldKey="Notice_period"
                            validationErrors={validationErrors}
                            isEditing={isEditing}
                            canEdit={canEdit()}
                          />
                          {/* ✅ ADD LINKEDIN URL FIELD */}
                          <InputField
                            label="LinkedIn URL"
                            value={editJobData.linkedin_url}
                            onChange={(value) =>
                              handleJobInputChange("linkedin_url", value)
                            }
                            placeholder="https://linkedin.com/in/your-profile"
                            fieldKey="linkedin_url"
                            validationErrors={validationErrors}
                            isEditing={isEditing}
                            canEdit={canEdit()}
                          />
                        </div>
                      </div>
                    )}

                    {timeDetails && (
                      <div className="bg-white p-4 rounded shadow">
                        <h2 className="text-xl font-semibold mb-3">
                          Work Schedule
                        </h2>
                        <div className="grid grid-cols-2 gap-4">
                          {Object.entries(timeDetails).map(([key, value]) => (
                            <div key={key}>
                              <strong>{key.replace(/_/g, " ")}:</strong>{" "}
                              {isEditing && canEdit() && key !== "Emp_id" ? (
                                <input
                                  type="text"
                                  value={editTimeData[key] || ""}
                                  onChange={(e) =>
                                    handleTimeInputChange(key, e.target.value)
                                  }
                                  className="border rounded px-2 py-1 ml-2"
                                />
                              ) : (
                                value || "N/A"
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* NEW: Documents Tab */}
                {activeTab === "documents" && renderDocumentsTab()}

                {/* Finance Tab Section */}
                {activeTab === "finance" && bankDetails && (
                  <div className="bg-white p-4 rounded shadow mt-6">
                    <div className="flex justify-between items-center">
                      <h2 className="text-xl font-semibold mb-3">
                        Bank Details
                      </h2>
                      {canEdit() && !isEditing ? (
                        <button
                          onClick={handleEditToggle}
                          className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                        >
                          Edit
                        </button>
                      ) : canEdit() && isEditing ? (
                        <div className="space-x-2">
                          <button
                            onClick={handleSave}
                            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                          >
                            Save
                          </button>
                          <button
                            onClick={handleEditToggle}
                            className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InputField
                        label="Bank Name"
                        value={editBankData.Bank_name}
                        onChange={(value) =>
                          handleBankInputChange("Bank_name", value)
                        }
                        fieldKey="Bank_name"
                        validationErrors={validationErrors}
                        isEditing={isEditing}
                        canEdit={canEdit()}
                      />
                      <InputField
                        label="Account Number"
                        value={editBankData.Account_no}
                        onChange={(value) =>
                          handleBankInputChange("Account_no", value)
                        }
                        fieldKey="Account_no"
                        validationErrors={validationErrors}
                        isEditing={isEditing}
                        canEdit={canEdit()}
                      />
                      <InputField
                        label="Account Holder Name"
                        value={editBankData.Account_holder_name}
                        onChange={(value) =>
                          handleBankInputChange("Account_holder_name", value)
                        }
                        fieldKey="Account_holder_name"
                        validationErrors={validationErrors}
                        isEditing={isEditing}
                        canEdit={canEdit()}
                      />
                      <InputField
                        label="IFSC Code"
                        value={editBankData.Ifsc_code}
                        onChange={(value) =>
                          handleBankInputChange("Ifsc_code", value)
                        }
                        fieldKey="Ifsc_code"
                        validationErrors={validationErrors}
                        isEditing={isEditing}
                        canEdit={canEdit()}
                      />
                    </div>
                  </div>
                )}

                {/* ✅ TIME TAB - ADD THIS ENTIRE SECTION */}
                {activeTab === "time" && (
                  <div className="bg-white p-6 rounded-lg shadow">
                    <div className="mb-4">
                      <h2 className="text-xl font-semibold mb-2">
                        Time Management
                      </h2>
                      <p className="text-gray-600 text-sm">
                        {isMyProfile
                          ? "Manage your timesheets, leave requests, and attendance"
                          : `Viewing time management for ${
                              profileData?.aboutPage?.first_name || "employee"
                            }`}
                      </p>
                    </div>

                    {/* Sub-tabs for Time section */}
                    {/* <div className="flex space-x-4 border-b mb-6">
                      <button className="px-4 py-2 border-b-2 border-blue-600 text-blue-600 font-medium">
                        Timesheet
                      </button>
                      <button className="px-4 py-2 text-gray-500 hover:text-gray-700">
                        Leave Request
                      </button>
                      <button className="px-4 py-2 text-gray-500 hover:text-gray-700">
                        Attendance
                      </button>
                    </div> */}

                    <div className="flex space-x-4 border-b mb-6">
                      <button
                        onClick={() => setActiveTimeTab("timesheet")}
                        className={`px-4 py-2 ${
                          activeTimeTab === "timesheet"
                            ? "border-b-2 border-blue-600 text-blue-600 font-medium"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        Timesheet
                      </button>
                      <button
                        onClick={() => setActiveTimeTab("leave")}
                        className={`px-4 py-2 ${
                          activeTimeTab === "leave"
                            ? "border-b-2 border-blue-600 text-blue-600 font-medium"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        Leave Request
                      </button>
                      <button
                        onClick={() => setActiveTimeTab("attendance")}
                        className={`px-4 py-2 ${
                          activeTimeTab === "attendance"
                            ? "border-b-2 border-blue-600 text-blue-600 font-medium"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        Attendance
                      </button>
                    </div>

                    {/* Timesheet Content */}
                    {activeTimeTab === "timesheet" && (
                      <div className="space-y-6">
                        {timesheetLoading ? (
                          <div className="flex justify-center items-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                          </div>
                        ) : (
                          <>
                            {/* Timesheet Weekly View Component */}
                            <div className="bg-gray-50 rounded-lg p-4">
                              <h3 className="text-lg font-semibold mb-4">
                                {isMyProfile
                                  ? "Submit Your Timesheet"
                                  : "Employee Timesheet"}
                              </h3>

                              {/* ✅ IMPORTANT: Pass selectedUserId to TimesheetWeeklyView */}
                              <TimesheetWeeklyView
                                onSubmitSuccess={() => {
                                  console.log(
                                    "Timesheet submitted successfully"
                                  );
                                  if (selectedUserId) {
                                    loadUserTimesheetData(selectedUserId);
                                  }
                                }}
                                // ✅ NEW: Override user context with selected employee
                                overrideUser={{
                                  emp_id: isMyProfile
                                    ? user?.emp_id
                                    : selectedUserId,
                                  NAME: isMyProfile
                                    ? user?.NAME
                                    : profileData?.aboutPage?.first_name,
                                  role: isMyProfile ? user?.role : "employee",
                                }}
                              />
                            </div>

                            {/* Recent Timesheets Summary */}
                            {/* {timesheetData &&
                            timesheetData.timesheets &&
                            timesheetData.timesheets.length > 0 && (
                              <div className="bg-white border rounded-lg p-4">
                                <h3 className="text-lg font-semibold mb-4">
                                  Recent Timesheets
                                </h3>
                                <div className="overflow-x-auto">
                                  <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                      <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                          Week Period
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                          Project
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                          Total Hours
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                          Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                          Submitted
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                      {timesheetData.timesheets.map(
                                        (timesheet) => (
                                          <tr
                                            key={timesheet.id}
                                            className="hover:bg-gray-50"
                                          >
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                              {new Date(
                                                timesheet.week_start_date
                                              ).toLocaleDateString()}{" "}
                                              -{" "}
                                              {new Date(
                                                timesheet.week_end_date
                                              ).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                              {timesheet.project_name || "N/A"}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                              {timesheet.total_hrs || 0} hrs
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                              <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                  timesheet.status ===
                                                  "approved"
                                                    ? "bg-green-100 text-green-800"
                                                    : timesheet.status ===
                                                      "rejected"
                                                    ? "bg-red-100 text-red-800"
                                                    : timesheet.status ===
                                                      "pending"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : "bg-gray-100 text-gray-800"
                                                }`}
                                              >
                                                {timesheet.status
                                                  ?.charAt(0)
                                                  .toUpperCase() +
                                                  timesheet.status?.slice(1)}
                                              </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                              {timesheet.submitted_date
                                                ? new Date(
                                                    timesheet.submitted_date
                                                  ).toLocaleDateString()
                                                : "Draft"}
                                            </td>
                                          </tr>
                                        )
                                      )}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )} */}

                            {timesheetData &&
                              timesheetData.timesheets &&
                              timesheetData.timesheets.length > 0 && (
                                <div className="bg-white border rounded-lg p-4">
                                  <h3 className="text-lg font-semibold mb-4">
                                    Recent Timesheets
                                  </h3>
                                  <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                      <thead className="bg-gray-50">
                                        <tr>
                                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                            Week Period
                                          </th>
                                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                            Project
                                          </th>
                                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                            Total Hours
                                          </th>
                                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                            Status
                                          </th>
                                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                            Submitted
                                          </th>
                                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                            Submitted By
                                          </th>
                                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                            Approved By
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody className="bg-white divide-y divide-gray-200">
                                        {timesheetData.timesheets.map(
                                          (timesheet) => (
                                            <tr
                                              key={timesheet.id}
                                              className="hover:bg-gray-50"
                                            >
                                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {new Date(
                                                  timesheet.week_start_date
                                                ).toLocaleDateString()}{" "}
                                                -{" "}
                                                {new Date(
                                                  timesheet.week_end_date
                                                ).toLocaleDateString()}
                                              </td>
                                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {timesheet.project_name ||
                                                  "N/A"}
                                              </td>
                                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {timesheet.total_hrs || 0} hrs
                                              </td>
                                              <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    timesheet.status ===
                                                    "approved"
                                                      ? "bg-green-100 text-green-800"
                                                      : timesheet.status ===
                                                        "rejected"
                                                      ? "bg-red-100 text-red-800"
                                                      : timesheet.status ===
                                                        "pending"
                                                      ? "bg-yellow-100 text-yellow-800"
                                                      : "bg-gray-100 text-gray-800"
                                                  }`}
                                                >
                                                  {timesheet.status
                                                    ?.charAt(0)
                                                    .toUpperCase() +
                                                    timesheet.status?.slice(1)}
                                                </span>
                                              </td>
                                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {timesheet.submitted_date
                                                  ? new Date(
                                                      timesheet.submitted_date
                                                    ).toLocaleDateString()
                                                  : "Draft"}
                                              </td>
                                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                <div className="flex flex-col">
                                                  <span className="font-medium">
                                                    {timesheet.submitted_by_name ||
                                                      "-"}
                                                  </span>
                                                  {timesheet.submitted_by && (
                                                    <span className="text-xs text-gray-500">
                                                      ({timesheet.submitted_by})
                                                    </span>
                                                  )}
                                                </div>
                                              </td>
                                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                <div className="flex flex-col">
                                                  <span className="font-medium">
                                                    {timesheet.approved_by_name ||
                                                      "-"}
                                                  </span>
                                                  {timesheet.approved_by && (
                                                    <span className="text-xs text-gray-500">
                                                      ({timesheet.approved_by})
                                                    </span>
                                                  )}
                                                </div>
                                              </td>
                                            </tr>
                                          )
                                        )}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              )}
                          </>
                        )}
                      </div>
                    )}

                    {/* ✅ NEW: Leave Request Content */}
                    {/* ✅ NEW: Leave Request Content */}
                    {activeTimeTab === "leave" && (
                      <div className="space-y-6">
                        {/* Debug info - Remove after testing */}
                        <div className="bg-blue-50 border border-blue-200 rounded p-2 text-xs">
                          <strong>Debug:</strong> Loading leave data for empId:{" "}
                          {isMyProfile ? user?.emp_id : selectedEmpId}
                        </div>

                        {/* Leave Action Button */}
                        {(isMyProfile || isAdmin() || isHR()) && (
                          <div className="flex justify-end mb-4">
                            <button
                              onClick={() => setShowLeaveModal(true)}
                              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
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
                                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                />
                              </svg>
                              Request Leave
                              {!isMyProfile &&
                                ` (on behalf of ${profileData?.aboutPage?.first_name})`}
                            </button>
                          </div>
                        )}

                        {/* Leave Balances */}
                        <div className="bg-gray-50 rounded-lg p-4">
                          <LeaveBalances
                            ref={leaveBalancesRef}
                            overrideEmpId={
                              isMyProfile ? user?.emp_id : selectedEmpId
                            }
                          />
                        </div>

                        {/* Leave History */}
                        <div className="bg-white border rounded-lg p-4">
                          <LeaveHistory
                            ref={leaveHistoryRef}
                            overrideEmpId={
                              isMyProfile ? user?.emp_id : selectedEmpId
                            }
                            onLeaveUpdated={() => {
                              console.log(
                                "🔄 Leave updated - refreshing balances"
                              );
                              if (leaveBalancesRef?.current) {
                                leaveBalancesRef.current.refreshBalances();
                              }
                            }}
                            onBalancesUpdated={(snapshot) => {
                              console.log(
                                "🔄 Balances snapshot received:",
                                snapshot
                              );
                              if (leaveBalancesRef?.current) {
                                leaveBalancesRef.current.applyBalancesSnapshot(
                                  snapshot
                                );
                              }
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Request Leave Modal */}
                    {/* {showLeaveModal && (
                      <RequestLeaveModal
                        onClose={() => setShowLeaveModal(false)}
                        onSubmit={async (leaveData) => {
                          try {
                            // Determine the correct empId
                            const empIdToUse = isMyProfile
                              ? user?.emp_id
                              : selectedEmpId;

                            // Create leave request with correct requestedById
                            const payload = {
                              ...leaveData,
                              requestedById: empIdToUse,
                            };

                            const response = await fetchWithAuth(
                              `${API_BASE_URL}/api/leave`,
                              {
                                method: "POST",
                                body: JSON.stringify(payload),
                              }
                            );

                            const result = await response.json();

                            if (response.ok) {
                              alert(
                                isMyProfile
                                  ? "Leave request submitted successfully!"
                                  : `Leave request submitted on behalf of ${profileData?.aboutPage?.first_name}!`
                              );
                              setShowLeaveModal(false);

                              // Refresh leave data
                              if (leaveBalancesRef?.current) {
                                leaveBalancesRef.current.refreshBalances();
                              }
                              if (leaveHistoryRef?.current) {
                                leaveHistoryRef.current.fetchHistory();
                              }
                            } else {
                              alert(
                                result.message ||
                                  "Failed to submit leave request"
                              );
                            }
                          } catch (error) {
                            console.error(
                              "Error submitting leave request:",
                              error
                            );
                            alert(
                              "Failed to submit leave request. Please try again."
                            );
                          }
                        }}
                        onRefreshBalances={() => {
                          if (leaveBalancesRef?.current) {
                            leaveBalancesRef.current.refreshBalances();
                          }
                        }}
                        // ✅ Override user context with selected employee
                        overrideUser={{
                          emp_id: isMyProfile ? user?.emp_id : selectedEmpId,
                          NAME: isMyProfile
                            ? user?.NAME
                            : profileData?.aboutPage?.first_name,
                          role: isMyProfile ? user?.role : "employee",
                        }}
                      />
                    )} */}

                    {/* Request Leave Modal */}
                    {showLeaveModal && (
                      <RequestLeaveModal
                        onClose={() => setShowLeaveModal(false)}
                        onSubmit={async (leaveData) => {
                          try {
                            const empIdToUse = isMyProfile
                              ? user?.emp_id
                              : selectedEmpId;
                            console.log(
                              "📤 Submitting leave request for:",
                              empIdToUse
                            );

                            const payload = {
                              ...leaveData,
                              requestedById: empIdToUse,
                            };

                            const response = await fetchWithAuth(
                              `${API_BASE_URL}/api/leave`,
                              {
                                method: "POST",
                                body: JSON.stringify(payload),
                              }
                            );

                            const result = await response.json();

                            if (response.ok) {
                              alert(
                                isMyProfile
                                  ? "Leave request submitted successfully!"
                                  : `Leave request submitted on behalf of ${profileData?.aboutPage?.first_name}!`
                              );
                              setShowLeaveModal(false);

                              // ✅ FIX: Proper ref access
                              console.log(
                                "🔄 Refreshing leave data after submission"
                              );
                              if (leaveBalancesRef?.current) {
                                leaveBalancesRef.current.refreshBalances();
                              }
                              if (leaveHistoryRef?.current) {
                                leaveHistoryRef.current.fetchHistory();
                              }
                            } else {
                              alert(
                                result.message ||
                                  "Failed to submit leave request"
                              );
                            }
                          } catch (error) {
                            console.error(
                              "Error submitting leave request:",
                              error
                            );
                            alert(
                              "Failed to submit leave request. Please try again."
                            );
                          }
                        }}
                        onRefreshBalances={() => {
                          if (leaveBalancesRef?.current) {
                            leaveBalancesRef.current.refreshBalances();
                          }
                        }}
                        overrideUser={{
                          emp_id: isMyProfile ? user?.emp_id : selectedEmpId,
                          NAME: isMyProfile
                            ? user?.NAME
                            : profileData?.aboutPage?.first_name,
                          role: isMyProfile ? user?.role : "employee",
                        }}
                      />
                    )}

                    {/* Attendance Content */}
                    {/* {activeTimeTab === "attendance" && (
                      <div className="text-center text-gray-500 py-12">
                        Attendance - Coming Soon
                      </div>
                    )} */}

                    {/* Attendance Content */}
                    {activeTimeTab === "attendance" && (
                      <div className="space-y-6">
                        {/* Date Picker */}
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-semibold">
                            {isMyProfile
                              ? "My Attendance"
                              : `Attendance for ${profileData?.aboutPage?.first_name}`}
                          </h3>
                          <div className="flex items-center gap-2">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <rect
                                x="3"
                                y="4"
                                width="18"
                                height="18"
                                rx="2"
                                ry="2"
                              ></rect>
                              <line x1="16" y1="2" x2="16" y2="6"></line>
                              <line x1="8" y1="2" x2="8" y2="6"></line>
                              <line x1="3" y1="10" x2="21" y2="10"></line>
                            </svg>
                            <input
                              type="month"
                              value={selectedAttendanceDate
                                .toISOString()
                                .slice(0, 7)}
                              onChange={handleAttendanceDateChange}
                              className="border border-gray-300 rounded px-3 py-2 text-sm"
                            />
                          </div>
                        </div>

                        {attendanceLoading ? (
                          <div className="flex justify-center items-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            <span className="ml-3 text-gray-600">
                              Loading attendance...
                            </span>
                          </div>
                        ) : attendanceData ? (
                          <>
                            {/* Attendance Stats Summary */}
                            {attendanceData.summary && (
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                                      <svg
                                        className="w-6 h-6 text-white"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M5 13l4 4L19 7"
                                        />
                                      </svg>
                                    </div>
                                    <div>
                                      <p className="text-2xl font-bold text-gray-900">
                                        {attendanceData.summary.daysWorked}
                                      </p>
                                      <p className="text-sm text-gray-600">
                                        Days Worked
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                                      <svg
                                        className="w-6 h-6 text-white"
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
                                    </div>
                                    <div>
                                      <p className="text-2xl font-bold text-gray-900">
                                        {
                                          attendanceData.summary
                                            .approvedLeaveDays
                                        }
                                      </p>
                                      <p className="text-sm text-gray-600">
                                        On Leave
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                                      <svg
                                        className="w-6 h-6 text-white"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707"
                                        />
                                      </svg>
                                    </div>
                                    <div>
                                      <p className="text-2xl font-bold text-gray-900">
                                        {
                                          attendanceData.summary
                                            .holidaysOnWeekdays
                                        }
                                      </p>
                                      <p className="text-sm text-gray-600">
                                        Holidays
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                                      <svg
                                        className="w-6 h-6 text-white"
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
                                    </div>
                                    <div>
                                      <p className="text-2xl font-bold text-gray-900">
                                        {
                                          attendanceData.summary
                                            .totalWorkingDays
                                        }
                                      </p>
                                      <p className="text-sm text-gray-600">
                                        Total Working Days
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Daily Breakdown */}
                            {attendanceData.dailyBreakdown &&
                              attendanceData.dailyBreakdown.length > 0 && (
                                <div className="bg-white border rounded-lg overflow-hidden">
                                  <div className="bg-gray-50 px-6 py-3 border-b flex justify-between items-center">
                                    <span className="font-semibold text-gray-700 text-sm uppercase">
                                      Date
                                    </span>
                                    <span className="font-semibold text-gray-700 text-sm uppercase">
                                      Status
                                    </span>
                                  </div>
                                  <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                                    {attendanceData.dailyBreakdown.map(
                                      (day) => (
                                        <div
                                          key={day.date}
                                          className="px-6 py-3 flex justify-between items-center hover:bg-gray-50"
                                        >
                                          <span className="text-gray-900 font-medium">
                                            {new Date(
                                              day.date
                                            ).toLocaleDateString("en-US", {
                                              day: "2-digit",
                                              weekday: "short",
                                              month: "short",
                                              timeZone: "UTC",
                                            })}
                                          </span>
                                          <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                                              day.status === "Present"
                                                ? "bg-green-100 text-green-800"
                                                : day.status === "Leave"
                                                ? "bg-red-100 text-red-800"
                                                : day.status === "Holiday"
                                                ? "bg-blue-100 text-blue-800"
                                                : day.status === "Weekend"
                                                ? "bg-gray-100 text-gray-800"
                                                : day.status === "Upcoming"
                                                ? "bg-purple-100 text-purple-800"
                                                : "bg-yellow-100 text-yellow-800"
                                            }`}
                                          >
                                            {day.status}
                                          </span>
                                        </div>
                                      )
                                    )}
                                  </div>
                                </div>
                              )}
                          </>
                        ) : (
                          <div className="text-center text-gray-500 py-12 bg-gray-50 rounded-lg border border-gray-200">
                            <svg
                              className="w-16 h-16 mx-auto mb-4 text-gray-400"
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
                            <p className="text-lg font-medium">
                              No attendance data available
                            </p>
                            <p className="text-sm mt-2">
                              Select a different month or check back later
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ✅ INSURANCE TAB */}
                {activeTab === "insurance" && (
                  <div className="bg-white p-6 rounded-lg shadow">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-xl font-semibold">
                        Health Insurance
                      </h2>
                      {canEdit() && (
                        <button
                          onClick={() => {
                            setEditInsuranceId(null);
                            setEditInsuranceData({});
                            setShowInsuranceModal(true);
                          }}
                          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                        >
                          + Add Insurance
                        </button>
                      )}
                    </div>

                    {insuranceData && insuranceData.length > 0 ? (
                      <div className="space-y-4">
                        {insuranceData.map((insurance) => (
                          <div
                            key={insurance.id}
                            className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div>
                                  <span className="text-sm text-gray-500">
                                    Insurance Provider
                                  </span>
                                  <p className="font-medium">
                                    {insurance.insurance_provider || "-"}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-sm text-gray-500">
                                    Policy Number
                                  </span>
                                  <p className="font-medium">
                                    {insurance.policy_number || "-"}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-sm text-gray-500">
                                    Policy Name
                                  </span>
                                  <p className="font-medium">
                                    {insurance.policy_name || "-"}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-sm text-gray-500">
                                    Policy Type
                                  </span>
                                  <p className="font-medium">
                                    {insurance.policy_type || "-"}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-sm text-gray-500">
                                    Start Date
                                  </span>
                                  <p className="font-medium">
                                    {insurance.policy_start_date
                                      ? new Date(
                                          insurance.policy_start_date
                                        ).toLocaleDateString()
                                      : "-"}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-sm text-gray-500">
                                    End Date
                                  </span>
                                  <p className="font-medium">
                                    {insurance.policy_end_date
                                      ? new Date(
                                          insurance.policy_end_date
                                        ).toLocaleDateString()
                                      : "-"}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-sm text-gray-500">
                                    Coverage Amount
                                  </span>
                                  <p className="font-medium">
                                    ₹{insurance.coverage_amount || "-"}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-sm text-gray-500">
                                    Status
                                  </span>
                                  <span
                                    className={`inline-block px-2 py-1 text-xs rounded ${
                                      insurance.insurance_status === "Active"
                                        ? "bg-green-100 text-green-800"
                                        : insurance.insurance_status ===
                                          "Expired"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-yellow-100 text-yellow-800"
                                    }`}
                                  >
                                    {insurance.insurance_status}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-sm text-gray-500">
                                    Issued By
                                  </span>
                                  <p className="font-medium">
                                    {insurance.issued_by || "-"}
                                  </p>
                                </div>
                              </div>

                              {canEdit() && (
                                <div className="flex gap-2 ml-4">
                                  {insurance.policy_document_url && (
                                    <a
                                      href={`${API_BASE_URL}/${insurance.policy_document_url}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:text-blue-700"
                                      title="View Document"
                                    >
                                      📄
                                    </a>
                                  )}
                                  <button
                                    onClick={() => {
                                      setEditInsuranceId(insurance.id);
                                      setEditInsuranceData(insurance);
                                      setShowInsuranceModal(true);
                                    }}
                                    className="text-blue-600 hover:text-blue-700"
                                    title="Edit"
                                  >
                                    ✏️
                                  </button>
                                  <button
                                    onClick={async () => {
                                      if (
                                        !confirm(
                                          "Are you sure you want to delete this insurance record?"
                                        )
                                      )
                                        return;

                                      try {
                                        const deleteUrl = isMyProfile
                                          ? `${API_BASE_URL}/api/insurance/me/insurance/${insurance.id}`
                                          : `${API_BASE_URL}/api/insurance/employee/${selectedEmpId}/insurance/${insurance.id}`;

                                        const response = await fetchWithAuth(
                                          deleteUrl,
                                          {
                                            method: "DELETE",
                                          }
                                        );

                                        const result = await response.json();

                                        if (response.ok) {
                                          alert(
                                            "Insurance record deleted successfully!"
                                          );
                                          // Reload insurance data
                                          if (isMyProfile) {
                                            const res = await fetchWithAuth(
                                              `${API_BASE_URL}/api/insurance/me/insurance`
                                            );
                                            setInsuranceData(await res.json());
                                          } else {
                                            await loadEmployeeInsurance(
                                              selectedEmpId
                                            );
                                          }
                                        } else {
                                          alert(
                                            result.error || "Failed to delete"
                                          );
                                        }
                                      } catch (error) {
                                        console.error("Delete error:", error);
                                        alert(
                                          "Failed to delete. Please try again."
                                        );
                                      }
                                    }}
                                    className="text-red-600 hover:text-red-700"
                                    title="Delete"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center text-gray-500 py-12 bg-gray-50 rounded-lg">
                        <p className="text-lg font-medium">
                          No insurance records found
                        </p>
                        <p className="text-sm mt-2">
                          Click "Add Insurance" to create a new record
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* ✅ ASSETS TAB */}
                {activeTab === "assets" && (
                  <div className="-m-4">
                    <Assits
                      embedded
                      employeeId={isMyProfile ? user?.id : null}
                      empCode={isMyProfile ? user?.emp_id : selectedEmpId}
                      email={
                        isMyProfile
                          ? user?.email
                          : profileData?.topBar?.work_email
                      }
                    />
                  </div>
                )}
              </>
            )}

          {/* No Profile Selected - Only for admin/HR viewing others */}
          {!isMyProfile &&
            !profileData &&
            (isAdmin() || isHR()) &&
            !loading &&
            !showProfileCards && (
              <div className="bg-white p-6 rounded-lg text-center">
                <h2 className="text-xl font-semibold mb-3">
                  No Employee Selected
                </h2>
                <p className="text-gray-600">
                  Please select an employee from the dropdown above to view
                  their profile.
                </p>
              </div>
            )}
        </div>

        {/* ID Card Modal */}
        <IdCardModal
          isOpen={showIdCard}
          onClose={() => setShowIdCard(false)}
          profileData={profileData}
          profilePic={profilePic}
          profileTabData={profileTabData} // Add this line
        />

        {/* Resignation Modal */}
        {showResignationModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-xl font-semibold text-gray-900">
                  Resign from job
                </h2>
                <button
                  onClick={() => setShowResignationModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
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
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6">
                {/* Warning Banner */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 flex items-start gap-3">
                  <svg
                    className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                  <p className="text-sm text-yellow-800">
                    This will trigger your job resignation process. It is always
                    advisable to talk to your management first before coming
                    here!
                  </p>
                </div>

                {resignationError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                    <p className="text-red-800">{resignationError}</p>
                  </div>
                )}

                {/* Discussion Question */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-900 mb-3">
                    Did you have discussion with manager on your decision to
                    exit?
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="hadDiscussion"
                        value="Yes"
                        checked={resignationFormData.hadDiscussion === "Yes"}
                        onChange={(e) =>
                          setResignationFormData({
                            ...resignationFormData,
                            hadDiscussion: e.target.value,
                          })
                        }
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-gray-700">Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="hadDiscussion"
                        value="No"
                        checked={resignationFormData.hadDiscussion === "No"}
                        onChange={(e) =>
                          setResignationFormData({
                            ...resignationFormData,
                            hadDiscussion: e.target.value,
                          })
                        }
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-gray-700">No</span>
                    </label>
                  </div>
                </div>

                {/* Discussion Summary */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Please write the summary of your discussion
                  </label>
                  <textarea
                    value={resignationFormData.discussionSummary}
                    onChange={(e) =>
                      setResignationFormData({
                        ...resignationFormData,
                        discussionSummary: e.target.value,
                      })
                    }
                    placeholder="Type here"
                    rows="4"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>

                {/* Reason Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Please select a reason for your resignation
                  </label>
                  <select
                    value={resignationFormData.reason}
                    onChange={(e) =>
                      setResignationFormData({
                        ...resignationFormData,
                        reason: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Select reason</option>
                    {resignationReasons.map((reason) => (
                      <option key={reason.id} value={reason.reason_text}>
                        {reason.reason_text}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Other Reason (conditional) */}
                {resignationFormData.reason === "Other" && (
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Please specify your reason
                    </label>
                    <textarea
                      value={resignationFormData.otherReason}
                      onChange={(e) =>
                        setResignationFormData({
                          ...resignationFormData,
                          otherReason: e.target.value,
                        })
                      }
                      placeholder="Type here"
                      rows="3"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>
                )}

                {/* Notice Period Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3">
                  <div className="w-5 h-5 flex-shrink-0 mt-0.5">
                    <div className="w-5 h-5 rounded-full border-2 border-blue-600 flex items-center justify-center">
                      <span className="text-blue-600 text-xs font-bold">i</span>
                    </div>
                  </div>
                  <p className="text-sm text-blue-900">
                    Note: As per the company policy, you are required to serve
                    notice period of 2 months, that is till{" "}
                    <strong>
                      {new Date(
                        Date.now() + 60 * 24 * 60 * 60 * 1000
                      ).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </strong>
                    .
                  </p>
                </div>

                {/* Additional Comment */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Additional comment
                  </label>
                  <textarea
                    value={resignationFormData.additionalComment}
                    onChange={(e) =>
                      setResignationFormData({
                        ...resignationFormData,
                        additionalComment: e.target.value,
                      })
                    }
                    placeholder="Type here"
                    rows="4"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowResignationModal(false)}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    disabled={resignationLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleResignationSubmit}
                    disabled={resignationLoading}
                    className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {resignationLoading
                      ? "Submitting..."
                      : "Submit resignation"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ✅ Insurance Modal */}
        {showInsuranceModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">
                  {editInsuranceId ? "Edit" : "Add"} Insurance Record
                </h2>
                <button
                  onClick={() => {
                    setShowInsuranceModal(false);
                    setEditInsuranceId(null);
                    setEditInsuranceData({});
                  }}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();

                  const formData = new FormData(e.target);

                  try {
                    const uploadUrl = editInsuranceId
                      ? isMyProfile
                        ? `${API_BASE_URL}/api/insurance/me/insurance/${editInsuranceId}`
                        : `${API_BASE_URL}/api/insurance/employee/${selectedEmpId}/insurance/${editInsuranceId}`
                      : isMyProfile
                      ? `${API_BASE_URL}/api/insurance/me/insurance`
                      : `${API_BASE_URL}/api/insurance/employee/${selectedEmpId}/insurance`;

                    const response = await fetch(uploadUrl, {
                      method: editInsuranceId ? "PUT" : "POST",
                      credentials: "include",
                      body: formData,
                    });

                    const result = await response.json();

                    if (response.ok) {
                      alert(
                        result.message ||
                          `Insurance ${
                            editInsuranceId ? "updated" : "added"
                          } successfully!`
                      );
                      setShowInsuranceModal(false);
                      setEditInsuranceId(null);
                      setEditInsuranceData({});

                      // Reload insurance data
                      if (isMyProfile) {
                        const res = await fetchWithAuth(
                          `${API_BASE_URL}/api/insurance/me/insurance`
                        );
                        setInsuranceData(await res.json());
                      } else {
                        await loadEmployeeInsurance(selectedEmpId);
                      }
                    } else {
                      alert(result.error || "Failed to save insurance");
                    }
                  } catch (error) {
                    console.error("Save error:", error);
                    alert("Failed to save insurance. Please try again.");
                  }
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Insurance Provider *
                    </label>
                    <input
                      type="text"
                      name="insurance_provider"
                      defaultValue={editInsuranceData.insurance_provider || ""}
                      required
                      className="w-full border border-gray-300 rounded px-3 py-2"
                      placeholder="e.g., Star Health"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Policy Number *
                    </label>
                    <input
                      type="text"
                      name="policy_number"
                      defaultValue={editInsuranceData.policy_number || ""}
                      required
                      className="w-full border border-gray-300 rounded px-3 py-2"
                      placeholder="Policy number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Policy Name *
                    </label>
                    <input
                      type="text"
                      name="policy_name"
                      defaultValue={editInsuranceData.policy_name || ""}
                      required
                      className="w-full border border-gray-300 rounded px-3 py-2"
                      placeholder="Policy name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Policy Type *
                    </label>
                    <input
                      type="text"
                      name="policy_type"
                      defaultValue={editInsuranceData.policy_type || ""}
                      required
                      className="w-full border border-gray-300 rounded px-3 py-2"
                      placeholder="e.g., Individual, Family"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Policy Start Date
                    </label>
                    <input
                      type="date"
                      name="policy_start_date"
                      defaultValue={
                        editInsuranceData.policy_start_date
                          ? new Date(editInsuranceData.policy_start_date)
                              .toISOString()
                              .split("T")[0]
                          : ""
                      }
                      className="w-full border border-gray-300 rounded px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Policy End Date
                    </label>
                    <input
                      type="date"
                      name="policy_end_date"
                      defaultValue={
                        editInsuranceData.policy_end_date
                          ? new Date(editInsuranceData.policy_end_date)
                              .toISOString()
                              .split("T")[0]
                          : ""
                      }
                      className="w-full border border-gray-300 rounded px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Coverage Amount
                    </label>
                    <input
                      type="number"
                      name="coverage_amount"
                      defaultValue={editInsuranceData.coverage_amount || ""}
                      step="0.01"
                      className="w-full border border-gray-300 rounded px-3 py-2"
                      placeholder="e.g., 500000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Issued By
                    </label>
                    <input
                      type="text"
                      name="issued_by"
                      defaultValue={editInsuranceData.issued_by || ""}
                      className="w-full border border-gray-300 rounded px-3 py-2"
                      placeholder="HR name or department"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Policy Document{" "}
                      {editInsuranceId && "(Upload new to replace)"}
                    </label>
                    <input
                      type="file"
                      name="policy_document"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      className="w-full border border-gray-300 rounded px-3 py-2"
                    />
                    {editInsuranceData.policy_document_url && (
                      <p className="text-xs text-gray-500 mt-1">
                        Current:{" "}
                        {editInsuranceData.policy_document_url.split("/").pop()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowInsuranceModal(false);
                      setEditInsuranceId(null);
                      setEditInsuranceData({});
                    }}
                    className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    {editInsuranceId ? "Update" : "Save"} Insurance
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Document Upload Modal */}
        <DocumentUploadModal
          isOpen={showDocumentModal}
          onClose={handleCloseDocumentModal}
          documentType={modalDocumentType}
          category={modalCategory}
          onSave={handleDocumentSave}
          isMyProfile={isMyProfile}
          selectedEmpId={selectedEmpId}
          editMode={editMode}
          editDocumentId={editDocumentId}
          initialData={editDocumentData}
        />
        {/* HR Initiate Exit Modal */}
        <HRInitiateExitModal
          isOpen={showHRExitModal}
          onClose={() => setShowHRExitModal(false)}
          employeeData={{
            emp_id: selectedEmpId || profileData?.aboutPage?.emp_id,
            first_name: profileData?.aboutPage?.first_name,
            last_name: profileData?.aboutPage?.last_name,
            job_title: profileData?.topBar?.job_title,
            Worker_type: jobDetails?.Worker_type,
            department: profileData?.topBar?.department,
            Joining_date: jobDetails?.Joining_date,
          }}
          onSuccess={handleHRExitSuccess}
        />
      </main>

      {/* Document Verification Modal */}
      <DocumentVerificationModal
        isOpen={showVerificationModal}
        onClose={() => {
          setShowVerificationModal(false);
          setVerificationDocument(null);
          setVerificationCategory("");
        }}
        document={verificationDocument}
        category={verificationCategory}
        empId={selectedEmpId}
        onVerify={handleVerificationComplete}
      />
    </div>
  );
}
