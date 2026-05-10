import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, Platform, Alert, Modal, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronLeft, Plus, Truck, MapPin, Droplets,
  Trash2, User, Phone, Car, CheckCircle2, X,
} from 'lucide-react-native';
import { TextInput, HelperText } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/reduxStore';
import {
  fetchDriversForInvestor,
  createDriverForInvestor,
  deleteDriverFromInvestor,
  LocalInvestorDriver,
} from '../../store/localInvestorSlice';
import { useTranslation } from 'react-i18next';
import i18n from '../../config/i18n';

const THEME = {
  bg: '#020617',
  card: '#0B1220',
  primary: '#6366F1',
  secondary: '#10B981',
  accent: '#F59E0B',
  border: 'rgba(255,255,255,0.08)',
  textMain: '#F1F5F9',
  textDim: '#94A3B8',
  error: '#EF4444',
};

const schema = yup.object().shape({
  driver_name: yup.string().required(() => i18n.t('validation.driver_name_required')),
  driver_mobile: yup.string().matches(/^[0-9]{10}$/, () => i18n.t('validation.must_be_10_digit')).optional().nullable(),
  area: yup.string().required(() => i18n.t('validation.area_required')),
  liters_per_day: yup
    .number()
    .typeError(() => i18n.t('validation.must_be_number'))
    .positive(() => i18n.t('validation.must_be_positive'))
    .required(() => i18n.t('validation.water_required')),
  vehicle_number: yup.string().optional().nullable(),
});

