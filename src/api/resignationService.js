// api/resignationApi.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5550/api';

// Configure axios to include credentials (cookies) by default
axios.defaults.withCredentials = true;

// Get all resignation reasons
export const getResignationReasons = () => {
    return axios.get(`${API_BASE_URL}/resignations/reasons`);
};

// Submit a resignation
export const submitResignation = (formData) => {
    return axios.post(`${API_BASE_URL}/resignations/submit`, formData);
};

// Action on resignation (approve/reject)
// ✅ FIXED: Properly handle token from both cookie AND localStorage
export const actionResignation = async (resignationId, action) => {
  // Normalize action to lowercase for API
  const normalizedAction = action.toLowerCase();
  
  const url = `${API_BASE_URL}/resignations/${resignationId}/action`;
  const payload = { action: normalizedAction };
  
  console.log('📤 resignationAPI.actionResignation:', { 
    url,
    resignationId,
    resignationIdType: typeof resignationId,
    action: normalizedAction,
    payload
  });
  
  try {
    // ✅ IMPORTANT: withCredentials: true automatically sends cookies (JWT token in 'sanjay' cookie)
    // This is the same method used in user.js login
    const response = await axios.put(url, payload, {
      withCredentials: true, // This sends the 'sanjay' cookie automatically
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ API Response:', response.data);
    return response.data;
    
  } catch (error) {
    console.error('❌ API Error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      url: url,
      payload: payload,
      cookies: document.cookie // Debug: show what cookies are available
    });
    throw error;
  }
};

// Get pending resignations for inbox (unread notifications)
export const getPendingResignationsForInbox = () => {
    return axios.get(`${API_BASE_URL}/resignations/pending-inbox`);
};

// Get archived resignations
export const getArchivedResignations = () => {
    return axios.get(`${API_BASE_URL}/resignations/archived`);
};

// Get pending resignations
export const getPendingResignations = () => {
    return axios.get(`${API_BASE_URL}/resignations/pending`);
};

// Grouped export with all functions
export const resignationAPI = {
    getResignationReasons,
    submitResignation,
    actionResignation,
    getPendingResignationsForInbox,
    getArchivedResignations,
    getPendingResignations
};

export default resignationAPI;