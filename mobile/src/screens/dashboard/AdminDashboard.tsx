import React, { useState, useEffect, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Dimensions, 
  TouchableOpacity, 
  Animated, 
  Platform,
  StatusBar,
  SafeAreaView
} from 'react-native';
import { 
  Users, 
  MapPin, 
  Truck, 
  Droplets, 
  ChevronRight,
  TrendingUp,
  Bell,
  RefreshCw,
  Activity as ActivityIcon,
  Calendar,
  LayoutGrid,
  FileText,
  Download,
  ShieldCheck,
  Cpu
} from 'lucide-react-native';
import { supabase } from '../../config/supabase';
import { Linking, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../store/authStore';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/reduxStore';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { Avatar } from 'react-native-paper';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from '../../components/LanguageToggle';

const { width } = Dimensions.get('window');

/**
 * 🍱 THEME TOKENS: ENTERPRISE DARK
 */
const THEME = {
  bg: '#020617',
  card: '#0B1220',
  primary: '#6366F1',
  secondary: '#10B981',
  accent: '#F59E0B',
  border: 'rgba(255, 255, 255, 0.05)',
  textMain: '#F1F5F9',
  textDim: '#94A3B8'
};

const KpiNode = ({ title, value, icon: Icon, color, trend }: any) => (
  <TouchableOpacity style={styles.kpiNode} activeOpacity={0.7}>
    <View style={styles.kpiHeader}>
      <View style={[styles.kpiIconBox, { backgroundColor: color + '15' }]}>
        <Icon size={18} color={color} />
      </View>
      {trend && (
        <View style={styles.trendTag}>
          <TrendingUp size={10} color={THEME.secondary} />
          <Text style={styles.trendText}>{trend}</Text>
        </View>
      )}
    </View>
    <Text style={styles.kpiValue}>{value}</Text>
    <Text style={styles.kpiLabel}>{title.toUpperCase()}</Text>
  </TouchableOpacity>
);

export const AdminDashboard = () => {
  const user = useAuthStore(state => state.user);
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { investors } = useSelector((state: RootState) => state.investors);
  const { cities } = useSelector((state: RootState) => state.cities);
  
  const pulseAnim = useMemo(() => new Animated.Value(1), []);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
    return () => clearInterval(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* 👑 MISSION CONTROL HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity 
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            style={styles.profileBtn}
          >
            <Avatar.Text 
              size={42} 
              label={user?.name?.[0] || 'A'} 
              style={styles.avatar}
              labelStyle={styles.avatarLabel}
            />
            <View style={styles.activeStatus} />
          </TouchableOpacity>
          <View style={styles.brandBox}>
            <Text style={styles.brandTitle}>{t('navigation.control_center').toUpperCase()}</Text>
            <View style={styles.statusRow}>
              <Animated.View style={[styles.statusDot, { opacity: pulseAnim }]} />
              <Text style={styles.statusText}>{t('dashboard.system_nominal')}</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.notifBtn}>
            <Bell size={20} color={THEME.textDim} />
            <View style={styles.badge} />
          </TouchableOpacity>
          <View style={{ marginLeft: 12 }}>
            <LanguageToggle />
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* 📅 REAL-TIME TELEMETRY BAR */}
        <View style={styles.telemetryBar}>
          <View style={styles.telemetryItem}>
            <Calendar size={12} color={THEME.textDim} />
            <Text style={styles.telemetryText}>{format(currentTime, 'EEE, MMM dd • HH:mm:ss')}</Text>
          </View>
          <View style={styles.telemetryItem}>
            <Cpu size={12} color={THEME.secondary} />
            <Text style={[styles.telemetryText, { color: THEME.secondary }]}>{t('dashboard.cloud_sync_active')}</Text>
          </View>
        </View>

        {/* 🌊 HERO DATA NODE */}
        <LinearGradient 
          colors={['#4F46E5', '#7C3AED']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1 }}
          style={styles.heroNode}
        >
          <View style={styles.heroHeader}>
            <View>
              <Text style={styles.heroLabel}>{t('dashboard.net_distribution_volume')}</Text>
              <Text style={styles.heroValue}>1,284,502 <Text style={styles.heroUnit}>{t('dashboard.liters')}</Text></Text>
            </View>
            <View style={styles.heroIconBox}>
              <Droplets size={24} color="#FFF" />
            </View>
          </View>
          
          <View style={styles.heroGrid}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>{t('navigation.network_hubs').toUpperCase()}</Text>
              <Text style={styles.heroStatValue}>{cities.length} {t('dashboard.operational')}</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>{t('dashboard.efficiency').toUpperCase()}</Text>
              <Text style={styles.heroStatValue}>98.4% {t('dashboard.efficiency')}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* 🎛️ KPI COMMAND GRID */}
        <View style={styles.kpiGrid}>
          <KpiNode 
            title={t('navigation.distributors')} 
            value={investors.length.toString()} 
            icon={Users} 
            color={THEME.primary} 
            trend="+12%" 
          />
          <KpiNode 
            title={t('dashboard.fleet_units')} 
            value="156" 
            icon={Truck} 
            color={THEME.accent} 
            trend="Live" 
          />
          <KpiNode 
            title={t('navigation.network_hubs')} 
            value={cities.length.toString()} 
            icon={MapPin} 
            color={THEME.secondary} 
            trend="+2" 
          />
          <KpiNode 
            title={t('dashboard.system_load')} 
            value="24%" 
            icon={Cpu} 
            color="#EC4899" 
          />
        </View>

        {/* 📈 OPERATIONAL LOGS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('dashboard.system_activity_log')}</Text>
          <TouchableOpacity style={styles.exportLink}>
            <Download size={14} color={THEME.primary} />
            <Text style={styles.exportLinkText}>{t('dashboard.generate_excel')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.logContainer}>
          <ActivityRow 
            title={t('dashboard.investor_authorized')} 
            desc="Suresh Patel verified for Surat Hub" 
            time="12m ago" 
            icon={ShieldCheck} 
            color={THEME.secondary}
          />
          <ActivityRow 
            title={t('dashboard.fleet_deployment')} 
            desc="Tanker #452 synced to Ahmedabad" 
            time="45m ago" 
            icon={Truck} 
            color={THEME.accent}
          />
          <ActivityRow 
            title={t('dashboard.protocol_update')} 
            desc="Network encryption protocols refreshed" 
            time="1h ago" 
            icon={Cpu} 
            color={THEME.primary}
          />
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const ActivityRow = ({ title, desc, time, icon: Icon, color }: any) => (
  <View style={styles.logRow}>
    <View style={[styles.logIconBox, { backgroundColor: color + '10' }]}>
      <Icon size={16} color={color} />
    </View>
    <View style={styles.logContent}>
      <Text style={styles.logTitle}>{title}</Text>
      <Text style={styles.logDesc}>{desc}</Text>
    </View>
    <Text style={styles.logTime}>{time}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: THEME.border
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  profileBtn: { position: 'relative', marginRight: 16 },
  avatar: { backgroundColor: THEME.primary },
  avatarLabel: { color: '#FFF', fontWeight: '900' },
  activeStatus: { 
    position: 'absolute', 
    bottom: 0, 
    right: 0, 
    width: 12, 
    height: 12, 
    borderRadius: 6, 
    backgroundColor: THEME.secondary, 
    borderWidth: 2, 
    borderColor: THEME.bg 
  },
  brandBox: { gap: 2 },
  brandTitle: { fontSize: 11, fontWeight: '900', color: THEME.textDim, letterSpacing: 2 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: THEME.secondary },
  statusText: { fontSize: 10, fontWeight: '800', color: THEME.secondary, letterSpacing: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  notifBtn: { 
    width: 40, 
    height: 40, 
    borderRadius: 12, 
    backgroundColor: THEME.card, 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: THEME.border 
  },
  badge: { 
    position: 'absolute', 
    top: 10, 
    right: 10, 
    width: 6, 
    height: 6, 
    borderRadius: 3, 
    backgroundColor: '#EF4444' 
  },
  scrollContent: { padding: 20 },
  telemetryBar: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 24,
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border
  },
  telemetryItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  telemetryText: { fontSize: 10, fontWeight: '700', color: THEME.textDim, letterSpacing: 0.5 },
  heroNode: { borderRadius: 24, padding: 24, marginBottom: 24 },
  heroHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  heroLabel: { fontSize: 10, color: 'rgba(255,255,255,0.6)', fontWeight: '800', letterSpacing: 1.5 },
  heroValue: { fontSize: 32, fontWeight: '900', color: '#FFF', marginTop: 4 },
  heroUnit: { fontSize: 14, fontWeight: '500', opacity: 0.8 },
  heroIconBox: { width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  heroGrid: { flexDirection: 'row', gap: 32, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  heroStatLabel: { fontSize: 8, color: 'rgba(255,255,255,0.5)', fontWeight: '900', letterSpacing: 1 },
  heroStatValue: { fontSize: 14, color: '#FFF', fontWeight: '700', marginTop: 2 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 32 },
  kpiNode: { 
    width: (width - 52) / 2, 
    backgroundColor: THEME.card, 
    borderRadius: 20, 
    padding: 18, 
    borderWidth: 1, 
    borderColor: THEME.border 
  },
  kpiHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  kpiIconBox: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  kpiValue: { fontSize: 22, fontWeight: '900', color: THEME.textMain },
  kpiLabel: { fontSize: 9, fontWeight: '800', color: THEME.textDim, marginTop: 4, letterSpacing: 1 },
  trendTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(16, 185, 129, 0.1)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  trendText: { fontSize: 9, color: THEME.secondary, fontWeight: '900', marginLeft: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 11, fontWeight: '900', color: THEME.textDim, letterSpacing: 2 },
  exportLink: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  exportLinkText: { fontSize: 10, fontWeight: '800', color: THEME.primary, letterSpacing: 1 },
  logContainer: { backgroundColor: THEME.card, borderRadius: 24, padding: 12, borderWidth: 1, borderColor: THEME.border },
  logRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderColor: 'rgba(255,255,255,0.03)' },
  logIconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  logContent: { flex: 1 },
  logTitle: { fontSize: 13, fontWeight: '700', color: THEME.textMain },
  logDesc: { fontSize: 11, color: THEME.textDim, marginTop: 2 },
  logTime: { fontSize: 10, fontWeight: '700', color: THEME.textDim }
});
