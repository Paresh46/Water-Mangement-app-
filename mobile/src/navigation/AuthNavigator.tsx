import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { DriverLoginScreen } from '../screens/auth/DriverLoginScreen';
import { GatewaySelector } from '../screens/auth/GatewaySelector';
import { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GatewaySelector" component={GatewaySelector} />
      <Stack.Screen name="Login" component={LoginScreen as any} />
      <Stack.Screen name="DriverLogin" component={DriverLoginScreen as any} />
    </Stack.Navigator>
  );
};
