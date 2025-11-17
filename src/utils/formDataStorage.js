// Utility functions for managing multi-step form data
const STORAGE_KEY = "employee_form_data";

export const formDataStorage = {
  // Save data for a specific form step
  saveStepData: (step, data) => {
    try {
      const existingData = formDataStorage.getAllData();
      const updatedData = {
        ...existingData,
        [step]: data,
        lastUpdated: new Date().toISOString(),
      };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
      console.log(`✅ Saved ${step} data:`, data);
    } catch (error) {
      console.error(`Error saving ${step} data:`, error);
    }
  },

  // Get data for a specific form step
  getStepData: (step) => {
    try {
      const allData = formDataStorage.getAllData();
      return allData[step] || null;
    } catch (error) {
      console.error(`Error getting ${step} data:`, error);
      return null;
    }
  },

  // Get all stored form data
  getAllData: () => {
    try {
      const data = sessionStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error("Error getting all form data:", error);
      return {};
    }
  },

  // Clear all form data (call after successful submission)
  clearAllData: () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
      console.log("✅ Cleared all form data");
    } catch (error) {
      console.error("Error clearing form data:", error);
    }
  },

  // Check if there's any saved data
  hasData: () => {
    const data = formDataStorage.getAllData();
    return Object.keys(data).length > 0;
  },

  // Get the employee ID from saved data
  getEmployeeId: () => {
    const basicData = formDataStorage.getStepData("basic_details");
    return basicData?.emp_id || null;
  },

  // Save employee ID separately for easy access
  saveEmployeeId: (empId) => {
    try {
      sessionStorage.setItem(`${STORAGE_KEY}_emp_id`, empId);
    } catch (error) {
      console.error("Error saving employee ID:", error);
    }
  },
};
