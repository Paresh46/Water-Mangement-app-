import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, Dimensions, Alert } from 'react-native';
import { TextInput, Button, Card, HelperText, Text, ActivityIndicator } from 'react-native-paper';
import { adminAuth } from '../utils/adminAuth';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { useAuthStore } from '../store/authStore';

const { width } = Dimensions.get('window');

import { useTranslation } from 'react-i18next';
import { LanguageToggle } from '../components/LanguageToggle';

const AdminLogin = () => {
  const { t } = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const setAuth = useAuthStore(state => state.setAuth);

  const handleLogin = async () => {
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      setError(t('auth.enter_both'));
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await adminAuth.login(trimmedUsername, trimmedPassword);
      if (result.success) {
        // Integrate with existing auth system to unlock the app
        await setAuth('admin-session-token', { 
          name: 'Harishj', 
          email: 'admin@water.com',
          role: 'admin' 
        });
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(t('common.error'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isButtonDisabled = !username || !password || loading;

  return (
    <View style={styles.container}>
      <View style={styles.languageToggleWrapper}>
        <LanguageToggle />
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <Card style={styles.card} elevation={4}>
          <Card.Content>
            <Text style={styles.title}>{t('auth.system_locked')}</Text>
            <Text style={styles.subtitle}>{t('auth.admin_auth_required')}</Text>

            <TextInput
              label={t('auth.username')}
              value={username}
              onChangeText={setUsername}
              mode="outlined"
              style={styles.input}
              outlineColor="rgba(0,0,0,0.1)"
              activeOutlineColor={COLORS.primary}
              autoCapitalize="none"
              disabled={loading}
              left={<TextInput.Icon icon="account" iconColor={COLORS.primary} />}
            />

            <TextInput
              label={t('auth.password')}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              mode="outlined"
              style={styles.input}
              outlineColor="rgba(0,0,0,0.1)"
              activeOutlineColor={COLORS.primary}
              disabled={loading}
              left={<TextInput.Icon icon="lock" iconColor={COLORS.primary} />}
              right={
                <TextInput.Icon 
                  icon={showPassword ? "eye-off" : "eye"} 
                  onPress={() => setShowPassword(!showPassword)}
                  iconColor={COLORS.textLight}
                />
              }
            />

            <HelperText type="error" visible={!!error} style={styles.errorText}>
              {error}
            </HelperText>

            {/* Demo Credentials Display (ONLY HERE) */}
            <View style={styles.testCredsContainer}>
              <Text style={styles.testCredsText}>
                {t('auth.demo_credentials')}
              </Text>
              <Text style={styles.testCredsValues}>
                {t('auth.username')}: <Text style={{fontWeight: 'bold'}}>Harishj</Text>
              </Text>
              <Text style={styles.testCredsValues}>
                {t('auth.password')}: <Text style={{fontWeight: 'bold'}}>Water@123</Text>
              </Text>
            </View>

            <View style={styles.buttonContainer}>
              {loading ? (
                <ActivityIndicator animating={true} color={COLORS.primary} style={styles.loader} />
              ) : (
                <Button
                  mode="contained"
                  onPress={handleLogin}
                  disabled={isButtonDisabled}
                  style={[styles.button, isButtonDisabled && styles.buttonDisabled]}
                  contentStyle={styles.buttonContent}
                  buttonColor={COLORS.primary}
                >
                  {t('auth.sign_in')}
                </Button>
              )}
            </View>
          </Card.Content>
        </Card>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageToggleWrapper: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 20,
    zIndex: 100,
  },
  keyboardView: {
    width: '100%',
    alignItems: 'center',
  },
  card: {
    width: width * 0.9,
    maxWidth: 400,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.md,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  input: {
    marginBottom: SPACING.xs,
    backgroundColor: COLORS.surface,
  },
  errorText: {
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  testCredsContainer: {
    backgroundColor: 'rgba(0,0,0,0.03)',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    borderStyle: 'dashed',
  },
  testCredsText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  testCredsValues: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  buttonContainer: {
    marginTop: SPACING.sm,
    height: 50,
    justifyContent: 'center',
  },
  button: {
    borderRadius: BORDER_RADIUS.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonContent: {
    height: 48,
  },
  loader: {
    marginVertical: SPACING.sm,
  },
});

export default AdminLogin;
