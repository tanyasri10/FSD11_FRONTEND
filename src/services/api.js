import axios from 'axios';

const API_URL = '/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user.token) {
            config.headers.Authorization = `Bearer ${user.token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (userData) => api.post('/auth/register', userData),
    login: (credentials) => api.post('/auth/login', credentials),
    getMe: () => api.get('/auth/me')
};

// Submissions API
export const submissionsAPI = {
    getAll: () => api.get('/submissions'),
    getOne: (id) => api.get(`/submissions/${id}`),
    create: (data) => api.post('/submissions', data),
    resubmit: (id, data) => api.put(`/submissions/${id}/resubmit`, data),
    review: (id, data) => api.put(`/submissions/${id}/review`, data),
    delete: (id) => api.delete(`/submissions/${id}`)
};

export default api;
