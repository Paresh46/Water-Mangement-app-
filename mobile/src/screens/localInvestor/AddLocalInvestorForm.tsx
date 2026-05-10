import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, Alert, StatusBar,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { TextInput, HelperText, Menu } from 'react-native-paper';
import {
  ChevronLeft, User, MapPin, Phone, Mail, CheckCircle2, ShieldCheck, Copy, Share2,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/reduxStore';
import { createLocalInvestor, LocalInvestor } from '../../store/localInvestorSlice';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import i18n from '../../config/i18n';
import { useAutoDriverManager, AutoDriverManager } from '../../hooks/useAutoDriverManager';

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
  full_name: yup.string().required(() => i18n.t('validation.full_name_required')),
  mobile: yup.string().matches(/^[0-9]{10}$/, () => i18n.t('validation.must_be_10_digit')).required(() => i18n.t('validation.mobile_required')),
  email: yup.string().email(() => i18n.t('validation.invalid_email')).optional().nullable(),
  city: yup.string().required(() => i18n.t('validation.city_required')),
  address: yup.string().optional().nullable(),
  aadhaar_number: yup
    .string()
    .matches(/^[0-9]{12}$/, () => i18n.t('validation.must_be_12_digit'))
    .optional()
    .nullable(),
});

export const AddLocalInvestorForm = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();
  const cities = useSelector((state: RootState) => state.cities.cities);

  const [menuVisible, setMenuVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [createdInvestor, setCreatedInvestor] = useState<LocalInvestor | null>(null);
  const [assignedManager, setAssignedManager] = useState<AutoDriverManager | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const { autoAssignDriverManager } = useAutoDriverManager();

  const { control, handleSubmit, formState: { errors, isValid } } = useForm({
    resolver: yupResolver(schema) as any,
    mode: 'onChange',
    defaultValues: {
      full_name: '',
      mobile: '',
      email: '',
      city: '',
      address: '',
      aadhaar_number: '',
    },
  });

  const copyToClipboard = async (text: string, label: string) => {
    await Clipboard.setStringAsync(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const result = await dispatch(createLocalInvestor({
        full_name: data.full_name,
        mobile: data.mobile,
        email: data.email || undefined,
        city: data.city,
        address: data.address || undefined,
        aadhaar_number: data.aadhaar_number || undefined,
        status: 'Active',
      })).unwrap();

      // ✅ NAVIGATE TO CREDENTIALS SCREEN (Matches User Screenshot preference)
      navigation.replace('Credentials', { 
        investorId: result.id, 
        investorName: result.full_name,
        loginId: result.login_id,
        password: result.password_plain
      });

      // 🔄 AUTO-ASSIGN: silently link/create a Driver Manager for this city
      try {
        const manager = await autoAssignDriverManager(result.id, result.city);
        setAssignedManager(manager);
      } catch (dmErr) {
        // Non-critical — investor was created successfully; just skip DM card
        console.warn('[AutoDM] Could not auto-assign Driver Manager:', dmErr);
      }
    } catch (err: any) {
      const msg = typeof err === 'string' ? err : t('investor.failed_to_create');
      if (Platform.OS === 'web') {
        window.alert(`${t('common.error')}: ${msg}`);
      } else {
        Alert.alert(t('common.error'), msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Form Screen ─────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#020617', '#0F172A']} style={StyleSheet.absoluteFill} />

      {/* Header */}
      <LinearGradient
        colors={['#4F46E5', '#7C3AED']}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ChevronLeft color="#FFF" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('investor.add_local_investor')}</Text>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 60 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>{t('investor.onboard_local_investor')}</Text>
        <Text style={styles.pageSubtitle}>
          {t('investor.credentials_auto_gen_info')}
        </Text>

        {/* Personal Info */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconBox}><User size={16} color={THEME.primary} /></View>
            <Text style={styles.sectionTitle}>{t('investor.personal_details')}</Text>
          </View>

          <Controller
            control={control}
            name="full_name"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.inputWrap}>
                <TextInput
                  label={t('investor.full_name_label')}
                  mode="outlined"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={!!errors.full_name}
                  outlineColor={THEME.border}
                  activeOutlineColor={THEME.primary}
                  textColor={THEME.textMain}
                  style={styles.input}
                  theme={{ colors: { background: THEME.card } }}
                  left={<TextInput.Icon icon="account" color={THEME.textDim} />}
                />
                {errors.full_name && <HelperText type="error">{errors.full_name.message}</HelperText>}
              </View>
            )}
          />

          <View style={styles.row}>
            <Controller
              control={control}
              name="mobile"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={[styles.inputWrap, { flex: 1, marginRight: 8 }]}>
                  <TextInput
                    label={t('investor.mobile_label')}
                    mode="outlined"
                    keyboardType="phone-pad"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={!!errors.mobile}
                    outlineColor={THEME.border}
                    activeOutlineColor={THEME.primary}
                    textColor={THEME.textMain}
                    style={styles.input}
                    theme={{ colors: { background: THEME.card } }}
                    left={<TextInput.Icon icon="phone" color={THEME.textDim} />}
                  />
                  {errors.mobile && <HelperText type="error">{errors.mobile.message}</HelperText>}
                </View>
              )}
            />
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={[styles.inputWrap, { flex: 1.4 }]}>
                  <TextInput
                    label={t('investor.email_optional')}
                    mode="outlined"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={value ?? ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={!!errors.email}
                    outlineColor={THEME.border}
                    activeOutlineColor={THEME.primary}
                    textColor={THEME.textMain}
                    style={styles.input}
                    theme={{ colors: { background: THEME.card } }}
                    left={<TextInput.Icon icon="email" color={THEME.textDim} />}
                  />
                </View>
              )}
            />
          </View>

          <Controller
            control={control}
            name="aadhaar_number"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.inputWrap}>
                <TextInput
                  label={t('investor.aadhaar_optional')}
                  mode="outlined"
                  keyboardType="numeric"
                  maxLength={12}
                  value={value ?? ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={!!errors.aadhaar_number}
                  outlineColor={THEME.border}
                  activeOutlineColor={THEME.primary}
                  textColor={THEME.textMain}
                  style={styles.input}
                  theme={{ colors: { background: THEME.card } }}
                  left={<TextInput.Icon icon="card-account-details" color={THEME.textDim} />}
                />
                {errors.aadhaar_number && <HelperText type="error">{errors.aadhaar_number.message}</HelperText>}
              </View>
            )}
          />
        </View>

        {/* Location */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconBox}><MapPin size={16} color={THEME.primary} /></View>
            <Text style={styles.sectionTitle}>{t('investor.location')}</Text>
          </View>

          <Controller
            control={control}
            name="city"
            render={({ field: { onChange, value } }) => (
              <View style={styles.inputWrap}>
                <Menu
                  visible={menuVisible}
                  onDismiss={() => setMenuVisible(false)}
                  anchor={
                    <TouchableOpacity onPress={() => setMenuVisible(true)}>
                      <TextInput
                        label={t('investor.assign_city_hub')}
                        mode="outlined"
                        value={value}
                        editable={false}
                        error={!!errors.city}
                        outlineColor={THEME.border}
                        activeOutlineColor={THEME.primary}
                        textColor={THEME.textMain}
                        style={styles.input}
                        theme={{ colors: { background: THEME.card } }}
                        right={<TextInput.Icon icon="chevron-down" color={THEME.textDim} />}
                        pointerEvents="none"
                      />
                    </TouchableOpacity>
                  }
                  contentStyle={{ backgroundColor: '#1E293B' }}
                >
                  {cities.length > 0 ? (
                    cities.map((city) => (
                      <Menu.Item
                        key={city.id}
                        onPress={() => { onChange(city.name); setMenuVisible(false); }}
                        title={city.name}
                        titleStyle={{ color: THEME.textMain }}
                        leadingIcon="map-marker"
                      />
                    ))
                  ) : (
                    <Menu.Item title={t('investor.no_cities_found')} titleStyle={{ color: THEME.textDim }} disabled />
                  )}
                </Menu>
                {errors.city && <HelperText type="error">{errors.city.message}</HelperText>}
              </View>
            )}
          />

          <Controller
            control={control}
            name="address"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.inputWrap}>
                <TextInput
                  label={t('investor.full_address_optional')}
                  mode="outlined"
                  multiline
                  numberOfLines={3}
                  value={value ?? ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  outlineColor={THEME.border}
                  activeOutlineColor={THEME.primary}
                  textColor={THEME.textMain}
                  style={[styles.input, { minHeight: 80 }]}
                  theme={{ colors: { background: THEME.card } }}
                />
              </View>
            )}
          />
        </View>

        {/* Credential Preview */}
        <View style={styles.previewBox}>
          <ShieldCheck size={16} color={THEME.secondary} />
          <Text style={styles.previewText}>
            {t('investor.login_id_pwd_auto_gen')}
          </Text>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, (!isValid || loading) && { opacity: 0.5 }]}
          onPress={handleSubmit(onSubmit)}
          disabled={!isValid || loading}
          activeOpacity={0.8}
        >
          <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.submitGradient}>
            <Text style={styles.submitText}>
              {loading ? t('investor.creating_investor') : t('investor.create_investor_btn')}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  header: { paddingBottom: 20 },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '900', color: '#FFF', letterSpacing: -0.3 },
  scrollContent: { padding: 20, paddingTop: 24 },
  pageTitle: { fontSize: 22, fontWeight: '900', color: THEME.textMain, marginBottom: 4 },
  pageSubtitle: { fontSize: 13, color: THEME.textDim, marginBottom: 24 },
  section: {
    backgroundColor: THEME.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  sectionIconBox: { width: 30, height: 30, borderRadius: 8, backgroundColor: 'rgba(99,102,241,0.15)', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: THEME.textMain },
  inputWrap: { marginBottom: 12 },
  input: { fontSize: 14 },
  row: { flexDirection: 'row' },
  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16,185,129,0.08)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.2)',
    marginBottom: 20,
    gap: 10,
  },
  previewText: { flex: 1, fontSize: 12, color: THEME.secondary, fontWeight: '600' },
  submitBtn: { borderRadius: 16, overflow: 'hidden', marginBottom: 20 },
  submitGradient: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  submitText: { color: '#FFF', fontSize: 15, fontWeight: '900', letterSpacing: 0.3 },
  // Success screen
  successScroll: { padding: 24, alignItems: 'center', paddingTop: 60 },
  successIconWrap: { marginBottom: 16 },
  successTitle: { fontSize: 28, fontWeight: '900', color: THEME.textMain, marginBottom: 8 },
  successSub: { fontSize: 14, color: THEME.textDim, textAlign: 'center', marginBottom: 32, lineHeight: 22 },
  credCard: { width: '100%', borderRadius: 24, overflow: 'hidden', marginBottom: 16 },
  credGradient: { padding: 24 },
  credHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  credTitle: { fontSize: 11, fontWeight: '900', color: 'rgba(255,255,255,0.7)', letterSpacing: 2 },
  credRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  credInfo: { flex: 1 },
  credLabel: { fontSize: 9, color: 'rgba(255,255,255,0.5)', fontWeight: '900', letterSpacing: 1.5 },
  credValue: { fontSize: 18, color: '#FFF', fontWeight: '800', marginTop: 2 },
  credDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.15)', marginVertical: 14 },
  copyBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8 },
  copiedBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  copiedText: { color: THEME.secondary, fontSize: 13, fontWeight: '700' },
  infoBox: { backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: THEME.border },
  infoText: { fontSize: 13, color: THEME.textDim, lineHeight: 20 },
  doneBtn: { width: '100%', backgroundColor: THEME.primary, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  doneBtnText: { color: '#FFF', fontSize: 15, fontWeight: '900' },
  overrideBtn: {
    marginTop: 16,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  overrideBtnText: { color: '#FFF', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
});
