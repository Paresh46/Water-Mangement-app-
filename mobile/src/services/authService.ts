import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, USE_SUPABASE } from '../config/supabase';

// ─── Dummy admin credentials (local validation) ────────────────────────────
const ADMIN_CREDENTIALS = [
  { username: 'Harishj', password: 'Water@123', name: 'Harishj', role: 'Super Admin', email: 'harishj@watermgmt.io' },
];

export const login = async (usernameOrEmail: string, password: string) => {
  if (USE_SUPABASE) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: usernameOrEmail, // Assuming email is used for Supabase
        password: password,
      });

      if (error) throw error;

      const user = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name || data.user.email?.split('@')[0],
        role: data.user.user_metadata?.role || 'user',
      };

      await AsyncStorage.setItem('wm_user', JSON.stringify(user));
      await AsyncStorage.setItem('token', data.session?.access_token || '');

      return { success: true, token: data.session?.access_token, user };
    } catch (error: any) {
      return { success: false, error: error.message || 'Login failed' };
    }
  }

  // Simulate a small network delay
  await new Promise(resolve => setTimeout(resolve, 600));

  const match = ADMIN_CREDENTIALS.find(
    c => (c.username === usernameOrEmail || c.email === usernameOrEmail) && c.password === password
  );

  if (match) {
    const mockUser = {
      id:    'admin_01',
      name:  match.name,
      role:  match.role,
      email: match.email,
    };
    const mockToken = 'jwt_secure_admin_token_01';
    
    await AsyncStorage.setItem('wm_user', JSON.stringify(mockUser));
    await AsyncStorage.setItem('token', mockToken);
    
    return { success: true, token: mockToken, user: mockUser };
  }

  return { success: false, error: 'INVALID SYSTEM CREDENTIALS' };
};

export const logout = async () => {
  if (USE_SUPABASE) {
    await supabase.auth.signOut();
  }
  await AsyncStorage.clear();
};

export const getCurrentUser = async () => {
  if (USE_SUPABASE) {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      return {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.email?.split('@')[0],
        role: user.user_metadata?.role || 'user',
      };
    }
  }
  const user = await AsyncStorage.getItem('wm_user');
  return user ? JSON.parse(user) : null;
};
