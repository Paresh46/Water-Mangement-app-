import React, { useState, useEffect } from 'react';
import { 
  View, 
  ScrollView, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  Alert,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  FlatList
} from 'react-native';
import { 
  TextInput, 
  Button, 
  Text, 
  Snackbar,
  ActivityIndicator,
  Portal,
  Divider
} from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { 
  Calendar, 
  MapPin, 
  CreditCard, 
  User, 
  Truck, 
  Droplets, 
  Banknote,
  CheckCircle2,
  ChevronLeft,
  ChevronDown,
  Search,
  Check
} from 'lucide-react-native';
import { driverService, DriverEntry } from '../../services/driverService';
import { cityService, City } from '../../services/cityService';
import { useAuthStore } from '../../store/authStore';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import i18n from '../../config/i18n';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGujaratiInput } from '../../hooks/useGujaratiInput';
import { transliterateDriverEntry, cityNameToGujarati } from '../../utils/gujaratiTransliterator';

/**
 * 🎨 MODERN SaaS DESIGN TOKENS
 */
const THEME = {
  bg: '#020617',
  card: '#0B1220',
  input: '#0F172A',
  border: 'rgba(148, 163, 184, 0.15)',
  primary: '#6366F1',
  textMain: '#FFFFFF',
  textSecondary: '#94A3B8',
  placeholder: 'rgba(148, 163, 184, 0.4)',
  success: '#22C55E',
  error: '#EF4444'
};

// ─── Gujarati-aware inner field ────────────────────────────────────────────────
/**
 * GujaratiFieldController — a PROPER React component (not a render-prop callback)
 * so that useGujaratiInput can be called according to React rules of hooks.
 *
 * Placed OUTSIDE DriverDataEntryForm so React treats it as a stable component
 * and hooks retain state across renders correctly.
 */
interface GujaratiFieldControllerProps {
  value: any;
  onChange: (v: string) => void;
  onBlur: () => void;
  exempt: boolean;
  label: string;
  keyboard: string;
  autoCap: string;
  icon: React.ComponentType<any>;
  hasYupError: boolean;
  yupErrorMsg?: string;
}

const GujaratiFieldController: React.FC<GujaratiFieldControllerProps> = ({
  value, onChange, onBlur, exempt, label, keyboard, autoCap, icon: Icon, hasYupError, yupErrorMsg,
}) => {
  const { t } = useTranslation();
  const { handleChange, errorMessage, clearError } = useGujaratiInput(onChange, exempt);

  return (
    <>
      <TextInput
        value={value != null ? String(value) : ''}
        onChangeText={handleChange}
        onBlur={() => { onBlur(); clearError(); }}
        mode="flat"
        placeholder={t('driver.enter_placeholder', { label: label.toLowerCase() })}
        placeholderTextColor={THEME.placeholder}
        keyboardType={keyboard as any}
        autoCapitalize={autoCap as any}
        textColor={THEME.textMain}
        underlineColor="transparent"
        activeUnderlineColor={THEME.primary}
        style={[
          styles.input,
          (hasYupError || !!errorMessage) && { borderColor: THEME.error },
        ]}
        left={<TextInput.Icon icon={() => <Icon size={20} color={THEME.textSecondary} />} />}
      />
      {/* Gujarati restriction inline error */}
      {!!errorMessage && (
        <Text style={styles.errorText}>{errorMessage}</Text>
      )}
      {/* Yup validation error */}
      {hasYupError && !errorMessage && (
        <Text style={styles.errorText}>{yupErrorMsg}</Text>
      )}
    </>
  );
};


const schema = yup.object().shape({
  date: yup.date().required(() => i18n.t('validation.date_required')),
  city: yup.string().required(() => i18n.t('validation.city_area_required')),
  otherCity: yup.string().when('city', {
    is: 'OTHER',
    then: (schema) => schema.required(() => i18n.t('validation.specify_city')),
    otherwise: (schema) => schema.nullable()
  }),
  card_no: yup.string().required(() => i18n.t('validation.card_number_required')),
  customer_name: yup.string().required(() => i18n.t('validation.customer_name_required')),
  vehicle_no: yup.string().required(() => i18n.t('validation.vehicle_number_required')),
  water: yup.number().typeError(() => i18n.t('validation.must_be_number')).required(() => i18n.t('validation.water_required')),
  cash_recharge: yup.number().typeError(() => i18n.t('validation.must_be_number')).required(() => i18n.t('validation.cash_required')),
});

