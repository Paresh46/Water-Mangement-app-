import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, Platform, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Plus, Users, MapPin, Phone, ShieldCheck, Trash2,
  ToggleLeft, ToggleRight, Search, Truck, KeyRound,
} from 'lucide-react-native';
import { TextInput, ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/reduxStore';
import { useTranslation } from 'react-i18next';
import {
  fetchLocalInvestors,
  deleteLocalInvestor,
  toggleLocalInvestorStatus,
  LocalInvestor,
} from '../../store/localInvestorSlice';

const THEME = {
  bg: '#F8FAFF',
  card: '#FFFFFF',
  primary: '#4F46E5',
  secondary: '#10B981',
  accent: '#F59E0B',
  border: 'rgba(0,0,0,0.06)',
  textMain: '#1E293B',
  textDim: '#94A3B8',
  error: '#EF4444',
};

export const LocalInvestorManagement = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();
  const { investors, loading, error } = useSelector((s: RootState) => s.localInvestors);

  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchLocalInvestors());
  }, []);

  const filtered = investors.filter(inv =>
    inv.full_name.toLowerCase().includes(search.toLowerCase()) ||
    inv.city.toLowerCase().includes(search.toLowerCase()) ||
    inv.mobile.includes(search) ||
    inv.login_id.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string, name: string) => {
    const doDelete = async () => {
      try { await dispatch(deleteLocalInvestor(id)).unwrap(); }
      catch (e: any) { Alert.alert('Error', typeof e === 'string' ? e : 'Delete failed'); }
    };
    if (Platform.OS === 'web') {
      if (window.confirm(t('investor.permanently_remove_confirm', { name }))) doDelete();
    } else {
      Alert.alert(t('investor.delete_investor'), t('investor.delete_investor_confirm', { name }), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.delete'), style: 'destructive', onPress: doDelete },
      ]);
    }
  };

  const handleToggleStatus = async (inv: LocalInvestor) => {
    const next = inv.status === 'Active' ? 'Inactive' : 'Active';
    try { await dispatch(toggleLocalInvestorStatus({ id: inv.id, status: next })).unwrap(); }
    catch (e) { console.error(e); }
  };

  const renderItem = ({ item }: { item: LocalInvestor }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={[styles.avatar, { backgroundColor: item.status === 'Active' ? THEME.primary : THEME.textDim }]}>
          <Text style={styles.avatarText}>{item.full_name[0]}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{item.full_name}</Text>
          <View style={styles.metaRow}>
            <MapPin size={11} color={THEME.textDim} />
            <Text style={styles.metaText}>{item.city}</Text>
            <Phone size={11} color={THEME.textDim} />
            <Text style={styles.metaText}>{item.mobile}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'Active' ? '#10B98115' : '#EF444415' }]}>
          <Text style={[styles.statusText, { color: item.status === 'Active' ? THEME.secondary : THEME.error }]}>
            {item.status}
          </Text>
        </View>
      </View>

      {/* Credentials Row */}
      <View style={styles.credRow}>
        <View style={styles.credChip}>
          <ShieldCheck size={12} color={THEME.primary} />
          <Text style={styles.credLabel}>ID: </Text>
          <Text style={styles.credValue}>{item.login_id}</Text>
        </View>
        <View style={styles.credChip}>
          <Text style={styles.credLabel}>PWD: </Text>
          <Text style={styles.credValue}>{item.password_plain}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => navigation.navigate('DriverManager', {
            investorId: item.id,
            investorName: item.full_name,
          })}
        >
          <Truck size={14} color={THEME.primary} />
          <Text style={[styles.actionBtnText, { color: THEME.primary }]}>{t('investor.manage_drivers')}</Text>
        </TouchableOpacity>

        {/* 🔐 CREDENTIALS — View/Copy/Share/Reset */}
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#6366F108' }]}
          onPress={() => navigation.navigate('InvestorCredential', { investorId: item.id })}
        >
          <KeyRound size={14} color={THEME.primary} />
          <Text style={[styles.actionBtnText, { color: THEME.primary }]}>{t('investor.credentials')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: item.status === 'Active' ? '#EF444408' : '#10B98108' }]}
          onPress={() => handleToggleStatus(item)}
        >
          {item.status === 'Active'
            ? <ToggleRight size={14} color={THEME.secondary} />
            : <ToggleLeft size={14} color={THEME.textDim} />}
          <Text style={[styles.actionBtnText, { color: item.status === 'Active' ? THEME.secondary : THEME.textDim }]}>
            {item.status === 'Active' ? t('investor.disable') : t('investor.enable')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#EF444408' }]}
          onPress={() => handleDelete(item.id, item.full_name)}
        >
          <Trash2 size={14} color={THEME.error} />
          <Text style={[styles.actionBtnText, { color: THEME.error }]}>{t('common.delete')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>{t('investor.local_investors')}</Text>
            <Text style={styles.headerSub}>
              {investors.length} {t('investor.registered')} • {investors.filter(i => i.status === 'Active').length} {t('investor.status_active').toLowerCase()}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('AddLocalInvestor')}
          >
            <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.addBtnGradient}>
              <Plus size={20} color="#FFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Search size={16} color={THEME.textDim} />
          <TextInput
            placeholder={t('investor.search_placeholder')}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
            placeholderTextColor={THEME.textDim}
            underlineColor="transparent"
            activeUnderlineColor="transparent"
          />
        </View>
      </View>

      {loading && (
        <View style={styles.loadingBox}>
          <ActivityIndicator animating color={THEME.primary} size="large" />
          <Text style={styles.loadingText}>{t('investor.loading_investors')}</Text>
        </View>
      )}

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
          <TouchableOpacity onPress={() => dispatch(fetchLocalInvestors())} style={styles.retryBtn}>
            <Text style={styles.retryText}>{t('common.retry')}</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyBox}>
              <Users size={48} color={THEME.textDim} strokeWidth={1} />
              <Text style={styles.emptyTitle}>{t('investor.no_local_investors_yet')}</Text>
              <Text style={styles.emptySub}>{t('investor.tap_plus_to_onboard')}</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  header: { backgroundColor: '#FFF', padding: 20, paddingBottom: 16, borderBottomWidth: 1, borderColor: THEME.border },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerTitle: { fontSize: 24, fontWeight: '900', color: THEME.textMain },
  headerSub: { fontSize: 13, color: THEME.textDim, marginTop: 3, fontWeight: '500' },
  addBtn: { width: 46, height: 46, borderRadius: 14, overflow: 'hidden' },
  addBtnGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: 14, paddingHorizontal: 14, height: 46, gap: 10 },
  searchInput: { flex: 1, fontSize: 14, color: THEME.textMain, backgroundColor: 'transparent', height: 46 },
  loadingBox: { padding: 40, alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 13, color: THEME.textDim },
  errorBox: { margin: 20, padding: 16, backgroundColor: '#EF444410', borderRadius: 14, alignItems: 'center' },
  errorText: { color: THEME.error, fontWeight: '700', marginBottom: 8 },
  retryBtn: { paddingVertical: 8, paddingHorizontal: 20, backgroundColor: THEME.error, borderRadius: 8 },
  retryText: { color: '#FFF', fontWeight: '800', fontSize: 12 },
  list: { padding: 16 },
  card: { backgroundColor: THEME.card, borderRadius: 20, padding: 16, marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 3 },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 46, height: 46, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { fontSize: 18, fontWeight: '900', color: '#FFF' },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: '800', color: THEME.textMain },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  metaText: { fontSize: 11, color: THEME.textDim, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  credRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  credChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, gap: 4 },
  credLabel: { fontSize: 10, color: THEME.textDim, fontWeight: '700' },
  credValue: { fontSize: 11, color: THEME.textMain, fontWeight: '800' },
  cardActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 8, borderRadius: 12, backgroundColor: THEME.primary + '10' },
  actionBtnText: { fontSize: 11, fontWeight: '800' },
  emptyBox: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: THEME.textMain, marginTop: 16 },
  emptySub: { fontSize: 13, color: THEME.textDim, marginTop: 8, textAlign: 'center' },
});
