import axios from 'axios';

// Configure axios instance
const api = axios.create({
  baseURL: 'http://localhost:5550/api', // Your backend URL
  withCredentials: true, // Important for sending cookies with requests
});

// Add an interceptor to include the auth token in every request
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
}, error => {
    return Promise.reject(error);
});

// Generic error handler
const handleError = (error) => {
  console.error('API Error:', error.response ? error.response.data : error.message);
  throw error.response ? error.response.data : new Error('Network Error');
};

// =============================
// Feed API (Posts, Comments, Likes)
// =============================
export const fetchPosts = () => api.get('/feed/posts').catch(handleError);

export const createPost = (formData) => {
  return api.post('/feed/posts', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }).catch(handleError);
};

export const deletePost = (postId) => api.delete(`/feed/posts/${postId}`).catch(handleError);

export const togglePostLike = (postId) => api.post(`/feed/posts/${postId}/like`).catch(handleError);

export const fetchComments = (postId) => api.get(`/feed/posts/${postId}/comments`).catch(handleError);

export const addComment = (postId, commentData) => api.post(`/feed/posts/${postId}/comments`, commentData).catch(handleError);

// =============================
// Poll API
// =============================
export const fetchPolls = () => api.get('/feed/polls').catch(handleError);

export const createPoll = (pollData) => api.post('/feed/polls', pollData).catch(handleError);

export const voteOnPoll = (pollId, optionId) => api.post('/feed/polls/vote', { pollId, optionId }).catch(handleError);

// =============================
// Praise API
// =============================
export const createPraise = (praiseData) => api.post('/feed/praises', praiseData).catch(handleError);

// ✨ --- THIS IS THE MISSING FUNCTION THAT WAS ADDED --- ✨
export const fetchPraises = () => api.get('/feed/praises').catch(handleError);
// ✨ -------------------------------------------------- ✨

// =============================
// User & Employee API
// =============================
export const searchUsers = (query) => api.get(`/users/search?q=${query}`).catch(handleError);

export const fetchEmployeeById = (empId) => api.get(`/employees/${empId}`).catch(handleError);

// =============================
// Notification API
// =============================
export const fetchNotifications = () => api.get('/notifications').catch(handleError);

export const markNotificationsAsRead = () => api.post('/notifications/mark-read').catch(handleError);


// ... (keep your existing functions)

export const fetchCommentsForPost = (postId) => api.get(`/feed/posts/${postId}/comments`);
export const addCommentToPost = (postId, commentData) => api.post(`/feed/posts/${postId}/comments`, commentData);

export default api;