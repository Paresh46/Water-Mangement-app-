import AsyncStorage from '@react-native-async-storage/async-storage';

const ADMIN_CREDENTIALS = {
  username: 'Harishj',
  password: 'Water@123',
};

const ADMIN_SESSION_KEY = 'admin_session';
const ADMIN_TIMESTAMP_KEY = 'admin_login_timestamp';

export const adminAuth = {
  login: async (username, password) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      const timestamp = new Date().toISOString();
      await AsyncStorage.multiSet([
        [ADMIN_SESSION_KEY, 'true'],
        [ADMIN_TIMESTAMP_KEY, timestamp]
      ]);
      return { success: true };
    }
    return { success: false, error: 'Invalid Admin Credentials' };
  },

  logout: async () => {
    await AsyncStorage.multiRemove([ADMIN_SESSION_KEY, ADMIN_TIMESTAMP_KEY]);
  },

  isLoggedIn: async () => {
    const session = await AsyncStorage.getItem(ADMIN_SESSION_KEY);
    return session === 'true';
  },

  getLoginTimestamp: async () => {
    return await AsyncStorage.getItem(ADMIN_TIMESTAMP_KEY);
  }
};
