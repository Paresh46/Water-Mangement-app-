import React, { useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, SafeAreaView, Animated, Platform, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Droplets, Truck, MapPin, LogOut, PlusCircle, Users,
  TrendingUp, ShieldCheck, ChevronRight, Cpu, FileEdit, ClipboardList, Car
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/reduxStore';
import { fetchDriversForInvestor } from '../../store/localInvestorSlice';
import { useTranslation } from 'react-i18next';

const THEME = {
  bg: '#020617',
  card: '#0B1220',
  primary: '#6366F1',
  secondary: '#10B981',
  accent: '#F59E0B',
  border: 'rgba(255,255,255,0.06)',
  textMain: '#F1F5F9',
  textDim: '#94A3B8',
};

export const LocalInvestorPortal = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();
  const { user, localInvestorData, signOut } = useAuthStore();
  const { drivers, driverLoading } = useSelector((s: RootState) => s.localInvestors);

  const pulseAnim = useMemo(() => new Animated.Value(1), []);

  useEffect(() => {
    if (localInvestorData?.id) {
      dispatch(fetchDriversForInvestor(localInvestorData.id));
    }

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, [localInvestorData?.id]);

  const handleLogout = async () => {
    const doLogout = async () => {
      try { await signOut(); } catch (e) { console.error(e); }
    };
    if (Platform.OS === 'web') {
      if (window.confirm(t('investor.sign_out_portal_confirm'))) await doLogout();
    } else {
      Alert.alert(t('driver.sign_out'), t('investor.leave_portal_confirm'), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('driver.sign_out'), style: 'destructive', onPress: doLogout },
      ]);
    }
  };

  const activeDrivers = drivers.filter(d => d.status === 'Active');
  const totalLiters = drivers.reduce((sum, d) => sum + (d.liters_per_day || 0), 0);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#020617', '#0F172A']} style={StyleSheet.absoluteFill} />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatarBox}>
            <Text style={styles.avatarText}>{localInvestorData?.full_name?.[0] || 'L'}</Text>
            <View style={styles.onlineDot} />
          </View>
          <View>
            <Text style={styles.greeting}>{t('investor.local_investor_portal')}</Text>
            <Text style={styles.investorName}>{localInvestorData?.full_name || t('investor.investor')}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <LogOut size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* STATUS BAR */}
        <View style={styles.statusBar}>
          <View style={styles.statusItem}>
            <MapPin size={12} color={THEME.textDim} />
            <Text style={styles.statusText}>{localInvestorData?.city || t('investor.na')}</Text>
          </View>
          <View style={styles.statusItem}>
            <Animated.View style={[styles.statusDot, { opacity: pulseAnim }]} />
            <Text style={[styles.statusText, { color: THEME.secondary }]}>{t('driver.live_session')}</Text>
          </View>
          <View style={styles.statusItem}>
            <ShieldCheck size={12} color={THEME.secondary} />
            <Text style={styles.statusText}>{localInvestorData?.login_id}</Text>
          </View>
        </View>

        {/* HERO CARD */}
        <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View>
              <Text style={styles.heroLabel}>{t('investor.total_daily_distribution')}</Text>
              <Text style={styles.heroValue}>
                {totalLiters.toLocaleString()}
                <Text style={styles.heroUnit}>{t('investor.liters_per_day_unit')}</Text>
              </Text>
            </View>
            <View style={styles.heroIconBox}>
              <Droplets size={28} color="#FFF" />
            </View>
          </View>
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>{t('investor.active_drivers')}</Text>
              <Text style={styles.heroStatValue}>{activeDrivers.length}</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>{t('investor.total_drivers')}</Text>
              <Text style={styles.heroStatValue}>{drivers.length}</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>{t('investor.coverage_area')}</Text>
              <Text style={styles.heroStatValue}>{localInvestorData?.city}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* QUICK ACTIONS */}
        <Text style={styles.sectionLabel}>{t('investor.quick_actions')}</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('DriverManager', {
              investorId: localInvestorData?.id,
              investorName: localInvestorData?.full_name,
            })}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#3B82F620', '#3B82F610']} style={styles.actionGradient}>
              <View style={[styles.actionIcon, { backgroundColor: '#3B82F620' }]}>
                <Truck size={24} color="#3B82F6" />
              </View>
              <Text style={styles.actionTitle}>{t('investor.driver_manager')}</Text>
              <Text style={styles.actionSub}>{t('investor.manage_your_drivers')}</Text>
              <ChevronRight size={16} color="rgba(255,255,255,0.3)" style={{ alignSelf: 'flex-end' }} />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionCard} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('OrderManager')}
          >
            <LinearGradient colors={['#F59E0B20', '#F59E0B10']} style={styles.actionGradient}>
              <View style={[styles.actionIcon, { backgroundColor: '#F59E0B20' }]}>
                <FileEdit size={24} color="#F59E0B" />
              </View>
              <Text style={styles.actionTitle}>{t('investor.orders')}</Text>
              <Text style={styles.actionSub}>{t('investor.review_requests')}</Text>
              <ChevronRight size={16} color="rgba(255,255,255,0.3)" style={{ alignSelf: 'flex-end' }} />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity 
            style={styles.actionCard} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('LocalInvestorDriverManagers' as any)}
          >
            <LinearGradient colors={['#10B98120', '#10B98110']} style={styles.actionGradient}>
              <View style={[styles.actionIcon, { backgroundColor: '#10B98120' }]}>
                <ClipboardList size={24} color="#10B981" />
              </View>
              <Text style={styles.actionTitle}>{t('investor.driver_managers')}</Text>
              <Text style={styles.actionSub}>{t('investor.create_dispatchers')}</Text>
              <ChevronRight size={16} color="rgba(255,255,255,0.3)" style={{ alignSelf: 'flex-end' }} />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* DRIVER LIST PREVIEW */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionLabel}>{t('investor.my_drivers')}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('DriverManager', {
            investorId: localInvestorData?.id,
            investorName: localInvestorData?.full_name,
          })}>
            <Text style={styles.seeAll}>{t('investor.see_all')}</Text>
          </TouchableOpacity>
        </View>

        {driverLoading && (
          <View style={styles.emptyCard}>
            <Cpu size={20} color={THEME.textDim} />
            <Text style={styles.emptyText}>{t('investor.loading_drivers')}</Text>
          </View>
        )}

        {!driverLoading && drivers.length === 0 && (
          <View style={styles.emptyCard}>
            <Users size={32} color={THEME.textDim} strokeWidth={1.5} />
            <Text style={styles.emptyText}>{t('investor.no_drivers_yet')}</Text>
            <Text style={styles.emptySub}>{t('investor.tap_driver_manager_to_add')}</Text>
          </View>
        )}

        {!driverLoading && drivers.slice(0, 3).map((driver) => (
          <View key={driver.id} style={styles.driverCard}>
            <View style={styles.driverAvatar}>
              <Text style={styles.driverAvatarText}>{driver.driver_name[0]}</Text>
            </View>
            <View style={styles.driverInfo}>
              <Text style={styles.driverName}>{driver.driver_name}</Text>
              <View style={styles.driverMeta}>
                <MapPin size={11} color={THEME.textDim} />
                <Text style={styles.driverMetaText}>{driver.area}</Text>
                <Droplets size={11} color={THEME.secondary} />
                <Text style={[styles.driverMetaText, { color: THEME.secondary }]}>
                  {driver.liters_per_day}{t('investor.liters_per_day_unit')}
                </Text>
              </View>
            </View>
            <View style={[
              styles.driverStatus,
              { backgroundColor: driver.status === 'Active' ? '#10B98120' : '#EF444420' }
            ]}>
              <Text style={[
                styles.driverStatusText,
                { color: driver.status === 'Active' ? THEME.secondary : '#EF4444' }
              ]}>
                {driver.status === 'Active' ? t('investor.status_active') : t('investor.status_inactive')}
              </Text>
            </View>
          </View>
        ))}

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16, borderBottomWidth: 1, borderColor: THEME.border },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarBox: { width: 46, height: 46, borderRadius: 16, backgroundColor: THEME.primary, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  avatarText: { color: '#FFF', fontWeight: '900', fontSize: 18 },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: THEME.secondary, borderWidth: 2, borderColor: THEME.bg },
  greeting: { fontSize: 9, fontWeight: '900', color: THEME.textDim, letterSpacing: 2 },
  investorName: { fontSize: 16, fontWeight: '800', color: THEME.textMain, marginTop: 2 },
  logoutBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(239,68,68,0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)' },
  scroll: { padding: 20 },
  statusBar: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 12, padding: 10, marginBottom: 20, borderWidth: 1, borderColor: THEME.border },
  statusItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: THEME.secondary },
  statusText: { fontSize: 9, fontWeight: '800', color: THEME.textDim, letterSpacing: 0.5 },
  heroCard: { borderRadius: 24, padding: 24, marginBottom: 28 },
  heroHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  heroLabel: { fontSize: 9, color: 'rgba(255,255,255,0.6)', fontWeight: '900', letterSpacing: 1.5, marginBottom: 6 },
  heroValue: { fontSize: 34, fontWeight: '900', color: '#FFF' },
  heroUnit: { fontSize: 14, fontWeight: '500', opacity: 0.7 },
  heroIconBox: { width: 52, height: 52, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  heroStats: { flexDirection: 'row', gap: 24, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  heroStat: {},
  heroStatLabel: { fontSize: 8, color: 'rgba(255,255,255,0.5)', fontWeight: '900', letterSpacing: 1 },
  heroStatValue: { fontSize: 15, color: '#FFF', fontWeight: '800', marginTop: 3 },
  sectionLabel: { fontSize: 10, fontWeight: '900', color: THEME.textDim, letterSpacing: 2, marginBottom: 14 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  seeAll: { fontSize: 12, color: THEME.primary, fontWeight: '700' },
  actionsRow: { flexDirection: 'row', gap: 14, marginBottom: 28 },
  actionCard: { flex: 1, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: THEME.border },
  actionGradient: { padding: 18 },
  actionIcon: { width: 46, height: 46, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  actionTitle: { fontSize: 14, fontWeight: '800', color: THEME.textMain, marginBottom: 4 },
  actionSub: { fontSize: 11, color: THEME.textDim, fontWeight: '500', marginBottom: 12 },
  emptyCard: { backgroundColor: THEME.card, borderRadius: 20, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: THEME.border, marginBottom: 20 },
  emptyText: { fontSize: 15, fontWeight: '700', color: THEME.textMain, marginTop: 12 },
  emptySub: { fontSize: 12, color: THEME.textDim, marginTop: 6, textAlign: 'center' },
  driverCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.card, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: THEME.border },
  driverAvatar: { width: 42, height: 42, borderRadius: 13, backgroundColor: THEME.primary + '25', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  driverAvatarText: { fontSize: 16, fontWeight: '900', color: THEME.primary },
  driverInfo: { flex: 1 },
  driverName: { fontSize: 14, fontWeight: '700', color: THEME.textMain },
  driverMeta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  driverMetaText: { fontSize: 11, color: THEME.textDim, fontWeight: '600' },
  driverStatus: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  driverStatusText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
});
