/**
 * RootNavigation.ts
 *
 * A global navigation ref that allows navigation actions to be dispatched
 * from OUTSIDE of React components (e.g., from Zustand store actions).
 *
 * Usage:
 *   - Attach `ref={navigationRef}` to <NavigationContainer> in App.tsx
 *   - Call resetToLogin() from anywhere (store, service, etc.) to force
 *     the navigation stack back to the Login screen.
 */
import { createNavigationContainerRef, CommonActions } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef<any>();

/**
 * Hard-resets the navigation stack to the Auth (Login) screen.
 * Works regardless of where in the app the call is made from.
 */
export const resetToLogin = () => {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Auth' }],
      })
    );
  }
};
