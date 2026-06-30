import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5004/api',
});

// Request interceptor to attach token to headers
API.interceptors.request.use(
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

// Auth APIs
export const login = (credentials) => API.post('/auth/login', credentials);
export const register = (userData) => API.post('/auth/register', userData);

// Employee APIs
export const fetchEmployees = (search = '') => API.get(`/employees?search=${search}`);
export const fetchEmployeeById = (id) => API.get(`/employees/${id}`);
export const createEmployee = (employeeData) => API.post('/employees', employeeData);
export const updateEmployee = (id, employeeData) => API.put(`/employees/${id}`, employeeData);
export const deleteEmployee = (id) => API.delete(`/employees/${id}`);

// Department APIs
export const fetchDepartments = () => API.get('/departments');
export const fetchDepartmentById = (id) => API.get(`/departments/${id}`);
export const createDepartment = (deptData) => API.post('/departments', deptData);
export const updateDepartment = (id, deptData) => API.put(`/departments/${id}`, deptData);
export const deleteDepartment = (id) => API.delete(`/departments/${id}`);

export default API;
