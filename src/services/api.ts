import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: false,
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/register', data),
  login: (credentials: { email: string; password: string }) => api.post('/login', credentials),
  logout: () => api.post('/logout'),
  getUser: () => api.get('/user'),
  forgotPassword: (email: string) => api.post('/password/forgot', { email }),
  resetPassword: (data: any) => api.post('/password/reset', data),
};

// Doctors API
export const doctorsAPI = {
  getAll: (params?: any) => api.get('/doctors', { params }),
  getBySlug: (slug: string) => api.get(`/doctors/slug/${slug}`),
  get: (id: number) => api.get(`/doctors/${id}`),
  getServices: (id: number) => api.get(`/doctors/${id}`).then(res => ({ data: res.data.usluge || [] })), // Services are included in doctor data
  getAvailableSlots: (id: number, date: string) => api.get(`/doctors/${id}/available-slots`, { params: { date } }),
  getBookedSlots: (id: number, params?: any) => api.get(`/doctors/${id}/booked-slots`, { params }),
  getMyProfile: () => api.get('/doctors/me/profile'),
  updateProfile: (data: any) => api.put('/doctors/me/profile', data),
  updateSchedule: (data: any) => api.put('/doctors/me/schedule', data),
};

// Appointments API
export const appointmentsAPI = {
  getMy: (params?: any) => api.get('/appointments/my', { params }),
  create: (data: any) => api.post('/appointments', data),
  createGuest: (data: any) => api.post('/appointments/guest', data),
  reschedule: (id: number, datum_vrijeme: string) => api.put(`/appointments/${id}/reschedule`, { datum_vrijeme }),
  cancel: (id: number) => api.delete(`/appointments/${id}`),
  // Doctor endpoints
  getDoctorAppointments: (params?: any) => api.get('/appointments/doctor', { params }),
  createManual: (data: any) => api.post('/appointments/doctor/manual', data),
  updateStatus: (id: number, status: string) => api.put(`/appointments/${id}/status`, { status }),
};

// Reviews API
export const reviewsAPI = {
  getDoctorReviews: (doktorId: number) => api.get(`/reviews/doctor/${doktorId}`),
  create: (data: any) => api.post('/reviews', data),
  update: (id: number, data: any) => api.put(`/reviews/${id}`, data),
};

// Services API (Doctor)
export const servicesAPI = {
  getMy: () => api.get('/services/my'),
  create: (data: any) => api.post('/services', data),
  update: (id: number, data: any) => api.put(`/services/${id}`, data),
  delete: (id: number) => api.delete(`/services/${id}`),
};

// Clinics API
export const clinicsAPI = {
  getAll: (params?: any) => api.get('/clinics', { params }),
  getBySlug: (slug: string) => api.get(`/clinics/${slug}`),
};

// Cities API
export const citiesAPI = {
  getAll: () => api.get('/cities'),
  getBySlug: (slug: string) => api.get(`/cities/${slug}`),
};

// Specialties API
export const specialtiesAPI = {
  getAll: () => api.get('/specialties'),
  getBySlug: (slug: string) => api.get(`/specialties/${slug}`),
};

// Upload API
export const uploadAPI = {
  uploadImage: (file: File, folder: string) => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);
    return api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteImage: (path: string) => api.delete('/upload/image', { data: { path } }),
};

// Clinic Dashboard API
export const clinicAPI = {
  getProfile: () => api.get('/clinic/profile'),
  updateProfile: (data: any) => api.put('/clinic/profile', data),
  getAppointments: (params?: any) => api.get('/clinic/appointments', { params }),
  getDoctors: () => api.get('/clinic/doctors'),
  updateAppointmentStatus: (id: number, status: string) => api.put(`/clinic/appointments/${id}/status`, { status }),
  getStatistics: () => api.get('/clinic/statistics'),
};

// Admin API
export const adminAPI = {
  // Users
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  updateUserRole: (id: number, role: string) => api.put(`/admin/users/${id}/role`, { role }),
  
  // Doctors
  createDoctor: (data: any) => api.post('/admin/doctors', data),
  updateDoctor: (id: number, data: any) => api.put(`/admin/doctors/${id}`, data),
  deleteDoctor: (id: number) => api.delete(`/admin/doctors/${id}`),
  
  // Clinics
  createClinic: (data: any) => api.post('/admin/clinics', data),
  updateClinic: (id: number, data: any) => api.put(`/admin/clinics/${id}`, data),
  deleteClinic: (id: number) => api.delete(`/admin/clinics/${id}`),
  
  // Cities
  createCity: (data: any) => api.post('/admin/cities', data),
  updateCity: (id: number, data: any) => api.put(`/admin/cities/${id}`, data),
  deleteCity: (id: number) => api.delete(`/admin/cities/${id}`),
  
  // Specialties
  createSpecialty: (data: any) => api.post('/admin/specialties', data),
  updateSpecialty: (id: number, data: any) => api.put(`/admin/specialties/${id}`, data),
  deleteSpecialty: (id: number) => api.delete(`/admin/specialties/${id}`),
};

