import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Pressable,
  StatusBar,
} from 'react-native';
import { 
  TextInput as PaperInput, 
  Snackbar, 
  ActivityIndicator
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { useAuthStore } from '../../store/authStore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from '../../components/LanguageToggle';

/**
 * 🚀 WORLD-CLASS LOGIN UI
 * Optimized for Premium SaaS aesthetics.
 */
export const LoginScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { signIn } = useAuthStore();
  const { t } = useTranslation();
  
  // Logic State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [snackbar, setSnackbar] = useState({ visible: false, message: '' });
  
  // UI Interaction State
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email || !password) {
      setSnackbar({ visible: true, message: t('auth.enter_credentials_error') });
      return;
    }

    setLoading(true);
    try {
      await signIn(email, password);
    } catch (err: any) {
      setSnackbar({ 
        visible: true, 
        message: err.message === 'Invalid login credentials' 
          ? t('auth.access_denied_error') 
          : t('auth.connection_error')
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setEmail('admin@test.com');
    setPassword('admin');
  };

  return (
    <View style={styles.container}>
      <View style={styles.languageToggleWrapper}>
        <LanguageToggle />
      </View>
      <StatusBar barStyle="light-content" />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          {/* Header Section */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <MaterialCommunityIcons name="water-check" size={32} color="#6366F1" />
            </View>
            <Text style={styles.mainTitle}>{t('auth.water_management')}</Text>
            <Text style={styles.mainSubtitle}>{t('auth.secure_access_dashboard')}</Text>
          </View>

          {/* Login Card */}
          <View style={styles.card}>
            <Text style={styles.helperText}>{t('auth.use_assigned_credentials')}</Text>

            <View style={styles.form}>
              {/* Email Input */}
              <View style={[
                styles.inputWrapper,
                focusedInput === 'email' && styles.inputWrapperFocused
              ]}>
                <MaterialCommunityIcons 
                  name="email-outline" 
                  size={20} 
                  color={focusedInput === 'email' ? '#6366F1' : '#94A3B8'} 
                />
                <PaperInput
                  placeholder={t('auth.email_address')}
                  value={email}
                  onChangeText={setEmail}
                  mode="flat"
                  autoCapitalize="none"
                  onFocus={() => setFocusedInput('email')}
                  onBlur={() => setFocusedInput(null)}
                  placeholderTextColor="#64748B"
                  textColor="#E6EDF3"
                  style={styles.input}
                  underlineColor="transparent"
                  activeUnderlineColor="transparent"
                />
              </View>

              {/* Password Input */}
              <View style={[
                styles.inputWrapper,
                focusedInput === 'pass' && styles.inputWrapperFocused
              ]}>
                <MaterialCommunityIcons 
                  name="lock-outline" 
                  size={20} 
                  color={focusedInput === 'pass' ? '#6366F1' : '#94A3B8'} 
                />
                <PaperInput
                  placeholder={t('auth.secure_password')}
                  value={password}
                  onChangeText={setPassword}
                  mode="flat"
                  secureTextEntry={!showPassword}
                  onFocus={() => setFocusedInput('pass')}
                  onBlur={() => setFocusedInput(null)}
                  placeholderTextColor="#64748B"
                  textColor="#E6EDF3"
                  style={styles.input}
                  underlineColor="transparent"
                  activeUnderlineColor="transparent"
                  right={
                    <PaperInput.Icon 
                      icon={showPassword ? "eye-off" : "eye"} 
                      color="#94A3B8"
                      onPress={() => setShowPassword(!showPassword)} 
                    />
                  }
                />
              </View>

              {/* Sign In Button */}
              <Pressable 
                onPress={handleLogin}
                disabled={loading}
                style={({ pressed }) => [
                  styles.loginButton,
                  loading && styles.buttonDisabled,
                  { transform: [{ scale: pressed ? 0.98 : 1 }] }
                ]}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <Text style={styles.buttonText}>{t('auth.sign_in')}</Text>
                )}
              </Pressable>
            </View>

            {/* Demo Helper */}
            <TouchableOpacity 
              style={styles.demoLink}
              onPress={handleDemoFill}
            >
              <Text style={styles.demoLinkText}>{t('auth.use_demo_credentials')}</Text>
            </TouchableOpacity>

            {/* Local Investor Hint */}
            <View style={styles.liHint}>
              <MaterialCommunityIcons name="account-tie" size={14} color="#F59E0B" />
              <Text style={styles.liHintText}>
                {t('auth.li_hint', { id: 'LI_XXXX_XXXX' })}
              </Text>
            </View>

            {/* Driver Manager Hint */}
            <View style={[styles.liHint, { marginTop: 8, backgroundColor: '#8B5CF620', borderColor: '#8B5CF630' }]}>
              <MaterialCommunityIcons name="clipboard-account" size={14} color="#8B5CF6" />
              <Text style={[styles.liHintText, { color: '#C4B5FD' }]}>
                {t('auth.dm_hint')}
              </Text>
            </View>
          </View>

          {/* Footer Navigation */}
          <View style={styles.footer}>
            <TouchableOpacity 
              style={styles.switchButton}
              onPress={() => navigation.navigate('DriverLogin')}
            >
              <Text style={styles.switchText}>{t('auth.need_driver_access')}</Text>
              <MaterialCommunityIcons name="arrow-right" size={16} color="#6366F1" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.navigate('GatewaySelector' as any)}
            >
              <Text style={styles.backText}>{t('auth.return_to_portal')}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </ScrollView>

      <Snackbar
        visible={snackbar.visible}
        onDismiss={() => setSnackbar({ ...snackbar, visible: false })}
        duration={3000}
        style={styles.snackbar}
      >
        {snackbar.message}
      </Snackbar>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
  },
  languageToggleWrapper: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 20,
    zIndex: 100,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  keyboardView: {
    width: "100%",
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 32,
  },
  logoContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: "rgba(99, 102, 241, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.2)",
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#E6EDF3",
    textAlign: "center",
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  mainSubtitle: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
  },
  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "rgba(11, 18, 32, 0.85)",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.15)",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  helperText: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 16,
    fontWeight: "500",
  },
  form: {
    gap: 12,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0F172A",
    borderRadius: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.15)",
    height: 56,
  },
  inputWrapperFocused: {
    borderColor: "#6366F1",
    backgroundColor: "rgba(99, 102, 241, 0.05)",
  },
  input: {
    flex: 1,
    backgroundColor: "transparent",
    height: 56,
    fontSize: 15,
  },
  loginButton: {
    backgroundColor: "#6366F1",
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  demoLink: {
    marginTop: 20,
    alignItems: "center",
  },
  demoLinkText: {
    color: "#94A3B8",
    fontSize: 13,
    textDecorationLine: "underline",
  },
  footer: {
    marginTop: 32,
    alignItems: "center",
    gap: 16,
  },
  switchButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  switchText: {
    color: "#E6EDF3",
    fontSize: 14,
    fontWeight: "600",
  },
  backButton: {
    paddingVertical: 8,
  },
  backText: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "500",
  },
  snackbar: {
    backgroundColor: "#1E293B",
    borderRadius: 12,
  },
  liHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
  },
  liHintText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 11,
  },
});
