import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { GlassView } from '../../components/GlassView';
import { AnimatedButton } from '../../components/AnimatedButton';
import { TextInput } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { useAuthStore } from '../../store/authStore';
import { Truck, ArrowLeft, IdCard } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from '../../components/LanguageToggle';

const { width } = Dimensions.get('window');

// ─── Dummy Driver Credentials ────────────────────────────────────────────────
const DUMMY_DRIVERS = [
  { driverId: 'DRV001', password: 'Drive@123', name: 'Ravi Sharma',   vehicle: 'GJ-01-TW-1001' },
  { driverId: 'DRV002', password: 'Drive@456', name: 'Manoj Verma',   vehicle: 'GJ-06-TW-2045' },
  { driverId: 'DRV003', password: 'Drive@789', name: 'Sunil Yadav',   vehicle: 'GJ-05-TW-3078' },
];

// ─── Ripple animation helper ──────────────────────────────────────────────────
const RippleCircle = ({ delay = 0, color = 'rgba(255,255,255,0.15)' }) => {
  const scale   = useSharedValue(0.5);
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    scale.value   = withDelay(delay, withRepeat(withTiming(3,   { duration: 4000, easing: Easing.linear }), -1));
    opacity.value = withDelay(delay, withRepeat(withTiming(0,   { duration: 4000, easing: Easing.linear }), -1));
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity:   opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.rippleCircle,
        { borderColor: color },
        animStyle,
      ]}
    />
  );
};

// ─── Driver Login Screen ──────────────────────────────────────────────────────
type NavProp = NativeStackNavigationProp<AuthStackParamList, 'DriverLogin'>;

