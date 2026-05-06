import AsyncStorage from '@react-native-async-storage/async-storage';
import { adminAuth } from './adminAuth';

/**
 * Enterprise Auth Handler
 * Handles absolute system logout and session termination
 */
export const authHandler = {
  /**
   * Performs an absolute logout with zero stale data
   * @param clearStore - Callback to clear the global reactive state
   */
  logout: async (clearStore: () => Promise<void>) => {
    try {
      // 1. Invalidate local admin session persistence
      await adminAuth.logout();

      // 2. Clear all local storage keys (token, user, session data)
      const keys = await AsyncStorage.getAllKeys();
      const authKeys = keys.filter(key => 
        key.includes('token') || 
        key.includes('user') || 
        key.includes('admin') || 
        key.includes('session')
      );
      
      if (authKeys.length > 0) {
        await AsyncStorage.multiRemove(authKeys);
      }

      // 3. Clear reactive state (Zustand/Context)
      // This triggers the AppNavigator stack swap instantly
      await clearStore();

      console.log('[AuthHandler] Absolute logout successful');
      return { success: true };
    } catch (error) {
      console.error('[AuthHandler] Logout error (forcing local cleanup):', error);
      
      // Fallback: Force store reset even if storage operations fail
      await clearStore();
      return { success: false, error };
    }
  }
};
