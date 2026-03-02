// API configuration for different environments
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const API_ENDPOINTS = {
  generate: `${API_BASE_URL}/generate`,
  status: (jobId) => `${API_BASE_URL}/status/${jobId}`,
  download: (jobId, fileType) => `${API_BASE_URL}/download/${jobId}/${fileType}`,
  health: `${API_BASE_URL}/health`
};

export default API_BASE_URL;