const DriverDataEntryForm = () => {
  const { user } = useAuthStore();
  const navigation = useNavigation();
  const { t, i18n } = useTranslation();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // 🏙️ CITY STATE
  const [cities, setCities] = useState<City[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(true);
  const [showCityModal, setShowCityModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { control, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      date: new Date(),
      city: '',
      otherCity: '',
      card_no: '',
      customer_name: '',
      vehicle_no: '',
      water: undefined,
      cash_recharge: undefined,
    }
  });

  const selectedCity = watch('city');

  // 🔄 REAL-TIME LOCATION SYNC (CITIES + HUBS)
  useEffect(() => {
    const initLocations = async () => {
      try {
        const [cityData, hubData] = await Promise.all([
          cityService.fetchCities(),
          cityService.fetchHubs()
        ]);
        
        const combined = [
          ...cityData.map(c => ({ ...c, type: 'city' })),
          ...hubData.map(h => ({ ...h, type: 'hub' }))
        ];
        
        setCities(combined as any);
      } catch (err) {
        console.error('Location fetch failed', err);
      } finally {
        setCitiesLoading(false);
      }
    };

    initLocations();

    const channel = cityService.subscribeToLocations(() => {
      initLocations();
    });

    return () => {
      channel.unsubscribe();
    };
  }, []);

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      // 🛠️ RESOLVE FINAL CITY NAME
      const finalCity = data.city === 'OTHER' ? data.otherCity : data.city;

      const rawEntry = {
        ...data,
        city: finalCity,
        date: data.date.toISOString(),
        water: Number(data.water),
        cash_recharge: Number(data.cash_recharge),
        driver_name: user?.driver_name || user?.name || 'Unknown Driver'
      };

      // Remove otherCity from payload
      delete (rawEntry as any).otherCity;

      // 🔄 AUTO-TRANSLITERATE: convert Gujarati text fields to English
      // so admin always sees clean English data. Numeric/ID fields untouched.
      const entry = transliterateDriverEntry(rawEntry);

      await driverService.submitEntry(entry, user?.driver_id || 'demo_driver_001');
      setSuccess(true);
      reset();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      Alert.alert(t('common.error'), err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredCities = cities.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  /**
   * FormInput — wrapper that connects react-hook-form Controller to
   * GujaratiFieldController (proper React component with correct hook usage).
   *
   * exempt=true  → restriction bypassed (card_no, vehicle_no).
   * exempt=false → English alpha strictly blocked when lang='gu'.
   */
  const FormInput = ({ label, name, icon: Icon, keyboard = 'default', autoCap = 'none', exempt = false }: any) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.label}>{label.toUpperCase()}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <GujaratiFieldController
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            exempt={exempt}
            label={label}
            keyboard={keyboard}
            autoCap={autoCap}
            icon={Icon}
            hasYupError={!!errors[name]}
            yupErrorMsg={(errors as any)[name]?.message}
          />
        )}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <ChevronLeft size={24} color={THEME.textMain} />
            </TouchableOpacity>
            <View>
              <Text style={styles.title}>{t('driver.new_log_entry')}</Text>
              <Text style={styles.subtitle}>{t('driver.instant_cloud_sync')}</Text>
            </View>
          </View>

          <View style={styles.card}>
            {/* 🗓️ DATE SELECTOR */}
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>{t('driver.transaction_date')}</Text>
              <Controller
                control={control}
                name="date"
                render={({ field: { value } }) => (
                  <TouchableOpacity 
                    onPress={() => setShowDatePicker(true)}
                    style={styles.datePicker}
                  >
                    <Calendar size={20} color={THEME.textSecondary} />
                    <Text style={styles.dateText}>{format(value, 'PPPP')}</Text>
                  </TouchableOpacity>
                )}
              />
              {showDatePicker && (
                <DateTimePicker
                  value={control._formValues.date}
                  mode="date"
                  display="default"
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(false);
                    if (selectedDate) setValue('date', selectedDate);
                  }}
                />
              )}
            </View>

            {/* 🏙️ CITY SELECTOR (WORLD CLASS) */}
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>{t('driver.distribution_hub')}</Text>
              <Controller
                control={control}
                name="city"
                render={({ field: { value } }) => (
                  <TouchableOpacity 
                    onPress={() => setShowCityModal(true)}
                    style={[styles.input, styles.pickerTrigger]}
                  >
                    <View style={styles.pickerContent}>
                      <MapPin size={20} color={THEME.textSecondary} />
                      <Text style={[styles.dateText, !value && { color: THEME.placeholder }]}>
                        {value === 'OTHER'
                          ? t('driver.other_city')
                          : value
                            ? (i18n.language === 'gu' ? cityNameToGujarati(value) : value)
                            : t('driver.select_hub_city')
                        }
                      </Text>
                    </View>
                    <ChevronDown size={20} color={THEME.textSecondary} />
                  </TouchableOpacity>
                )}
              />
              {errors.city && <Text style={styles.errorText}>{errors.city.message}</Text>}
            </View>

            {/* ✏️ OTHER CITY INPUT (CONDITIONAL) — Gujarati restriction active */}
            {selectedCity === 'OTHER' && (
              <FormInput label={t('driver.enter_city_name')} name="otherCity" icon={MapPin} autoCap="words" />
            )}

            {/* card_no & vehicle_no are alphanumeric identifiers → exempt from Gujarati restriction */}
            <FormInput label={t('driver.card_number')}    name="card_no"       icon={CreditCard} exempt={true} />
            <FormInput label={t('driver.customer_name')}  name="customer_name" icon={User} />
            <FormInput label={t('driver.vehicle_number')} name="vehicle_no"    icon={Truck} autoCap="characters" exempt={true} />
            
            <View style={styles.row}>
              <View style={{ flex: 1 }}><FormInput label={t('driver.water_l')} name="water" icon={Droplets} keyboard="numeric" /></View>
              <View style={{ width: 16 }} />
              <View style={{ flex: 1 }}><FormInput label={t('driver.cash_rs')} name="cash_recharge" icon={Banknote} keyboard="numeric" /></View>
            </View>

            <TouchableOpacity 
              onPress={handleSubmit(onSubmit)}
              disabled={loading}
              activeOpacity={0.8}
              style={[styles.submitBtn, loading && { opacity: 0.7 }]}
            >
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitText}>{t('driver.commit_to_cloud')}</Text>}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* 🏙️ CITY SELECTION MODAL */}
      <Portal>
        <Modal
          visible={showCityModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowCityModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('driver.select_active_hub')}</Text>
                <TouchableOpacity onPress={() => setShowCityModal(false)}>
                  <Text style={styles.closeText}>{t('common.cancel')}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalSearch}>
                <Search size={18} color={THEME.textSecondary} />
                <TextInput
                  placeholder={t('driver.filter_cities')}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  style={styles.modalSearchInput}
                  placeholderTextColor={THEME.placeholder}
                  textColor={THEME.textMain}
                  underlineColor="transparent"
                />
              </View>

              {citiesLoading ? (
                <View style={styles.modalLoading}>
                  <ActivityIndicator color={THEME.primary} />
                </View>
              ) : (
                <FlatList
                  data={[...filteredCities, { id: 'OTHER', name: t('driver.other'), is_active: true }]}
                  keyExtractor={item => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity 
                      style={styles.cityItem}
                      onPress={() => {
                        setValue('city', item.id === 'OTHER' ? 'OTHER' : item.name);
                        setShowCityModal(false);
                      }}
                    >
                      <View style={styles.cityItemLeft}>
                        <MaterialCommunityIcons 
                          name={item.id === 'OTHER' ? "pencil-plus-outline" : "map-marker-outline"} 
                          size={20} 
                          color={item.id === 'OTHER' ? THEME.primary : THEME.textSecondary} 
                          style={{ marginRight: 12 }}
                        />
                        <Text style={[
                          styles.cityItemText, 
                          selectedCity === (item.id === 'OTHER' ? 'OTHER' : item.name) && styles.cityItemTextActive,
                          item.id === 'OTHER' && { color: THEME.primary, fontWeight: '700' }
                        ]}>
                          {item.id === 'OTHER'
                            ? t('driver.add_custom_city')
                            : (() => {
                                const rawLabel = item.type === 'hub'
                                  ? `${item.name} (Hub)`
                                  : item.name;
                                return i18n.language === 'gu'
                                  ? cityNameToGujarati(rawLabel)
                                  : rawLabel;
                              })()
                          }
                        </Text>
                      </View>
                      {selectedCity === (item.id === 'OTHER' ? 'OTHER' : item.name) && (
                        <Check size={18} color={THEME.primary} />
                      )}
                    </TouchableOpacity>
                  )}
                  ItemSeparatorComponent={() => <Divider style={styles.divider} />}
                  contentContainerStyle={styles.cityList}
                />
              )}
            </View>
          </View>
        </Modal>
      </Portal>

      <Snackbar
        visible={success}
        onDismiss={() => setSuccess(false)}
        duration={3000}
        style={styles.snackbar}
      >
        <View style={styles.snackContent}>
          <CheckCircle2 size={16} color="#FFF" />
          <Text style={styles.snackText}>{t('driver.transaction_committed')}</Text>
        </View>
      </Snackbar>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  scrollContent: { padding: 20, paddingBottom: 60 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 32, marginTop: 10, gap: 16 },
  backBtn: { backgroundColor: THEME.card, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: THEME.border },
  title: { fontSize: 26, fontWeight: '900', color: THEME.textMain, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: THEME.textSecondary, fontWeight: '500', marginTop: 2 },
  card: { backgroundColor: THEME.card, borderRadius: 24, padding: 24, borderWidth: 1, borderColor: THEME.border },
  fieldContainer: { marginBottom: 20 },
  label: { fontSize: 10, fontWeight: '800', color: THEME.textSecondary, letterSpacing: 1.5, marginBottom: 8, marginLeft: 4 },
  input: { backgroundColor: THEME.input, height: 56, borderRadius: 14, borderWidth: 1, borderColor: THEME.border, fontSize: 15, overflow: 'hidden' },
  datePicker: { backgroundColor: THEME.input, height: 56, borderRadius: 14, borderWidth: 1, borderColor: THEME.border, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 },
  dateText: { color: THEME.textMain, fontSize: 15, fontWeight: '600' },
  pickerTrigger: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  pickerContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  errorText: { color: THEME.error, fontSize: 11, fontWeight: '700', marginTop: 4, marginLeft: 4 },
  row: { flexDirection: 'row', alignItems: 'center' },
  submitBtn: { backgroundColor: THEME.primary, height: 60, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginTop: 10, shadowColor: THEME.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 6 },
  submitText: { color: '#FFF', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: THEME.card, borderTopLeftRadius: 32, borderTopRightRadius: 32, height: '70%', padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '900', color: THEME.textMain },
  closeText: { color: THEME.primary, fontWeight: '700' },
  modalSearch: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.input, borderRadius: 14, paddingHorizontal: 16, height: 50, marginBottom: 20, borderWidth: 1, borderColor: THEME.border },
  modalSearchInput: { flex: 1, backgroundColor: 'transparent', height: 48, marginLeft: 10 },
  modalLoading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cityList: { paddingBottom: 40 },
  cityItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18 },
  cityItemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  cityItemText: { fontSize: 16, color: THEME.textMain, fontWeight: '500' },
  cityItemTextActive: { color: THEME.primary, fontWeight: '700' },
  divider: { backgroundColor: 'rgba(148, 163, 184, 0.05)' },
  snackbar: { backgroundColor: THEME.success, borderRadius: 12, marginHorizontal: 12, marginBottom: 24 },
  snackContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  snackText: { color: '#FFF', fontWeight: '800', fontSize: 13 }
});

export default DriverDataEntryForm;
