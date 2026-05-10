import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Dimensions,
  SafeAreaView
} from 'react-native';
import { 
  BarChart3, 
  Droplets, 
  Banknote, 
  Truck, 
  TrendingUp, 
  ChevronRight,
  Filter,
  User as UserIcon,
  Calendar
} from 'lucide-react-native';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { format, startOfDay, subDays, isSameDay } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from '../../components/LanguageToggle';

const { width } = Dimensions.get('window');

/**
 * 🎨 MODERN SaaS DESIGN TOKENS
 */
const THEME = {
  bg: '#020617',
  card: '#0B1220',
  primary: '#6366F1',
  secondary: '#10B981',
  textMain: '#FFFFFF',
  textSecondary: '#94A3B8',
  border: 'rgba(148, 163, 184, 0.15)',
  accent: 'rgba(99, 102, 241, 0.1)'
};

export const AnalyticsDashboard = () => {
  const { user } = useAuthStore();
  const { t } = useTranslation();
  const isAdmin = user?.role === 'admin' || user?.role === 'Super Admin' || user?.role === 'Admin';
  
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<any[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<string>('ALL');
  const [drivers, setDrivers] = useState<any[]>([]);

  // 📥 FETCH LOGS & DRIVERS
  const fetchData = async () => {
    try {
      // 1. Fetch Logs
      const { data: logData, error: logError } = await supabase
        .from('driver_entries')
        .select('*')
        .order('date', { ascending: false });

      if (logError) throw logError;
      setLogs(logData || []);

      // 2. Extract Unique Drivers for Admin Filter
      if (isAdmin) {
        const uniqueDrivers = Array.from(new Set(logData?.map(l => l.driver_name || l.driver_id)))
          .filter(Boolean)
          .map(name => ({ id: name, name: name }));
        setDrivers(uniqueDrivers);
      }
    } catch (err) {
      console.error('[Analytics] Fetch Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // ⚡ REAL-TIME SYNC
    const channel = supabase
      .channel('analytics-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'driver_entries' }, fetchData)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // 🔐 ROLE-BASED FILTERING
  const visibleLogs = logs.filter(log => {
    if (isAdmin) {
      return selectedDriver === 'ALL' || (log.driver_name === selectedDriver || log.driver_id === selectedDriver);
    }
    // Drivers only see their own logs (matching by name or ID)
    const userId = user?.driver_id || user?.id;
    const userName = user?.driver_name || user?.name;
    return log.driver_id === userId || log.driver_name === userName;
  });

  // 🧮 ANALYTICS CALCULATIONS
  const totalWater = visibleLogs.reduce((sum, l) => sum + (Number(l.water) || 0), 0);
  const totalCash = visibleLogs.reduce((sum, l) => sum + (Number(l.cash_recharge) || 0), 0);
  const totalTrips = visibleLogs.length;

  // 📅 DAILY TREND (Last 7 Days)
  const last7Days = [...Array(7)].map((_, i) => subDays(startOfDay(new Date()), i)).reverse();
  const dailyTrends = last7Days.map(date => {
    const dayLogs = visibleLogs.filter(l => isSameDay(new Date(l.date), date));
    return {
      date: format(date, 'EEE'),
      water: dayLogs.reduce((sum, l) => sum + (Number(l.water) || 0), 0),
      cash: dayLogs.reduce((sum, l) => sum + (Number(l.cash_recharge) || 0), 0),
    };
  });

  const StatCard = ({ title, value, icon: Icon, color, subtext }: any) => (
    <View style={styles.statCard}>
      <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
        <Icon size={22} color={color} />
      </View>
      <View>
        <Text style={styles.statLabel}>{title.toUpperCase()}</Text>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statSubtext}>{subtext}</Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator color={THEME.primary} size="large" />
        <Text style={styles.loadingText}>{t('analytics.syncing_global_analytics')}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* 👑 HEADER & ROLE INFO */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{isAdmin ? t('analytics.enterprise_insight') : t('analytics.my_performance')}</Text>
            <Text style={styles.subtitle}>
              {isAdmin 
                ? t('analytics.monitoring_active_operators', { count: drivers.length }) 
                : t('analytics.personalized_daily_analytics')}
            </Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{isAdmin ? t('common.admin') : t('common.operator')}</Text>
            </View>
            <View style={{ marginLeft: 12 }}>
              <LanguageToggle />
            </View>
          </View>
        </View>

        {/* 🎯 ADMIN DRIVER SWITCHER */}
        {isAdmin && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            <TouchableOpacity 
              onPress={() => setSelectedDriver('ALL')}
              style={[styles.filterTag, selectedDriver === 'ALL' && styles.activeTag]}
            >
              <Text style={[styles.tagText, selectedDriver === 'ALL' && styles.activeTagText]}>{t('analytics.all_drivers')}</Text>
            </TouchableOpacity>
            {drivers.map(d => (
              <TouchableOpacity 
                key={d.id}
                onPress={() => setSelectedDriver(d.id)}
                style={[styles.filterTag, selectedDriver === d.id && styles.activeTag]}
              >
                <UserIcon size={14} color={selectedDriver === d.id ? '#FFF' : THEME.textSecondary} style={{ marginRight: 6 }} />
                <Text style={[styles.tagText, selectedDriver === d.id && styles.activeTagText]}>{d.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* 📊 KEY PERFORMANCE INDICATORS */}
        <View style={styles.statsGrid}>
          <StatCard 
            title={t('dashboard.total_volume')} 
            value={`${totalWater.toLocaleString()}L`} 
            icon={Droplets} 
            color="#38BDF8" 
            subtext={t('analytics.net_volume_distributed')}
          />
          <StatCard 
            title={t('dashboard.total_revenue')} 
            value={`₹${totalCash.toLocaleString()}`} 
            icon={Banknote} 
            color={THEME.secondary} 
            subtext={t('analytics.gross_cash_collection')}
          />
          <StatCard 
            title="Total Trips" 
            value={totalTrips} 
            icon={Truck} 
            color={THEME.primary} 
            subtext={t('analytics.successful_deliveries')}
          />
        </View>

        {/* 📅 DAILY PERFORMANCE TRENDS */}
        <View style={styles.sectionHeader}>
          <TrendingUp size={18} color={THEME.primary} />
          <Text style={styles.sectionTitle}>{t('analytics.seven_day_trend')}</Text>
        </View>

        <View style={styles.chartContainer}>
          {dailyTrends.map((day, i) => (
            <View key={i} style={styles.chartColumn}>
              <View style={styles.barContainer}>
                <View 
                  style={[
                    styles.bar, 
                    { height: Math.min((day.water / (totalWater || 1)) * 300 + 10, 150) }
                  ]} 
                />
              </View>
              <Text style={styles.chartLabel}>{day.date}</Text>
            </View>
          ))}
        </View>

        {/* 🏙️ RECENT HUB LOGS */}
        <View style={styles.sectionHeader}>
          <Calendar size={18} color={THEME.primary} />
          <Text style={styles.sectionTitle}>{t('analytics.recent_cloud_synced_logs')}</Text>
        </View>

        {visibleLogs.slice(0, 5).map((log, i) => (
          <View key={log.id} style={styles.logCard}>
            <View style={styles.logInfo}>
              <Text style={styles.logCity}>{log.city}</Text>
              <Text style={styles.logMeta}>{format(new Date(log.date), 'MMM dd, yyyy')}</Text>
            </View>
            <View style={styles.logValues}>
              <Text style={styles.logWater}>{log.water}L</Text>
              <Text style={styles.logCash}>₹{log.cash_recharge}</Text>
            </View>
          </View>
        ))}

        {visibleLogs.length === 0 && (
          <View style={styles.emptyBox}>
            <BarChart3 size={48} color={THEME.border} />
            <Text style={styles.emptyText}>{t('analytics.no_data_available')}</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  center: { justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 20, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, marginTop: 10 },
  title: { fontSize: 26, fontWeight: '900', color: THEME.textMain, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: THEME.textSecondary, fontWeight: '500', marginTop: 2 },
  roleBadge: { backgroundColor: THEME.accent, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: THEME.primary },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleText: { color: THEME.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  loadingText: { marginTop: 16, color: THEME.textSecondary, fontWeight: '600' },
  filterScroll: { marginBottom: 24 },
  filterTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.card, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, marginRight: 10, borderWidth: 1, borderColor: THEME.border },
  activeTag: { backgroundColor: THEME.primary, borderColor: THEME.primary },
  tagText: { color: THEME.textSecondary, fontSize: 12, fontWeight: '700' },
  activeTagText: { color: '#FFF' },
  statsGrid: { gap: 12, marginBottom: 32 },
  statCard: { backgroundColor: THEME.card, borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16, borderWidth: 1, borderColor: THEME.border },
  iconContainer: { width: 52, height: 52, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  statLabel: { fontSize: 10, color: THEME.textSecondary, fontWeight: '800', letterSpacing: 1.2 },
  statValue: { fontSize: 24, color: THEME.textMain, fontWeight: '900', marginVertical: 2 },
  statSubtext: { fontSize: 11, color: THEME.textSecondary, fontWeight: '500' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16, marginTop: 8 },
  sectionTitle: { fontSize: 12, color: THEME.textSecondary, fontWeight: '800', letterSpacing: 1.5 },
  chartContainer: { backgroundColor: THEME.card, borderRadius: 24, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 220, marginBottom: 32, borderWidth: 1, borderColor: THEME.border },
  chartColumn: { alignItems: 'center', gap: 12 },
  barContainer: { height: 150, width: 30, justifyContent: 'flex-end', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 8 },
  bar: { width: '100%', backgroundColor: THEME.primary, borderRadius: 6, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  chartLabel: { fontSize: 10, color: THEME.textSecondary, fontWeight: '700' },
  logCard: { backgroundColor: THEME.card, borderRadius: 16, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: THEME.border },
  logInfo: { gap: 4 },
  logCity: { color: THEME.textMain, fontSize: 15, fontWeight: '700' },
  logMeta: { color: THEME.textSecondary, fontSize: 11, fontWeight: '500' },
  logValues: { alignItems: 'flex-end', gap: 4 },
  logWater: { color: THEME.primary, fontSize: 15, fontWeight: '800' },
  logCash: { color: THEME.secondary, fontSize: 15, fontWeight: '800' },
  emptyBox: { alignItems: 'center', marginTop: 40, opacity: 0.5 },
  emptyText: { color: THEME.textSecondary, fontSize: 14, fontWeight: '600', marginTop: 12 }
});
