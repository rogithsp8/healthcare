import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      toast.error('Session expired. Please login again.');
    } else if (error.response?.status === 403) {
      toast.error('Access denied. Insufficient permissions.');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    } else if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else if (error.message === 'Network Error') {
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred.');
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },
  
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
  
  changePassword: async (passwordData) => {
    const response = await api.post('/auth/change-password', passwordData);
    return response.data;
  }
};

// Doctors API calls
export const doctorsAPI = {
  getDoctors: async (params = {}) => {
    const response = await api.get('/doctors', { params });
    return response.data;
  },
  
  getDoctor: async (id) => {
    const response = await api.get(`/doctors/${id}`);
    return response.data;
  },
  
  createDoctor: async (doctorData) => {
    const response = await api.post('/doctors', doctorData);
    return response.data;
  },
  
  updateDoctor: async (id, doctorData) => {
    const response = await api.put(`/doctors/${id}`, doctorData);
    return response.data;
  },
  
  getDoctorAvailability: async (id) => {
    const response = await api.get(`/doctors/${id}/availability`);
    return response.data;
  },
  
  setDoctorSchedule: async (id, scheduleData) => {
    const response = await api.post(`/doctors/${id}/schedule`, scheduleData);
    return response.data;
  }
};

// Appointments API calls
export const appointmentsAPI = {
  getAppointments: async (params = {}) => {
    const response = await api.get('/appointments', { params });
    return response.data;
  },
  
  getAppointment: async (id) => {
    const response = await api.get(`/appointments/${id}`);
    return response.data;
  },
  
  bookAppointment: async (appointmentData) => {
    const response = await api.post('/appointments', appointmentData);
    return response.data;
  },
  
  approveAppointment: async (id, notes = '') => {
    const response = await api.put(`/appointments/${id}/approve`, { notes });
    return response.data;
  },
  
  rejectAppointment: async (id, rejectionReason) => {
    const response = await api.put(`/appointments/${id}/reject`, { rejectionReason });
    return response.data;
  },
  
  cancelAppointment: async (id, reason = '') => {
    const response = await api.put(`/appointments/${id}/cancel`, { reason });
    return response.data;
  },
  
  completeAppointment: async (id, notes = '') => {
    const response = await api.put(`/appointments/${id}/complete`, { notes });
    return response.data;
  },
  
  getAppointmentStats: async () => {
    const response = await api.get('/appointments/stats');
    return response.data;
  }
};

// Users API calls
export const usersAPI = {
  getUsers: async (params = {}) => {
    const response = await api.get('/users', { params });
    return response.data;
  },
  
  getUser: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },
  
  updateUser: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },
  
  deleteUser: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },
  
  getDashboardStats: async () => {
    const response = await api.get('/users/stats/dashboard');
    return response.data;
  },
  
  createDoctorProfile: async (userId, doctorData) => {
    const response = await api.post(`/users/${userId}/create-doctor-profile`, doctorData);
    return response.data;
  }
};

export default api;
