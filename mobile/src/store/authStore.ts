import { create } from 'zustand';
import { supabase } from '../config/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  email: string;
  id?: string;
  role?: 'admin' | 'driver' | 'local_investor' | 'driver_manager';
  driver_id?: string;
  driver_name?: string;
  name?: string;
}

interface LocalInvestorData {
  id: string;
  full_name: string;
  login_id: string;
  city: string;
  mobile: string;
}

interface AuthState {
  user: User | null;
  session: any | null;
  role: 'admin' | 'driver' | 'local_investor' | 'driver_manager' | null;
  loading: boolean;
  isDemoUser: boolean;
  localInvestorData: LocalInvestorData | null;
  driverManagerData: any | null;
  authState: 'LOADING' | 'UNAUTHENTICATED' | 'ADMIN' | 'DRIVER' | 'LOCAL_INVESTOR' | 'DRIVER_MANAGER';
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
  localInvestorData: null,
  driverManagerData: null,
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

    // 2. Check Local Investor credentials (login_id as email field, password_plain)
    //    Trim both fields to prevent whitespace mismatches (common copy-paste issue)
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    console.log(`[AuthEngine] 🔍 Checking Local Investor → login_id: "${trimmedEmail}"`);

    const { data: liData, error: liError } = await supabase
      .from('local_investors')
      .select('*')
      .eq('login_id', trimmedEmail)
      .eq('password_plain', trimmedPassword)
      .eq('status', 'Active')
      .maybeSingle(); // maybeSingle() returns null (not 406) when no rows match

    if (liError) {
      console.warn('[AuthEngine] Local Investor query error:', liError.message);
    }
    console.log(`[AuthEngine] Local Investor match: ${liData ? '✅ FOUND' : '❌ NOT FOUND'}`);

    if (liData) {
      const userObj: User = {
        email: liData.email || liData.login_id,
        id: liData.id,
        role: 'local_investor',
        name: liData.full_name,
      };
      const liRecord: LocalInvestorData = {
        id: liData.id,
        full_name: liData.full_name,
        login_id: liData.login_id,
        city: liData.city,
        mobile: liData.mobile,
      };
      await AsyncStorage.setItem('local_investor_session', JSON.stringify({ user: userObj, liData: liRecord }));
      set({ 
        user: userObj, 
        role: 'local_investor', 
        isDemoUser: false,
        localInvestorData: liRecord,
        loading: false,
        authState: 'LOCAL_INVESTOR'
      });
      return;
    }

    // 1.5. Lookup in driver_managers table (Multi-tenant hierarchy)
    const { data: dmData, error: dmError } = await supabase
      .from('driver_managers')
      .select('*')
      .eq('login_id', email)
      .eq('password_plain', password)
      .single();

    if (dmData && !dmError) {
      if (dmData.status !== 'Active') {
        throw new Error('This Driver Manager account is inactive. Contact your Local Investor.');
      }
      
      const userObj: User = { 
        email: dmData.login_id, 
        id: dmData.id, 
        role: 'driver_manager', 
        name: dmData.name 
      };
      
      await AsyncStorage.setItem('driver_manager_session', JSON.stringify({ user: userObj, dmData }));
      set({ 
        user: userObj, 
        role: 'driver_manager', 
        isDemoUser: false,
        driverManagerData: dmData,
        loading: false,
        authState: 'DRIVER_MANAGER'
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
    try {
      set({ loading: true });
      // Sign out from Supabase (safe to call even if demo user)
      await supabase.auth.signOut().catch(() => {});
      // Wipe ALL persisted auth keys atomically
      await AsyncStorage.multiRemove(['demo_user', 'local_investor_session', 'driver_manager_session', 'supabase.auth.token', 'sb-auth-token']);
    } catch (e) {
      console.error('[AuthStore] signOut error:', e);
    } finally {
      set({
        user: null,
        session: null,
        role: null,
        isDemoUser: false,
        localInvestorData: null,
        driverManagerData: null,
        loading: false,
        authState: 'UNAUTHENTICATED',
      });
    }
  },

  clearAuth: async () => {
    // Delegates directly to signOut — no indirection through getState
    await useAuthStore.getState().signOut();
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

      // Check for Local Investor Session
      const savedLI = await AsyncStorage.getItem('local_investor_session');
      if (savedLI) {
        const { user: userObj, liData } = JSON.parse(savedLI);
        set({
          user: userObj,
          role: 'local_investor',
          isDemoUser: false,
          localInvestorData: liData,
          loading: false,
          authState: 'LOCAL_INVESTOR',
        });
        console.log(`[AuthEngine] Initialized as Local Investor: ${liData.login_id}`);
        return;
      }

      // Check for Driver Manager Session
      const savedDM = await AsyncStorage.getItem('driver_manager_session');
      if (savedDM) {
        const { user: userObj, dmData } = JSON.parse(savedDM);
        set({
          user: userObj,
          role: 'driver_manager',
          isDemoUser: false,
          driverManagerData: dmData,
          loading: false,
          authState: 'DRIVER_MANAGER',
        });
        console.log(`[AuthEngine] Initialized as Driver Manager: ${dmData.login_id}`);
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
