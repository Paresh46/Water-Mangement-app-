import { GestureHandlerRootView } from 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider, MD3LightTheme } from 'react-native-paper';
import { AppNavigator } from './src/navigation/AppNavigator';
import { navigationRef } from './src/navigation/RootNavigation';
import { COLORS } from './src/constants/theme';
import ErrorBoundary from './src/components/ErrorBoundary';
import { Provider } from 'react-redux';
import { store } from './src/store/reduxStore';
import { useAuthStore } from './src/store/authStore';
import { LinearGradient } from 'expo-linear-gradient';

import './src/config/i18n';
import { I18nextProvider } from 'react-i18next';
import i18n from './src/config/i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LanguageSelectionScreen } from './src/screens/auth/LanguageSelectionScreen';

const theme = {
  ...MD3LightTheme,
  roundness: 3,
  colors: {
    ...MD3LightTheme.colors,
    primary: COLORS.primary,
    secondary: COLORS.secondary,
    accent: COLORS.accent,
    error: COLORS.error,
    background: COLORS.background,
    surface: COLORS.surface,
    outline: COLORS.border,
  },
};

/**
 * 🔒 ROOT AUTH CONTROLLER
 * Ensures NOTHING renders before authentication check completes.
 */
function AuthController() {
  const { authState, initialize, user } = useAuthStore();
  const [isLanguageSelected, setIsLanguageSelected] = React.useState<boolean | null>(null);

  useEffect(() => {
    console.log("[AuthGate] Initializing System...");
    
    const checkLanguage = async () => {
      const selected = await AsyncStorage.getItem('has-selected-language');
      setIsLanguageSelected(selected === 'true');
    };

    checkLanguage();
    
    const timer = setTimeout(() => {
      if (useAuthStore.getState().authState === 'LOADING') {
        console.warn("[AuthGate] Boot Timeout. Redirecting to Gateway.");
        useAuthStore.setState({ authState: 'UNAUTHENTICATED' });
      }
    }, 5000);

    initialize().finally(async () => {
      // 🔐 STRICT ENFORCEMENT: Force Login Module first
      await useAuthStore.getState().signOut();
      console.log("[AuthGate] System Ready (Fresh Session Forced).");
      clearTimeout(timer);
    });

    return () => clearTimeout(timer);
  }, []);

  // 🛡️ 1. LOADING GATE (Absolute Priority)
  if (authState === 'LOADING' || isLanguageSelected === null) {
    return (
      <View style={styles.splashContainer}>
        <LinearGradient colors={['#020617', '#0F172A']} style={StyleSheet.absoluteFill} />
        <ActivityIndicator size="large" color={COLORS.secondary} />
        <View style={styles.splashInfo}>
          <Text style={styles.splashTitle}>WATERFLOW</Text>
          <Text style={styles.splashSubtitle}>ENCRYPTED ENTERPRISE GATEWAY</Text>
        </View>
      </View>
    );
  }

  // 🛡️ 2. LANGUAGE SELECTION GATE
  if (!isLanguageSelected) {
    return <LanguageSelectionScreen onComplete={() => setIsLanguageSelected(true)} />;
  }

  // 🛡️ 3. AUTHENTICATION GATE
  // If we're here, loading is false. Now we delegate to the Navigator
  // which handles the switch between AuthStack and AppStack.
  return (
    <NavigationContainer ref={navigationRef}>
      <AppNavigator />
      <StatusBar style="light" />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <I18nextProvider i18n={i18n}>
        <ErrorBoundary>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
              <PaperProvider theme={theme}>
                <AuthController />
              </PaperProvider>
            </SafeAreaProvider>
          </GestureHandlerRootView>
        </ErrorBoundary>
      </I18nextProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashInfo: {
    marginTop: 24,
    alignItems: 'center',
  },
  splashTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 4,
  },
  splashSubtitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 9,
    fontWeight: '700',
    marginTop: 4,
    letterSpacing: 1.5,
  },
});
