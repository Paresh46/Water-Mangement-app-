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
  StatusBar
} from 'react-native';
import { 
  TextInput, 
  Text, 
  Snackbar,
  ActivityIndicator
} from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { 
  User, 
  Droplets, 
  CheckCircle2,
  ChevronDown,
  LogOut,
  Truck
} from 'lucide-react-native';
import { orderService } from '../../services/orderService';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { LinearGradient } from 'expo-linear-gradient';

const THEME = {
  bg: '#0F172A',
  card: '#1E293B',
  input: '#020617',
  border: 'rgba(255,255,255,0.06)',
  primary: '#7C3AED',
  textMain: '#F8FAFC',
  textSecondary: '#94A3B8',
  placeholder: '#475569',
  success: '#10B981',
  error: '#EF4444'
};

const schema = yup.object().shape({
  customer_name: yup.string().required('Customer Name is required'),
  liters: yup.number().typeError('Must be a number').positive('Must be positive').required('Liters required'),
  driver_id: yup.string().required('Please select a driver'),
});

export const DriverManagerOrderEntryForm = () => {
  const { driverManagerData, signOut } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [fetchingDrivers, setFetchingDrivers] = useState(true);

  const { control, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      customer_name: '',
      liters: undefined,
      driver_id: '',
    }
  });

  const selectedDriverId = watch('driver_id');

  useEffect(() => {
    const fetchDrivers = async () => {
      if (!driverManagerData?.local_investor_id) return;
      try {
        const { data, error } = await supabase
          .from('local_investor_drivers')
          .select('id, driver_name, area')
          .eq('local_investor_id', driverManagerData.local_investor_id)
          .eq('status', 'Active');
        if (!error && data) setDrivers(data);
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingDrivers(false);
      }
    };
    fetchDrivers();
  }, [driverManagerData]);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (e) {
      console.error(e);
    }
  };

  const onSubmit = async (data: any) => {
    setLoading(true);
    const selectedDriver = drivers.find(d => d.id === data.driver_id);
    
    try {
      await orderService.createOrderRequest({
        customer_name: data.customer_name,
        liters: Number(data.liters),
        driver_id: data.driver_id,
        driver_name: selectedDriver?.driver_name || 'Unknown',
        local_investor_id: driverManagerData.local_investor_id,
        driver_manager_id: driverManagerData.id
      });
      setSuccess(true);
      reset({ customer_name: '', liters: undefined, driver_id: '' });
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      if (Platform.OS === 'web') window.alert(err.message);
      else Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Dispatch Order</Text>
              <Text style={styles.subtitle}>Driver Manager Portal</Text>
            </View>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
              <LogOut size={20} color={THEME.error} />
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>CUSTOMER NAME</Text>
              <Controller
                control={control}
                name="customer_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value?.toString()}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    mode="flat"
                    placeholder="Enter customer name..."
                    placeholderTextColor={THEME.placeholder}
                    textColor={THEME.textMain}
                    underlineColor="transparent"
                    activeUnderlineColor={THEME.primary}
                    style={[styles.input, errors.customer_name && { borderColor: THEME.error }]}
                    left={<TextInput.Icon icon={() => <User size={20} color={THEME.textSecondary} />} />}
                  />
                )}
              />
              {errors.customer_name && <Text style={styles.errorText}>{(errors as any).customer_name.message}</Text>}
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>WATER QUANTITY (LITERS)</Text>
              <Controller
                control={control}
                name="liters"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value?.toString()}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="numeric"
                    mode="flat"
                    placeholder="Enter liters..."
                    placeholderTextColor={THEME.placeholder}
                    textColor={THEME.textMain}
                    underlineColor="transparent"
                    activeUnderlineColor={THEME.primary}
                    style={[styles.input, errors.liters && { borderColor: THEME.error }]}
                    left={<TextInput.Icon icon={() => <Droplets size={20} color={THEME.textSecondary} />} />}
                  />
                )}
              />
              {errors.liters && <Text style={styles.errorText}>{(errors as any).liters.message}</Text>}
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>SUGGEST DRIVER FOR ASSIGNMENT</Text>
              {fetchingDrivers ? (
                <ActivityIndicator color={THEME.primary} style={{ marginTop: 10 }} />
              ) : (
                <View style={styles.driversGrid}>
                  {drivers.map(d => (
                    <TouchableOpacity 
                      key={d.id} 
                      style={[
                        styles.driverChip, 
                        selectedDriverId === d.id && styles.driverChipActive
                      ]}
                      onPress={() => setValue('driver_id', d.id, { shouldValidate: true })}
                    >
                      <Truck size={14} color={selectedDriverId === d.id ? '#FFF' : THEME.textSecondary} />
                      <Text style={[
                        styles.driverChipText,
                        selectedDriverId === d.id && { color: '#FFF' }
                      ]}>{d.driver_name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              {errors.driver_id && <Text style={styles.errorText}>{(errors as any).driver_id.message}</Text>}
            </View>

            <TouchableOpacity 
              onPress={handleSubmit(onSubmit)}
              disabled={loading}
              activeOpacity={0.8}
              style={[styles.submitBtn, loading && { opacity: 0.7 }]}
            >
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitText}>SEND TO INVESTOR FOR APPROVAL</Text>}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar
        visible={success}
        onDismiss={() => setSuccess(false)}
        duration={3000}
        style={styles.snackbar}
      >
        <View style={styles.snackContent}>
          <CheckCircle2 size={16} color="#FFF" />
          <Text style={styles.snackText}>Assignment request sent to Local Investor!</Text>
        </View>
      </Snackbar>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  scrollContent: { padding: 20, paddingBottom: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, marginTop: 20 },
  title: { fontSize: 26, fontWeight: '900', color: THEME.textMain, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: THEME.primary, fontWeight: '700', marginTop: 2 },
  logoutBtn: { padding: 12, backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.2)' },
  card: { backgroundColor: THEME.card, borderRadius: 24, padding: 24, borderWidth: 1, borderColor: THEME.border },
  fieldContainer: { marginBottom: 24 },
  label: { fontSize: 10, fontWeight: '800', color: THEME.textSecondary, letterSpacing: 1.5, marginBottom: 10, marginLeft: 4 },
  input: { backgroundColor: THEME.input, height: 56, borderRadius: 14, borderWidth: 1, borderColor: THEME.border, fontSize: 15, overflow: 'hidden' },
  errorText: { color: THEME.error, fontSize: 11, fontWeight: '700', marginTop: 6, marginLeft: 4 },
  driversGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  driverChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.input, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, gap: 8, borderWidth: 1, borderColor: THEME.border },
  driverChipActive: { backgroundColor: THEME.primary, borderColor: THEME.primary },
  driverChipText: { color: THEME.textSecondary, fontWeight: '700', fontSize: 13 },
  submitBtn: { backgroundColor: THEME.primary, height: 60, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginTop: 10, shadowColor: THEME.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 6 },
  submitText: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  snackbar: { backgroundColor: THEME.success, borderRadius: 12, marginHorizontal: 12, marginBottom: 24 },
  snackContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  snackText: { color: '#FFF', fontWeight: '800', fontSize: 13 }
});

export default DriverManagerOrderEntryForm;
