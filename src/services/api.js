import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_URL,
});

// Add token to headers
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (name, email, password) =>
    api.post('/auth/register', { name, email, password }),

  login: (email, password) =>
    api.post('/auth/login', { email, password }),

  getCurrentUser: () =>
    api.get('/auth/me'),

  updateProfile: (name, email) =>
    api.put('/auth/profile', { name, email }),

  selectLanguage: (languageId) =>
    api.put(`/auth/select-language/${languageId}`),
};

// Language API
export const languageAPI = {
  getAll: () =>
    api.get('/languages'),

  getById: (id) =>
    api.get(`/languages/${id}`),

  create: (data) =>
    api.post('/languages', data),

  update: (id, data) =>
    api.put(`/languages/${id}`, data),

  delete: (id) =>
    api.delete(`/languages/${id}`),
};

// Vocabulary API
export const vocabularyAPI = {
  getByLanguage: (languageId, params) =>
    api.get(`/vocabulary/language/${languageId}`, { params }),

  getById: (id) =>
    api.get(`/vocabulary/${id}`),

  getCategories: (languageId) =>
    api.get(`/vocabulary/language/${languageId}/categories`),

  create: (data) =>
    api.post('/vocabulary', data),

  update: (id, data) =>
    api.put(`/vocabulary/${id}`, data),

  delete: (id) =>
    api.delete(`/vocabulary/${id}`),

  bulkCreate: (items) =>
    api.post('/vocabulary/bulk', { items }),
};

// Quiz API
export const quizAPI = {
  getByLanguage: (languageId, params) =>
    api.get(`/quizzes/language/${languageId}`, { params }),

  getById: (id) =>
    api.get(`/quizzes/${id}`),

  create: (data) =>
    api.post('/quizzes', data),

  update: (id, data) =>
    api.put(`/quizzes/${id}`, data),

  delete: (id) =>
    api.delete(`/quizzes/${id}`),

  submitAnswers: (id, answers, timeTaken) =>
    api.post(`/quizzes/${id}/submit`, { answers, timeTaken }),

  getAttempts: (id) =>
    api.get(`/quizzes/${id}/attempts`),
};

// Progress API
export const progressAPI = {
  getAll: () =>
    api.get('/progress'),

  getByLanguage: (languageId) =>
    api.get(`/progress/${languageId}`),

  updateVocabularyProgress: (languageId, action) =>
    api.put(`/progress/${languageId}/vocabulary`, { action }),

  updateQuizProgress: (languageId, score, passed) =>
    api.put(`/progress/${languageId}/quiz`, { score, passed }),

  updateLearningTime: (languageId, minutes) =>
    api.put(`/progress/${languageId}/learning-time`, { minutes }),

  getLeaderboard: (languageId, limit = 10) =>
    api.get(`/progress/leaderboard/${languageId}`, { params: { limit } }),
};

export default api;