export const DriverManagerScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();

  const { investorId, investorName } = route.params || {};
  const { drivers, driverLoading } = useSelector((s: RootState) => s.localInvestors);

  const [showAddModal, setShowAddModal] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const { control, handleSubmit, formState: { errors, isValid }, reset } = useForm({
    resolver: yupResolver(schema) as any,
    mode: 'onChange',
    defaultValues: {
      driver_name: '',
      driver_mobile: '',
      area: '',
      liters_per_day: '' as any,
      vehicle_number: '',
    },
  });

  useEffect(() => {
    if (investorId) dispatch(fetchDriversForInvestor(investorId));
  }, [investorId]);

  const handleAddDriver = async (data: any) => {
    setAddLoading(true);
    try {
      const result = await dispatch(createDriverForInvestor({
        local_investor_id: investorId,
        driver_name: data.driver_name,
        driver_mobile: data.driver_mobile || undefined,
        area: data.area,
        liters_per_day: Number(data.liters_per_day),
        vehicle_number: data.vehicle_number || undefined,
        status: 'Active',
      })).unwrap();
      setJustAdded(result.driver_name);
      setTimeout(() => setJustAdded(null), 3000);
      setShowAddModal(false);
      reset();
    } catch (err: any) {
      const msg = typeof err === 'string' ? err : t('investor.failed_to_add_driver');
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert(t('common.error'), msg);
    } finally {
      setAddLoading(false);
    }
  };

  const handleDelete = (id: string, name: string) => {
    const doDelete = async () => {
      try {
        await dispatch(deleteDriverFromInvestor(id)).unwrap();
      } catch (err: any) {
        const msg = typeof err === 'string' ? err : t('investor.failed_to_delete_driver');
        if (Platform.OS === 'web') window.alert(msg);
        else Alert.alert(t('common.error'), msg);
      }
    };
    if (Platform.OS === 'web') {
      if (window.confirm(t('investor.remove_confirm_message', { name }))) doDelete();
    } else {
      Alert.alert(t('investor.remove_driver'), t('investor.remove_driver_confirm', { name }), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.remove'), style: 'destructive', onPress: doDelete },
      ]);
    }
  };

  const renderDriver = ({ item }: { item: LocalInvestorDriver }) => (
    <View style={styles.driverCard}>
      <View style={styles.cardTop}>
        <View style={styles.driverAvatarBox}>
          <Text style={styles.driverAvatarText}>{item.driver_name[0]}</Text>
        </View>
        <View style={styles.driverDetails}>
          <Text style={styles.driverName}>{item.driver_name}</Text>
          {item.driver_mobile && (
            <View style={styles.metaRow}>
              <Phone size={11} color={THEME.textDim} />
              <Text style={styles.metaText}>{item.driver_mobile}</Text>
            </View>
          )}
        </View>
        <View style={styles.cardActions}>
          <View style={[styles.statusPill, { backgroundColor: item.status === 'Active' ? '#10B98115' : '#EF444415' }]}>
            <Text style={[styles.statusText, { color: item.status === 'Active' ? THEME.secondary : THEME.error }]}>
              {item.status === 'Active' ? t('investor.status_active') : t('investor.status_inactive')}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => handleDelete(item.id, item.driver_name)}
            style={styles.deleteBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Trash2 size={15} color={THEME.error} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.cardMeta}>
        <View style={styles.metaChip}>
          <MapPin size={12} color={THEME.textDim} />
          <Text style={styles.chipText}>{item.area}</Text>
        </View>
        <View style={styles.metaChip}>
          <Droplets size={12} color={THEME.secondary} />
          <Text style={[styles.chipText, { color: THEME.secondary }]}>{item.liters_per_day} {t('investor.liters_per_day_unit')}</Text>
        </View>
        {item.vehicle_number && (
          <View style={styles.metaChip}>
            <Car size={12} color={THEME.accent} />
            <Text style={[styles.chipText, { color: THEME.accent }]}>{item.vehicle_number}</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#020617', '#0F172A']} style={StyleSheet.absoluteFill} />

      {/* HEADER */}
      <LinearGradient colors={['#4F46E5', '#7C3AED']} style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ChevronLeft color="#FFF" size={22} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>{t('investor.driver_manager')}</Text>
            <Text style={styles.headerSub}>{investorName || t('investor.local_investor')}</Text>
          </View>
          <TouchableOpacity style={styles.addHeaderBtn} onPress={() => setShowAddModal(true)}>
            <Plus color="#FFF" size={20} />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{drivers.length}</Text>
            <Text style={styles.statLabel}>{t('common.total')}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: THEME.secondary }]}>
              {drivers.filter(d => d.status === 'Active').length}
            </Text>
            <Text style={styles.statLabel}>{t('investor.active_drivers')}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: THEME.accent }]}>
              {drivers.reduce((s, d) => s + d.liters_per_day, 0).toLocaleString()}L
            </Text>
            <Text style={styles.statLabel}>{t('investor.daily_total')}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* SUCCESS BANNER */}
      {justAdded && (
        <View style={styles.successBanner}>
          <CheckCircle2 size={16} color={THEME.secondary} />
          <Text style={styles.successText}>{t('investor.driver_added_successfully', { name: justAdded })}</Text>
        </View>
      )}

      {/* DRIVER LIST */}
      <FlatList
        data={drivers}
        keyExtractor={item => item.id}
        renderItem={renderDriver}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !driverLoading ? (
            <View style={styles.emptyBox}>
              <Truck size={48} color={THEME.textDim} strokeWidth={1} />
              <Text style={styles.emptyTitle}>{t('investor.no_drivers_yet')}</Text>
              <Text style={styles.emptySub}>{t('investor.tap_plus_to_add')}</Text>
            </View>
          ) : null
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 30 }]}
        onPress={() => setShowAddModal(true)}
        activeOpacity={0.85}
      >
        <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.fabGradient}>
          <Plus size={24} color="#FFF" />
        </LinearGradient>
      </TouchableOpacity>

      {/* ADD DRIVER MODAL */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => { setShowAddModal(false); reset(); }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('investor.add_new_driver')}</Text>
              <TouchableOpacity onPress={() => { setShowAddModal(false); reset(); }} style={styles.closeBtn}>
                <X size={20} color={THEME.textDim} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 500 }}>
              {/* Driver Name */}
              <Controller
                control={control}
                name="driver_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={styles.fieldWrap}>
                    <TextInput
                      label={t('investor.driver_name_label')}
                      mode="outlined"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={!!errors.driver_name}
                      outlineColor={THEME.border}
                      activeOutlineColor={THEME.primary}
                      textColor={THEME.textMain}
                      style={styles.modalInput}
                      theme={{ colors: { background: '#1E293B' } }}
                      left={<TextInput.Icon icon="account" color={THEME.textDim} />}
                    />
                    {errors.driver_name && <HelperText type="error">{errors.driver_name.message}</HelperText>}
                  </View>
                )}
              />

              <View style={styles.modalRow}>
                {/* Mobile */}
                <Controller
                  control={control}
                  name="driver_mobile"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <View style={[styles.fieldWrap, { flex: 1, marginRight: 8 }]}>
                      <TextInput
                        label={t('investor.mobile_label')}
                        mode="outlined"
                        keyboardType="phone-pad"
                        value={value ?? ''}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        error={!!errors.driver_mobile}
                        outlineColor={THEME.border}
                        activeOutlineColor={THEME.primary}
                        textColor={THEME.textMain}
                        style={styles.modalInput}
                        theme={{ colors: { background: '#1E293B' } }}
                        left={<TextInput.Icon icon="phone" color={THEME.textDim} />}
                      />
                    </View>
                  )}
                />

                {/* Vehicle */}
                <Controller
                  control={control}
                  name="vehicle_number"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <View style={[styles.fieldWrap, { flex: 1.2 }]}>
                      <TextInput
                        label={t('driver.vehicle_number')}
                        mode="outlined"
                        value={value ?? ''}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        autoCapitalize="characters"
                        outlineColor={THEME.border}
                        activeOutlineColor={THEME.primary}
                        textColor={THEME.textMain}
                        style={styles.modalInput}
                        theme={{ colors: { background: '#1E293B' } }}
                        left={<TextInput.Icon icon="car" color={THEME.textDim} />}
                      />
                    </View>
                  )}
                />
              </View>

              {/* Area */}
              <Controller
                control={control}
                name="area"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={styles.fieldWrap}>
                    <TextInput
                      label={t('investor.delivery_area_label')}
                      mode="outlined"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={!!errors.area}
                      outlineColor={THEME.border}
                      activeOutlineColor={THEME.primary}
                      textColor={THEME.textMain}
                      style={styles.modalInput}
                      theme={{ colors: { background: '#1E293B' } }}
                      left={<TextInput.Icon icon="map-marker" color={THEME.textDim} />}
                    />
                    {errors.area && <HelperText type="error">{errors.area.message}</HelperText>}
                  </View>
                )}
              />

              {/* Liters */}
              <Controller
                control={control}
                name="liters_per_day"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={styles.fieldWrap}>
                    <TextInput
                      label={t('investor.water_allocation_label')}
                      mode="outlined"
                      keyboardType="numeric"
                      value={value?.toString() ?? ''}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={!!errors.liters_per_day}
                      outlineColor={THEME.border}
                      activeOutlineColor={THEME.primary}
                      textColor={THEME.textMain}
                      style={styles.modalInput}
                      theme={{ colors: { background: '#1E293B' } }}
                      left={<TextInput.Icon icon="water" color={THEME.secondary} />}
                    />
                    {errors.liters_per_day && (
                      <HelperText type="error">{errors.liters_per_day.message}</HelperText>
                    )}
                  </View>
                )}
              />
            </ScrollView>

            <TouchableOpacity
              style={[styles.modalSubmit, (!isValid || addLoading) && { opacity: 0.5 }]}
              onPress={handleSubmit(handleAddDriver)}
              disabled={!isValid || addLoading}
              activeOpacity={0.8}
            >
              <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.modalSubmitGradient}>
                <Text style={styles.modalSubmitText}>
                  {addLoading ? t('investor.adding_driver') : t('investor.add_driver_to_network')}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  header: { paddingBottom: 20, paddingHorizontal: 20 },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  backBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '900', color: '#FFF', textAlign: 'center' },
  headerSub: { fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: '600', textAlign: 'center', marginTop: 2 },
  addHeaderBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 14 },
  statBox: { alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '900', color: '#FFF' },
  statLabel: { fontSize: 8, color: 'rgba(255,255,255,0.5)', fontWeight: '900', letterSpacing: 1.5, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  successBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(16,185,129,0.1)', padding: 12, marginHorizontal: 20, marginTop: 12, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(16,185,129,0.2)' },
  successText: { color: THEME.secondary, fontSize: 13, fontWeight: '700' },
  listContent: { padding: 20, paddingTop: 16 },
  driverCard: { backgroundColor: THEME.card, borderRadius: 18, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: THEME.border },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  driverAvatarBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: THEME.primary + '25', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  driverAvatarText: { fontSize: 17, fontWeight: '900', color: THEME.primary },
  driverDetails: { flex: 1 },
  driverName: { fontSize: 15, fontWeight: '800', color: THEME.textMain },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  metaText: { fontSize: 11, color: THEME.textDim, fontWeight: '600' },
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  deleteBtn: { padding: 6, backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 8 },
  cardMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.04)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1, borderColor: THEME.border },
  chipText: { fontSize: 11, color: THEME.textDim, fontWeight: '700' },
  emptyBox: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: THEME.textMain, marginTop: 16 },
  emptySub: { fontSize: 13, color: THEME.textDim, marginTop: 8, textAlign: 'center' },
  fab: { position: 'absolute', right: 24, width: 60, height: 60, borderRadius: 20, overflow: 'hidden', elevation: 10, shadowColor: '#6366F1', shadowOpacity: 0.5, shadowRadius: 15, shadowOffset: { width: 0, height: 6 } },
  fabGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#0F172A', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: THEME.border },
  modalHandle: { width: 40, height: 4, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '900', color: THEME.textMain },
  closeBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.06)', justifyContent: 'center', alignItems: 'center' },
  fieldWrap: { marginBottom: 12 },
  modalInput: { fontSize: 14 },
  modalRow: { flexDirection: 'row' },
  modalSubmit: { borderRadius: 16, overflow: 'hidden', marginTop: 8 },
  modalSubmitGradient: { paddingVertical: 16, alignItems: 'center' },
  modalSubmitText: { color: '#FFF', fontSize: 15, fontWeight: '900', letterSpacing: 0.3 },
});
