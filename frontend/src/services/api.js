import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

// Create axios instance with common config
const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error);
    
    // Handle common error scenarios
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.detail || error.response.data?.message || 'Server error';
      throw new Error(message);
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('Unable to connect to server. Please check your connection.');
    } else {
      // Something else happened
      throw new Error('An unexpected error occurred');
    }
  }
);

// API methods
export const moodAPI = {
  // Get all mood entries
  getMoodEntries: async (params = {}) => {
    const response = await api.get('/mood-entries', { params });
    return response.data;
  },

  // Get mood entry by date
  getMoodEntryByDate: async (date) => {
    const response = await api.get(`/mood-entries/${date}`);
    return response.data;
  },

  // Create or update mood entry
  saveMoodEntry: async (entryData) => {
    const response = await api.post('/mood-entries', entryData);
    return response.data;
  },

  // Update mood entry for specific date
  updateMoodEntry: async (date, entryData) => {
    const response = await api.put(`/mood-entries/${date}`, entryData);
    return response.data;
  },

  // Delete mood entry
  deleteMoodEntry: async (date) => {
    const response = await api.delete(`/mood-entries/${date}`);
    return response.data;
  },

  // Get analytics summary
  getAnalyticsSummary: async (days = 30) => {
    const response = await api.get('/analytics/summary', { params: { days } });
    return response.data;
  },

  // Export mood data
  exportMoodData: async (days = 30) => {
    const response = await api.get('/export/pdf', { 
      params: { days },
      responseType: 'blob'
    });
    
    // Create download link
    const blob = new Blob([response.data], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mood-tracker-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    return { success: true };
  }
};

// Mood reference data (matches backend VALID_MOODS)
export const moods = [
  { id: 'ecstatic', emoji: '🤩', label: 'Ecstatic', color: '#FF6B9D', value: 10 },
  { id: 'joyful', emoji: '😊', label: 'Joyful', color: '#4ECDC4', value: 9 },
  { id: 'happy', emoji: '😄', label: 'Happy', color: '#45B7D1', value: 8 },
  { id: 'content', emoji: '😌', label: 'Content', color: '#96CEB4', value: 7 },
  { id: 'calm', emoji: '😇', label: 'Calm', color: '#FFEAA7', value: 6 },
  { id: 'neutral', emoji: '😐', label: 'Neutral', color: '#DDA0DD', value: 5 },
  { id: 'tired', emoji: '😴', label: 'Tired', color: '#74B9FF', value: 4 },
  { id: 'anxious', emoji: '😰', label: 'Anxious', color: '#FD79A8', value: 3 },
  { id: 'sad', emoji: '😢', label: 'Sad', color: '#6C5CE7', value: 2 },
  { id: 'frustrated', emoji: '😤', label: 'Frustrated', color: '#E17055', value: 1 },
  { id: 'angry', emoji: '😡', label: 'Angry', color: '#E84393', value: 0 }
];

export default api;