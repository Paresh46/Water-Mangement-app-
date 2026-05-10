import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
import { COLORS, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import { 
  Truck, 
  LogOut, 
  PlusCircle, 
  Download, 
  ArrowRight,
  ShieldCheck,
  FileEdit
} from 'lucide-react-native';
import { useAuthStore } from '../../store/authStore';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { exportService } from '../../services/exportService';
import { GlassView } from '../../components/GlassView';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

export const DriverPlaceholderScreen = () => {
  const { user } = useAuthStore();
  const navigation = useNavigation<any>();
  const { t } = useTranslation();

  const handleLogout = async () => {
    const performSignOut = async () => {
      try {
        await useAuthStore.getState().signOut();
      } catch (e) {
        console.error('[DriverScreen] signOut failed:', e);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(t('driver.sign_out_return'))) {
        await performSignOut();
      }
    } else {
      Alert.alert(t('driver.sign_out'), t('driver.sign_out_confirm'), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('driver.sign_out'), style: 'destructive', onPress: performSignOut },
      ]);
    }
  };

  const handleExport = async () => {
    if (!user) return;
    const driverName = user.driver_name || user.name || 'Driver';
    await exportService.exportDriverExcel(user.driver_id || 'ALL', driverName);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#020617', '#0F172A']} style={StyleSheet.absoluteFill} />
      
      {/* 🏛️ HEADER SECTION */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'D'}</Text>
        </View>
        <View style={styles.welcomeInfo}>
          <Text style={styles.welcomeLabel}>{t('driver.welcome_back')}</Text>
          <Text style={styles.driverName}>{user?.driver_name || t('driver.tanker_driver')}</Text>
          <View style={styles.statusBadge}>
            <View style={styles.pulseDot} />
            <Text style={styles.statusText}>{t('driver.live_session')}</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>{t('driver.daily_operations')}</Text>
        
        {/* ➕ NEW ENTRY CARD */}
        <TouchableOpacity 
          style={styles.actionCard}
          onPress={() => navigation.navigate('DriverEntry')}
          activeOpacity={0.8}
        >
          <GlassView intensity={10} style={styles.cardGlass}>
            <View style={[styles.iconBox, { backgroundColor: '#3b82f620' }]}>
              <PlusCircle size={32} color="#3b82f6" />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>{t('driver.new_entry')}</Text>
              <Text style={styles.cardSub}>{t('driver.log_delivery_collection')}</Text>
            </View>
            <ArrowRight size={24} color="rgba(255,255,255,0.3)" />
          </GlassView>
        </TouchableOpacity>

        {/* 📊 EXPORT LOGS CARD */}
        <TouchableOpacity 
          style={styles.actionCard}
          onPress={handleExport}
          activeOpacity={0.8}
        >
          <GlassView intensity={10} style={styles.cardGlass}>
            <View style={[styles.iconBox, { backgroundColor: '#10b98120' }]}>
              <Download size={32} color="#10b981" />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>{t('driver.export_my_logs')}</Text>
              <Text style={styles.cardSub}>{t('driver.generate_excel_report')}</Text>
            </View>
            <ArrowRight size={24} color="rgba(255,255,255,0.3)" />
          </GlassView>
        </TouchableOpacity>

        {/* 🛡️ SECURITY CARD */}
        <GlassView intensity={5} style={styles.securityBanner}>
          <ShieldCheck size={16} color="rgba(255,255,255,0.4)" />
          <Text style={styles.securityText}>{t('driver.secure_enterprise_gateway')}</Text>
        </GlassView>

        {/* 🚪 LOGOUT BUTTON */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={20} color="#FFF" />
          <Text style={styles.logoutText}>{t('driver.sign_out')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 30,
    paddingTop: 60,
    gap: 20,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 24,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFF',
  },
  welcomeInfo: {
    flex: 1,
  },
  welcomeLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600',
  },
  driverName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFF',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
    gap: 6,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  statusText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#10B981',
    letterSpacing: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 2,
    marginBottom: 20,
    textTransform: 'uppercase',
  },
  actionCard: {
    marginBottom: 16,
    borderRadius: 24,
    overflow: 'hidden',
  },
  cardGlass: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFF',
  },
  cardSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 4,
    fontWeight: '600',
  },
  securityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 8,
    marginTop: 20,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  securityText: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.3)',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    gap: 10,
    paddingVertical: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
});

export default DriverPlaceholderScreen;
