import axios from 'axios';

const api = axios.create({
  baseURL:  import.meta.env.VITE_BASE_URL || 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});


api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message =
      err.response?.data?.message || err.message || 'Something went wrong';
    const error = new Error(message);
    if (err.response?.data?.errors) {
      error.errors = err.response.data.errors;
    }
    return Promise.reject(error);
  }
);

// ------ Student endpoints ----------
export const studentService = {
  getAll: (params = {}) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),

  // ------- Marks ------------
  getMarks: (id) => api.get(`/students/${id}/marks`),
  addMark: (id, data) => api.post(`/students/${id}/marks`, data),
  deleteMark: (studentId, markId) => api.delete(`/students/${studentId}/marks/${markId}`),
};

export default api;
