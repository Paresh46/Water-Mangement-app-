import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthNavigator } from './AuthNavigator';
import { DrawerNavigator } from './DrawerNavigator';
import { DriverPlaceholderScreen } from '../screens/driver/DriverPlaceholderScreen';
import DriverDataEntryForm from '../screens/driver/DriverDataEntryForm';

// Debug check for runtime resolution
console.log('[Navigator] DriverEntry Resolved:', !!DriverDataEntryForm);
import { RootStackParamList } from './types';
import { AddInvestorForm } from '../screens/investor/AddInvestorForm';
import { AddCityForm } from '../screens/city/AddCityForm';
import { InvestorDetailScreen } from '../screens/investor/InvestorDetailScreen';
import { CredentialsScreen } from '../screens/credentials/CredentialsScreen';
import { useAuthStore } from '../store/authStore';
import { useDispatch } from 'react-redux';
import { loadCities } from '../store/citySlice';
import { AppDispatch } from '../store/reduxStore';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * 🏛️ PRINCIPAL ROLE-BASED DISPATCHER
 * Maps verified AuthState to isolated stack groups.
 */
export const AppNavigator = () => {
  const { authState, role } = useAuthStore();
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    // Background data preparation if authenticated
    if (authState === 'ADMIN' || authState === 'DRIVER') {
      dispatch(loadCities());
    }
  }, [authState]);

  return (
    <Stack.Navigator 
      screenOptions={{ 
        headerShown: false, 
        animation: 'fade',
        gestureEnabled: false 
      }}
    >
      {/* CASE 1: PUBLIC GATEWAY */}
      {authState === 'UNAUTHENTICATED' && (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}

      {/* CASE 2: ADMIN ECOSYSTEM */}
      {authState === 'ADMIN' && (
        <Stack.Group>
          <Stack.Screen name="App" component={DrawerNavigator} />
          {/* Shared Modals for Admin */}
          <Stack.Group screenOptions={{ presentation: 'modal' }}>
            <Stack.Screen name="InvestorDetail" component={InvestorDetailScreen as any} />
            <Stack.Screen name="AddInvestor" component={AddInvestorForm as any} />
            <Stack.Screen name="AddCity" component={AddCityForm as any} />
            <Stack.Screen name="Credentials" component={CredentialsScreen as any} />
          </Stack.Group>
        </Stack.Group>
      )}

      {/* CASE 3: DRIVER ECOSYSTEM */}
      {authState === 'DRIVER' && (
        <Stack.Group>
          <Stack.Screen name="DriverPlaceholder" component={DriverPlaceholderScreen} />
          <Stack.Screen name="DriverEntry" component={DriverDataEntryForm as any} />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
};
