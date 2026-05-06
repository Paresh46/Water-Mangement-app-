import { create } from 'zustand';
import { supabase } from '../config/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  email: string;
  id?: string;
  role?: 'admin' | 'driver';
  driver_id?: string;
  driver_name?: string;
}

interface AuthState {
  user: User | null;
  session: any | null;
  role: 'admin' | 'driver' | null;
  loading: boolean;
  isDemoUser: boolean;
  authState: 'LOADING' | 'UNAUTHENTICATED' | 'ADMIN' | 'DRIVER';
  setSession: (session: any) => void;
  setUser: (user: User | null) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearAuth: () => Promise<void>;
  setAuth: (token: string, user: User) => Promise<void>;
  initialize: () => Promise<void>;
}

/**
 * 👤 MULTI-DRIVER REGISTRY
 * Static credentials for Driver isolation.
 */
const DEMO_ACCOUNTS = [
  { email: 'admin@test.com', password: 'admin', role: 'admin' },
  { email: 'driver1@test.com', password: '001', role: 'driver', driver_id: 'driver_001', driver_name: 'Driver 1' },
  { email: 'driver2@test.com', password: '002', role: 'driver', driver_id: 'driver_002', driver_name: 'Driver 2' },
  { email: 'driver3@test.com', password: '003', role: 'driver', driver_id: 'driver_003', driver_name: 'Driver 3' },
];

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  role: null,
  loading: true,
  isDemoUser: false,
  authState: 'LOADING',

  setSession: (session) => set({ session }),
  setUser: (user) => set({ 
    user, 
    role: user?.role || null,
    authState: user ? (user.role === 'admin' ? 'ADMIN' : 'DRIVER') : 'UNAUTHENTICATED'
  }),

  signIn: async (email, password) => {
    set({ loading: true });
    
    // 1. Check Demo Accounts (Multi-Driver Support)
    const demoUser = DEMO_ACCOUNTS.find(a => a.email === email && a.password === password);
    
    if (demoUser) {
      const userObj: User = { 
        email: demoUser.email, 
        role: demoUser.role as any,
        driver_id: demoUser.driver_id,
        driver_name: demoUser.driver_name
      };
      
      await AsyncStorage.setItem('demo_user', JSON.stringify(userObj));
      set({ 
        user: userObj, 
        role: demoUser.role as any, 
        isDemoUser: true, 
        loading: false,
        authState: demoUser.role === 'admin' ? 'ADMIN' : 'DRIVER'
      });
      return;
    }

    // 2. Real Supabase Login
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      set({ loading: false });
      throw error;
    }

    // Fetch profile for real users to determine role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    const userObj: User = { 
      email: data.user.email!, 
      id: data.user.id, 
      role: profile?.role || 'driver' 
    };
    
    set({ 
      user: userObj, 
      role: userObj.role, 
      isDemoUser: false, 
      loading: false,
      authState: userObj.role === 'admin' ? 'ADMIN' : 'DRIVER'
    });
  },

  signOut: async () => {
    set({ loading: true });
    await supabase.auth.signOut();
    await AsyncStorage.removeItem('demo_user');
    set({ 
      user: null, 
      session: null, 
      role: null, 
      isDemoUser: false, 
      loading: false,
      authState: 'UNAUTHENTICATED'
    });
  },

  clearAuth: async () => {
    const { signOut } = useAuthStore.getState();
    await signOut();
  },

  setAuth: async (token, user) => {
    // Legacy support for DriverLoginScreen
    const { setUser } = useAuthStore.getState();
    setUser(user);
    if (user.role === 'driver') {
       await AsyncStorage.setItem('demo_user', JSON.stringify(user));
    }
  },

  initialize: async () => {
    try {
      // Check for Demo Session
      const savedDemo = await AsyncStorage.getItem('demo_user');
      if (savedDemo) {
        const userObj = JSON.parse(savedDemo);
        const nextState = userObj.role === 'admin' ? 'ADMIN' : 'DRIVER';
        set({ 
          user: userObj, 
          role: userObj.role, 
          isDemoUser: true, 
          loading: false,
          authState: nextState as any
        });
        console.log(`[AuthEngine] Initialized as Demo: ${nextState}`);
        return;
      }

      // Check for Supabase Session
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single();

        const userObj: User = { 
          email: session.user.email!, 
          id: session.user.id, 
          role: profile?.role || 'driver' 
        };
        set({ 
          user: userObj, 
          role: userObj.role, 
          session, 
          isDemoUser: false,
          authState: userObj.role === 'admin' ? 'ADMIN' : 'DRIVER'
        });
      } else {
        set({ authState: 'UNAUTHENTICATED' });
      }
    } catch (error) {
      console.error("[AuthEngine] Critical Initialization Failure:", error);
      set({ authState: 'UNAUTHENTICATED' });
    } finally {
      set({ loading: false });
    }
  }
}));
