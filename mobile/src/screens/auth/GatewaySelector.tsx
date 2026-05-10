import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Pressable,
  Animated,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from '../../components/LanguageToggle';

/**
 * 🎨 ChoiceCard: SaaS Interactive Node
 */
const ChoiceCard = ({ title, subtitle, icon, colors, onPress }: any) => {
  const scale = new Animated.Value(1);

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 1.03,
      useNativeDriver: true,
      tension: 40,
      friction: 3
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 40,
      friction: 3
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable 
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        style={styles.cardContainer}
      >
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardGradient}
        >
          <View style={styles.glassOverlay} />
          
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name={icon} size={32} color="#FFF" />
          </View>

          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardSubtitle}>{subtitle}</Text>
          </View>

          <View style={styles.arrowCircle}>
            <MaterialCommunityIcons name="chevron-right" size={18} color="rgba(255,255,255,0.8)" />
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
};

export const GatewaySelector = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.languageToggleWrapper}>
        <LanguageToggle />
      </View>
      {/* 🌌 DEEP SPACE BACKGROUND */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: '#020617' }]} />
      
      {/* Soft Glow Elements */}
      <View style={[styles.glow, { top: -50, left: -50, backgroundColor: '#4F46E530' }]} />
      <View style={[styles.glow, { bottom: -50, right: -50, backgroundColor: '#10B98120' }]} />

      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={styles.header}>
          <Text style={styles.brandText}>{t('auth.login_title')}</Text>
          <Text style={styles.headerSubtitle}>{t('auth.enterprise_logistics_gateway')}</Text>
        </View>

        <View style={styles.choices}>
          <ChoiceCard 
            title={t('auth.system_admin')}
            subtitle={t('auth.centralized_fleet_control')}
            icon="shield-account"
            colors={['#4F46E5', '#7C3AED']}
            onPress={() => navigation.navigate('Login')}
          />

          <View style={styles.divider}>
            <View style={styles.line} />
            <Text style={styles.orText}>──────  {t('auth.or')}  ──────</Text>
            <View style={styles.line} />
          </View>

          <ChoiceCard 
            title={t('investor.local_investor_portal')}
            subtitle={t('auth.local_investor_portal_desc')}
            icon="account-tie"
            colors={['#D97706', '#F59E0B']}
            onPress={() => navigation.navigate('Login')}
          />

          <View style={styles.divider}>
            <View style={styles.line} />
            <Text style={styles.orText}>──────  {t('auth.or')}  ──────</Text>
            <View style={styles.line} />
          </View>

          <ChoiceCard 
            title={t('investor.driver_manager_portal')}
            subtitle={t('auth.driver_manager_portal_desc')}
            icon="clipboard-account"
            colors={['#7C3AED', '#8B5CF6']}
            onPress={() => navigation.navigate('Login')}
          />

          <View style={styles.divider}>
            <View style={styles.line} />
            <Text style={styles.orText}>──────  {t('auth.or')}  ──────</Text>
            <View style={styles.line} />
          </View>

          <ChoiceCard 
            title={t('auth.driver_login').toUpperCase()}
            subtitle={t('auth.driver_portal_desc')}
            icon="truck-delivery"
            colors={['#059669', '#10B981']}
            onPress={() => navigation.navigate('DriverLogin')}
          />
        </View>

        <View style={styles.footer}>
          <View style={styles.footerBadge}>
            <MaterialCommunityIcons name="shield-check" size={12} color="#475569" />
            <Text style={styles.footerText}>{t('auth.secured_enterprise_access')}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  languageToggleWrapper: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 20,
    zIndex: 100,
  },
  glow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.4,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  brandText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#E5E7EB',
    letterSpacing: 6,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '700',
    marginTop: 10,
    letterSpacing: 3,
  },
  choices: {
    gap: 16,
  },
  cardContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  cardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cardInfo: {
    flex: 1,
    marginLeft: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#E0E7FF',
    opacity: 0.7,
    marginTop: 4,
    fontWeight: '500',
  },
  arrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    justifyContent: 'center',
  },
  line: {
    flex: 1,
    height: 0, // Hidden as we use the styled text divider
  },
  orText: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 3,
  },
  footer: {
    marginTop: 80,
    alignItems: 'center',
  },
  footerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.1)',
    gap: 8,
  },
  footerText: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '800',
    letterSpacing: 2,
  },
});
