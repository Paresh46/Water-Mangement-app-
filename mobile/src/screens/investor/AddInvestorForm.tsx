import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { TextInput, HelperText, Button, Portal, Modal, Menu } from 'react-native-paper';
import { Camera, Upload, CheckCircle2, User, MapPin, CreditCard, Mail, Phone, ChevronLeft } from 'lucide-react-native';
import { GlassView } from '../../components/GlassView';
import { useNavigation } from '@react-navigation/native';
import DocumentUploadZone from '../../components/DocumentUploadZone';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/reduxStore';
import { createInvestor } from '../../store/investorSlice';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import i18n from '../../config/i18n';

const schema = yup.object().shape({
  fullName: yup.string().required(() => i18n.t('validation.full_name_required')),
  mobileNumber: yup.string().matches(/^[0-9]{10}$/, () => i18n.t('validation.must_be_10_digit')).required(() => i18n.t('validation.mobile_required')),
  aadhaarNumber: yup.string().matches(/^[0-9]{12}$/, () => i18n.t('validation.must_be_12_digit')).required(() => i18n.t('validation.aadhaar_required')),
  email: yup.string().email(() => i18n.t('validation.invalid_email')).required(() => i18n.t('validation.email_required')),
  city: yup.string().required(() => i18n.t('validation.city_required')),
  address: yup.string().required(() => i18n.t('validation.address_required')),
});