export const DriverLoginScreen = () => {
  const navigation = useNavigation<NavProp>();
  const setAuth    = useAuthStore(state => state.setAuth);
  const { t } = useTranslation();

  const [driverId, setDriverId] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPass,  setShowPass] = React.useState(false);
  const [loading,  setLoading]  = React.useState(false);

  // Card entrance animation
  const cardTranslateY = useSharedValue(60);
  const cardOpacity    = useSharedValue(0);

  useEffect(() => {
    cardTranslateY.value = withDelay(100, withSpring(0,   { damping: 20, stiffness: 80 }));
    cardOpacity.value    = withDelay(100, withTiming(1,   { duration: 500 }));
  }, []);

  const cardAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: cardTranslateY.value }],
    opacity:   cardOpacity.value,
  }));

  // ─── Login handler ───────────────────────────────────────────────────────
  const handleLogin = async () => {
    if (!driverId.trim() || !password.trim()) {
      Alert.alert(t('auth.access_denied'), t('auth.enter_driver_id_password'));
      return;
    }

    setLoading(true);
    try {
      // Simulate network delay
      await new Promise(r => setTimeout(r, 800));

      const driver = DUMMY_DRIVERS.find(
        d => d.driverId === driverId.trim() && d.password === password.trim()
      );

      if (driver) {
        const mockUser = {
          id:      driver.driverId,
          name:    driver.name,
          role:    'driver',
          vehicle: driver.vehicle,
          email:   `${driver.driverId.toLowerCase()}@water.io`,
        };
        await setAuth('jwt_driver_session_token', mockUser);
      } else {
        Alert.alert(
          t('auth.auth_failure'),
          t('auth.invalid_driver_id_password'),
        );
      }
    } catch {
      Alert.alert(t('auth.system_error'), t('auth.service_unavailable'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Deep teal/green gradient — distinct from admin's slate */}
      <LinearGradient
        colors={['#0D4F3C', '#134E4A', '#0F2D27']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* Ripple background */}
        <View style={styles.rippleContainer}>
          <RippleCircle delay={0}    color="rgba(16,185,129,0.25)" />
          <RippleCircle delay={1300} color="rgba(16,185,129,0.15)" />
          <RippleCircle delay={2600} color="rgba(16,185,129,0.10)" />
        </View>

        {/* Back button */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color="rgba(255,255,255,0.85)" />
          <Text style={styles.backText}>{t('common.back')}</Text>
        </TouchableOpacity>

        <View style={styles.languageToggleWrapper}>
          <LanguageToggle />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.content}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconWrap}>
              <Truck size={32} color="#10B981" />
            </View>
            <Text style={styles.title}>{t('auth.driver_portal')}</Text>
            <Text style={styles.subtitle}>{t('auth.tanker_operator_access')}</Text>
          </View>

          {/* Glass card */}
          <Animated.View style={cardAnim}>
            <GlassView intensity={60} style={styles.glassCard}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.roleBadge}>
                  <IdCard size={12} color="#10B981" />
                  <Text style={styles.roleBadgeText}>{t('auth.driver_login').toUpperCase()}</Text>
                </View>
              </View>

              {/* Driver ID */}
              <TextInput
                label={t('auth.driver_id')}
                value={driverId}
                onChangeText={setDriverId}
                mode="outlined"
                style={styles.input}
                outlineColor="rgba(15,23,42,0.12)"
                activeOutlineColor="#10B981"
                textColor={COLORS.primary}
                autoCapitalize="characters"
                left={<TextInput.Icon icon="identifier" iconColor="#10B981" />}
              />

              {/* Password */}
              <TextInput
                label={t('auth.password')}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                mode="outlined"
                style={styles.input}
                outlineColor="rgba(15,23,42,0.12)"
                activeOutlineColor="#10B981"
                textColor={COLORS.primary}
                left={<TextInput.Icon icon="lock" iconColor="#10B981" />}
                right={
                  <TextInput.Icon
                    icon={showPass ? 'eye-off' : 'eye'}
                    iconColor={COLORS.textLight}
                    onPress={() => setShowPass(v => !v)}
                  />
                }
              />

              {/* Login button */}
              <AnimatedButton
                title={loading ? t('auth.verifying') : t('auth.unlock_driver_portal')}
                onPress={handleLogin}
                style={[styles.button, { backgroundColor: loading ? COLORS.textLight : '#10B981' }]}
                disabled={loading}
              />

              {/* Dummy credentials hint */}
              <View style={styles.hintContainer}>
                <Text style={styles.hintLabel}>🔑  {t('auth.demo_credentials').toUpperCase()}</Text>
                <View style={styles.credRow}>
                  <Text style={styles.credKey}>{t('auth.driver_id')}</Text>
                  <Text style={styles.credVal}>DRV001</Text>
                </View>
                <View style={styles.credRow}>
                  <Text style={styles.credKey}>{t('auth.password')}</Text>
                  <Text style={styles.credVal}>Drive@123</Text>
                </View>
                <View style={[styles.credRow, { marginTop: 6, opacity: 0.6 }]}>
                  <Text style={styles.credKey}>{t('auth.also_valid')}</Text>
                  <Text style={styles.credVal}>DRV002 / Drive@456</Text>
                </View>
              </View>
            </GlassView>
          </Animated.View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rippleContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rippleCircle: {
    position: 'absolute',
    width:  width * 0.85,
    height: width * 0.85,
    borderRadius: width * 0.425,
    borderWidth: 1,
  },
  backBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 36,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    zIndex: 50,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backText: {
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '700',
    fontSize: 14,
  },
  languageToggleWrapper: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 36,
    right: 20,
    zIndex: 50,
  },
  content: {
    width: '90%',
    maxWidth: 400,
    zIndex: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(16,185,129,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 4,
  },
  subtitle: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 6,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  glassCard: {
    width: '100%',
    padding: 24,
    backgroundColor: 'rgba(255,255,255,0.93)',
    borderRadius: BORDER_RADIUS.xl,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#10B98112',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#10B98130',
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#10B981',
    letterSpacing: 1,
  },
  input: {
    marginBottom: 14,
    backgroundColor: '#FFF',
  },
  button: {
    marginTop: 6,
    height: 54,
  },
  hintContainer: {
    marginTop: 20,
    padding: 14,
    backgroundColor: 'rgba(16,185,129,0.06)',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.15)',
    borderStyle: 'dashed',
  },
  hintLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#10B981',
    letterSpacing: 0.8,
    textAlign: 'center',
    marginBottom: 10,
  },
  credRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
  },
  credKey: {
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  credVal: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '900',
  },
});
