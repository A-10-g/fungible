import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:9090';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getTokenInfo = async () => {
  const response = await api.get('/token/info');
  return response.data;
};

export const getBalance = async (userId) => {
  const response = await api.get(`/balance/${userId}`);
  return response.data;
};

export const getTotalSupply = async () => {
  const response = await api.get('/total_supply');
  return response.data;
};

export const transferTokens = async (transferData) => {
  const response = await api.post('/transfer', transferData);
  return response.data;
};

export const mintTokens = async (mintData) => {
  const response = await api.post('/mint', mintData);
  return response.data;
};

export const getAllUsers = async () => {
  const response = await api.get('/users');
  return response.data;
};

export const registerUser = async () => {
  const response = await api.post('/register');
  return response.data;
};

export default api;