export const AddInvestorForm = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [showSuccess, setShowSuccess] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [menuVisible, setMenuVisible] = React.useState(false); // 🛡️ MOVED TO TOP LEVEL
  const dispatch = useDispatch<AppDispatch>();
  const cities = useSelector((state: RootState) => state.cities.cities); // 🛡️ MOVED TO TOP LEVEL
  
  const { control, handleSubmit, formState: { errors, isValid: hookFormValid } } = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: {
      fullName: '',
      mobileNumber: '',
      aadhaarNumber: '',
      email: '',
      city: '',
      address: '',
    }
  });

  const [files, setFiles] = React.useState({
    photo: null as any,
    aadhaarFront: null as any,
    aadhaarBack: null as any,
  });

  const isFormValid = hookFormValid && files.photo && files.aadhaarFront && files.aadhaarBack;

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const formData = new FormData();
      
      // Append text fields
      Object.keys(data).forEach(key => formData.append(key, data[key]));
      
      // Append files
      if (files.photo) {
        formData.append('photo', {
          uri: files.photo.uri,
          name: files.photo.name,
          type: files.photo.type,
        } as any);
      }
      if (files.aadhaarFront) {
        formData.append('aadhaar_front', {
          uri: files.aadhaarFront.uri,
          name: files.aadhaarFront.name,
          type: files.aadhaarFront.type,
        } as any);
      }
      if (files.aadhaarBack) {
        formData.append('aadhaar_back', {
          uri: files.aadhaarBack.uri,
          name: files.aadhaarBack.name,
          type: files.aadhaarBack.type,
        } as any);
      }

      // Simulated success for demo
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const investorData = {
        name: data.fullName,
        city: data.city,
        mobile: data.mobileNumber,
        status: 'Active',
      };

      await dispatch(createInvestor(investorData)).unwrap();
      
      setShowSuccess(true);
    } catch (error: any) {
      console.error('Upload Failed:', error);
      Alert.alert(t('common.error'), error || t('investor.database_sync_failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => {
    setShowSuccess(false);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={COLORS.gradient as any} style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ChevronLeft color="#FFF" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('investor.onboard_investor')}</Text>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.container} 
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>{t('investor.add_local_investor')}</Text>
        <Text style={styles.subtitle}>{t('investor.fill_details')}</Text>

        <GlassView intensity={10} style={styles.formCard}>
          <View style={styles.sectionHeader}>
            <User size={18} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>{t('investor.personal_details')}</Text>
          </View>

        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label={t('investor.full_name')}
                mode="outlined"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={!!errors.fullName}
                left={<TextInput.Icon icon="account" />}
              />
              {errors.fullName && <HelperText type="error">{errors.fullName.message}</HelperText>}
            </View>
          )}
        />

        <View style={styles.row}>
          <Controller
            control={control}
            name="mobileNumber"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                <TextInput
                  label={t('investor.mobile_no')}
                  mode="outlined"
                  keyboardType="phone-pad"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  error={!!errors.mobileNumber}
                  left={<TextInput.Icon icon="phone" />}
                />
              </View>
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={[styles.inputContainer, { flex: 1.5 }]}>
                <TextInput
                  label={t('investor.email_id')}
                  mode="outlined"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  error={!!errors.email}
                  left={<TextInput.Icon icon="email" />}
                />
              </View>
            )}
          />
        </View>

        <View style={styles.sectionHeader}>
          <CreditCard size={18} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>{t('investor.identification_details')}</Text>
        </View>

        <Controller
          control={control}
          name="aadhaarNumber"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label={t('investor.aadhaar_card_number')}
                mode="outlined"
                keyboardType="numeric"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={!!errors.aadhaarNumber}
                left={<TextInput.Icon icon="card-account-details" />}
              />
            </View>
          )}
        />

        <View style={styles.sectionHeader}>
          <MapPin size={18} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>{t('investor.location_details')}</Text>
        </View>

        <Controller
          control={control}
          name="city"
          render={({ field: { onChange, value } }) => (
            <View style={styles.inputContainer}>
              <Menu
                visible={menuVisible}
                onDismiss={() => setMenuVisible(false)}
                anchor={
                  <TouchableOpacity onPress={() => setMenuVisible(true)}>
                    <TextInput
                      label={t('investor.assigned_city_node')}
                      mode="outlined"
                      value={value}
                      editable={false} // 🛡️ ZERO-BYPASS: Manual entry BLOCKED
                      error={!!errors.city}
                      placeholder={t('investor.select_hub')}
                      right={<TextInput.Icon icon="chevron-down" />}
                      pointerEvents="none"
                    />
                  </TouchableOpacity>
                }
                contentStyle={{ backgroundColor: '#FFF' }}
              >
                {cities.length > 0 ? (
                  cities.map((city) => (
                    <Menu.Item 
                      key={city.id}
                      onPress={() => {
                        onChange(city.name);
                        setMenuVisible(false);
                        console.log(`[CityLock] Node Selected: ${city.name}`);
                      }} 
                      title={city.name} 
                      leadingIcon="map-marker"
                    />
                  ))
                ) : (
                  <Menu.Item title={t('investor.no_active_hubs')} disabled />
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
            <View style={styles.inputContainer}>
              <TextInput
                label={t('investor.full_address')}
                mode="outlined"
                multiline
                numberOfLines={3}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={!!errors.address}
              />
            </View>
          )}
        />

        <View style={styles.sectionHeader}>
          <Upload size={18} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>{t('investor.secure_documents')}</Text>
        </View>

        <View style={styles.uploadRow}>
          <DocumentUploadZone 
            label={t('investor.user_photo')} 
            type="photo" 
            onFileSelect={(file) => setFiles(prev => ({ ...prev, photo: file }))} 
          />
          <DocumentUploadZone 
            label={t('investor.aadhaar_front')} 
            type="aadhaar_front" 
            onFileSelect={(file) => setFiles(prev => ({ ...prev, aadhaarFront: file }))} 
          />
          <DocumentUploadZone 
            label={t('investor.aadhaar_back')} 
            type="aadhaar_back" 
            onFileSelect={(file) => setFiles(prev => ({ ...prev, aadhaarBack: file }))} 
          />
        </View>

        <Button 
          mode="contained" 
          onPress={handleSubmit(onSubmit)}
          disabled={!isFormValid || loading}
          loading={loading}
          style={[styles.submitButton, (!isFormValid || loading) && { opacity: 0.6 }]}
          contentStyle={{ paddingVertical: 8 }}
        >
          {loading ? t('investor.verifying_documents') : t('investor.create_investor_generate_credentials')}
        </Button>

        {!isFormValid && (
          <View style={styles.validationHint}>
            <Text style={styles.hintTitle}>{t('investor.remaining_requirements')}</Text>
            {!hookFormValid && <Text style={styles.hintItem}>• {t('investor.complete_all_text_fields')}</Text>}
            {!files.photo && <Text style={styles.hintItem}>• {t('investor.upload_user_photo')}</Text>}
            {!files.aadhaarFront && <Text style={styles.hintItem}>• {t('investor.upload_aadhaar_front')}</Text>}
            {!files.aadhaarBack && <Text style={styles.hintItem}>• {t('investor.upload_aadhaar_back')}</Text>}
          </View>
        )}
      </GlassView>

      <Portal>
        <Modal visible={showSuccess} onDismiss={() => setShowSuccess(false)} contentContainerStyle={styles.modal}>
          <View style={styles.successContent}>
            <CheckCircle2 size={60} color={COLORS.success} />
            <Text style={styles.successTitle}>{t('common.success')}!</Text>
            <Text style={styles.successMessage}>
              {t('investor.registered_successfully')}
            </Text>
            <Button mode="contained" onPress={handleFinish} style={styles.modalButton}>
              {t('investor.go_to_credentials')}
            </Button>
          </View>
        </Modal>
      </Portal>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
    paddingTop: 10,
  },
  header: {
    paddingBottom: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: SPACING.lg,
  },
  formCard: {
    padding: 20,
    marginBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginLeft: 8,
  },
  inputContainer: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
  },
  uploadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  uploadBox: {
    width: '30%',
    height: 80,
    borderWidth: 1,
    borderColor: 'rgba(14, 57, 114, 0.1)',
    borderStyle: 'dashed',
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(14, 57, 114, 0.02)',
  },
  uploadText: {
    fontSize: 10,
    color: COLORS.textLight,
    marginTop: 8,
  },
  submitButton: {
    marginTop: 20,
    backgroundColor: COLORS.primary,
  },
  modal: {
    backgroundColor: 'white',
    padding: 30,
    margin: 20,
    borderRadius: BORDER_RADIUS.lg,
  },
  successContent: {
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 20,
  },
  successMessage: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  modalButton: {
    width: '100%',
  },
  validationHint: {
    marginTop: 15,
    padding: 12,
    backgroundColor: 'rgba(225, 29, 72, 0.05)',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(225, 29, 72, 0.1)',
  },
  hintTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.error,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  hintItem: {
    fontSize: 11,
    color: COLORS.textLight,
    marginBottom: 2,
  }
});
