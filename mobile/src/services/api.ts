import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API = axios.create({
  // Use 10.0.2.2 for Android emulator, localhost for iOS simulator
  baseURL: Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api', 
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the auth token
API.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;
