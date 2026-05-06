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

/**
 * 🚀 WORLD-CLASS LOGIN UI
 * Optimized for Premium SaaS aesthetics.
 */
export const LoginScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { signIn } = useAuthStore();
  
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
      setSnackbar({ visible: true, message: 'Please enter your credentials' });
      return;
    }

    setLoading(true);
    try {
      await signIn(email, password);
    } catch (err: any) {
      setSnackbar({ 
        visible: true, 
        message: err.message === 'Invalid login credentials' 
          ? 'Access Denied: Invalid Credentials' 
          : 'Connection Error'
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
            <Text style={styles.mainTitle}>Water Management</Text>
            <Text style={styles.mainSubtitle}>Secure access to your dashboard</Text>
          </View>

          {/* Login Card */}
          <View style={styles.card}>
            <Text style={styles.helperText}>Use your assigned credentials</Text>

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
                  placeholder="Email Address"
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
                  placeholder="Secure Password"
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
                  <Text style={styles.buttonText}>Sign In</Text>
                )}
              </Pressable>
            </View>

            {/* Demo Helper */}
            <TouchableOpacity 
              style={styles.demoLink}
              onPress={handleDemoFill}
            >
              <Text style={styles.demoLinkText}>Use Demo Credentials</Text>
            </TouchableOpacity>
          </View>

          {/* Footer Navigation */}
          <View style={styles.footer}>
            <TouchableOpacity 
              style={styles.switchButton}
              onPress={() => navigation.navigate('DriverLogin')}
            >
              <Text style={styles.switchText}>Need Driver Access?</Text>
              <MaterialCommunityIcons name="arrow-right" size={16} color="#6366F1" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.navigate('GatewaySelector' as any)}
            >
              <Text style={styles.backText}>Return to Portal Selection</Text>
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
});
