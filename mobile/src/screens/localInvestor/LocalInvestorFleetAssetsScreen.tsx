import React, { useEffect, useState } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  SafeAreaView, StatusBar, Alert, TextInput, Modal, KeyboardAvoidingView 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  ChevronLeft, PlusCircle, X, Car, Users, Trash2, ShieldCheck, MapPin
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { ActivityIndicator } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

const THEME = {
  bg: '#020617',
  card: '#0B1220',
  primary: '#8B5CF6',
  secondary: '#3B82F6',
  accent: '#F59E0B',
  border: 'rgba(255,255,255,0.06)',
  textMain: '#F1F5F9',
  textDim: '#94A3B8',
  error: '#EF4444',
  inputBg: '#0F172A',
};

export const LocalInvestorFleetAssetsScreen = () => {
  const navigation = useNavigation();
  const { localInvestorData } = useAuthStore();
  const { t } = useTranslation();
  
  const [tab, setTab] = useState<'Vehicles' | 'Customers'>('Vehicles');
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  // Vehicle Form
  const [regNumber, setRegNumber] = useState('');
  const [capacity, setCapacity] = useState('');

  // Customer Form
  const [custName, setCustName] = useState('');
  const [custMobile, setCustMobile] = useState('');
  const [custAddress, setCustAddress] = useState('');

  const fetchData = async () => {
    if (!localInvestorData?.id) return;
    setLoading(true);
    try {
      const [vRes, cRes] = await Promise.all([
        supabase.from('vehicles').select('*').eq('local_investor_id', localInvestorData.id).order('created_at', { ascending: false }),
        supabase.from('customer_cards').select('*').eq('local_investor_id', localInvestorData.id).order('created_at', { ascending: false })
      ]);

      if (vRes.error) throw vRes.error;
      if (cRes.error) throw cRes.error;

      setVehicles(vRes.data || []);
      setCustomers(cRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [localInvestorData?.id]);

  const handleCreateVehicle = async () => {
    if (!regNumber || !capacity) { Alert.alert(t('common.error'), t('investor.fill_all_fields')); return; }
    setSaving(true);
    try {
      const { data, error } = await supabase.from('vehicles').insert({
        local_investor_id: localInvestorData?.id,
        registration_number: regNumber.toUpperCase(),
        capacity_liters: Number(capacity)
      }).select().single();

      if (error) throw error;
      setVehicles([data, ...vehicles]);
      setModalVisible(false);
      setRegNumber('');
      setCapacity('');
    } catch (e: any) { Alert.alert(t('common.error'), e.message); } finally { setSaving(false); }
  };

  const handleCreateCustomer = async () => {
    if (!custName || !custMobile || !custAddress) { Alert.alert(t('common.error'), t('investor.fill_all_fields')); return; }
    setSaving(true);
    try {
      const { data, error } = await supabase.from('customer_cards').insert({
        local_investor_id: localInvestorData?.id,
        customer_name: custName,
        mobile: custMobile,
        address: custAddress,
        rfid_card_number: `RFID_${Math.random().toString(36).substring(7).toUpperCase()}`
      }).select().single();

      if (error) throw error;
      setCustomers([data, ...customers]);
      setModalVisible(false);
      setCustName(''); setCustMobile(''); setCustAddress('');
    } catch (e: any) { Alert.alert(t('common.error'), e.message); } finally { setSaving(false); }
  };

  const handleDelete = async (table: string, id: string) => {
    Alert.alert(t('common.confirm'), t('investor.confirm_delete_record'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: async () => {
        try {
          await supabase.from(table).delete().eq('id', id);
          if (table === 'vehicles') setVehicles(vehicles.filter(v => v.id !== id));
          else setCustomers(customers.filter(c => c.id !== id));
        } catch (e: any) { Alert.alert(t('common.error'), e.message); }
      }}
    ]);
  };

  const renderVehicle = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.avatar}><Car size={20} color={THEME.primary} /></View>
        <View style={styles.cardInfo}>
          <Text style={styles.name}>{item.registration_number}</Text>
          <Text style={styles.mobile}>{t('investor.liters_capacity', { count: item.capacity_liters })}</Text>
        </View>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete('vehicles', item.id)}>
          <Trash2 size={18} color={THEME.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCustomer = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={[styles.avatar, { backgroundColor: THEME.secondary + '20' }]}>
          <Users size={20} color={THEME.secondary} />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.name}>{item.customer_name}</Text>
          <Text style={styles.mobile}>{item.mobile}</Text>
        </View>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete('customer_cards', item.id)}>
          <Trash2 size={18} color={THEME.error} />
        </TouchableOpacity>
      </View>
      <View style={styles.credentialsBox}>
        <View>
          <Text style={styles.credLabel}>{t('investor.address')}</Text>
          <Text style={[styles.credValue, { color: THEME.textMain }]} numberOfLines={1}>{item.address}</Text>
        </View>
        <View>
          <Text style={styles.credLabel}>{t('investor.card_id')}</Text>
          <Text style={[styles.credValue, { color: THEME.secondary }]}>{item.rfid_card_number}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#020617', '#0F172A']} style={StyleSheet.absoluteFill} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft size={24} color={THEME.textMain} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{t('investor.fleet_assets')}</Text>
          <Text style={styles.subtitle}>{t('investor.vehicles_customers')}</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <PlusCircle size={20} color="#FFF" />
          <Text style={styles.addBtnText}>{t('common.new')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabsRow}>
        <TouchableOpacity style={[styles.tab, tab === 'Vehicles' && styles.activeTab]} onPress={() => setTab('Vehicles')}>
          <Text style={[styles.tabText, tab === 'Vehicles' && styles.activeTabText]}>{t('investor.vehicles')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === 'Customers' && styles.activeTab]} onPress={() => setTab('Customers')}>
          <Text style={[styles.tabText, tab === 'Customers' && styles.activeTabText]}>{t('investor.customers')}</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerBox}><ActivityIndicator color={THEME.primary} /></View>
      ) : (
        <FlatList
          data={tab === 'Vehicles' ? vehicles : customers}
          keyExtractor={item => item.id}
          renderItem={tab === 'Vehicles' ? renderVehicle : renderCustomer}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.centerBox}>
              {tab === 'Vehicles' ? <Car size={40} color={THEME.textDim} /> : <Users size={40} color={THEME.textDim} />}
              <Text style={styles.emptyTitle}>{t('investor.no_record_found', { tab: tab === 'Vehicles' ? t('investor.vehicles') : t('investor.customers') })}</Text>
            </View>
          }
        />
      )}

      {/* CREATE MODAL */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior="padding" style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('common.new')} {tab === 'Vehicles' ? t('investor.vehicle') : t('investor.customer')}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={24} color={THEME.textDim} />
              </TouchableOpacity>
            </View>

            {tab === 'Vehicles' ? (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{t('investor.registration_number_label')}</Text>
                  <TextInput style={styles.input} placeholder="MH 12 AB 1234" placeholderTextColor={THEME.textDim} value={regNumber} onChangeText={setRegNumber} />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{t('investor.capacity_liters_label')}</Text>
                  <TextInput style={styles.input} placeholder="10000" keyboardType="numeric" placeholderTextColor={THEME.textDim} value={capacity} onChangeText={setCapacity} />
                </View>
              </>
            ) : (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{t('investor.customer_name_label')}</Text>
                  <TextInput style={styles.input} placeholder="Acme Corp" placeholderTextColor={THEME.textDim} value={custName} onChangeText={setCustName} />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{t('investor.mobile_number')}</Text>
                  <TextInput style={styles.input} placeholder="9876543210" keyboardType="phone-pad" placeholderTextColor={THEME.textDim} value={custMobile} onChangeText={setCustMobile} />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{t('investor.address')}</Text>
                  <TextInput style={styles.input} placeholder="Area, City" placeholderTextColor={THEME.textDim} value={custAddress} onChangeText={setCustAddress} />
                </View>
              </>
            )}

            <TouchableOpacity style={styles.submitBtn} onPress={tab === 'Vehicles' ? handleCreateVehicle : handleCreateCustomer} disabled={saving}>
              {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitText}>{t('common.save')}</Text>}
            </TouchableOpacity>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16 },
  backBtn: { padding: 10, backgroundColor: THEME.card, borderRadius: 12, borderWidth: 1, borderColor: THEME.border },
  title: { fontSize: 22, fontWeight: '900', color: THEME.textMain },
  subtitle: { fontSize: 13, color: THEME.primary, fontWeight: '700' },
  addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, gap: 6 },
  addBtnText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
  tabsRow: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 10 },
  tab: { flex: 1, paddingVertical: 12, borderBottomWidth: 2, borderColor: 'transparent', alignItems: 'center' },
  activeTab: { borderColor: THEME.primary },
  tabText: { color: THEME.textDim, fontWeight: '700' },
  activeTabText: { color: THEME.primary },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 60 },
  listContent: { padding: 20, paddingBottom: 60 },
  card: { backgroundColor: THEME.card, borderRadius: 20, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: THEME.border },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 12, backgroundColor: THEME.primary + '20', justifyContent: 'center', alignItems: 'center' },
  cardInfo: { flex: 1 },
  name: { fontSize: 16, fontWeight: '800', color: THEME.textMain, marginBottom: 4 },
  mobile: { fontSize: 13, color: THEME.textDim },
  deleteBtn: { padding: 8, backgroundColor: THEME.error + '10', borderRadius: 10 },
  credentialsBox: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: THEME.bg, padding: 12, borderRadius: 12, marginTop: 16 },
  credLabel: { fontSize: 10, fontWeight: '800', color: THEME.textDim, marginBottom: 4 },
  credValue: { fontSize: 13, fontWeight: '800' },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: THEME.textMain, marginTop: 16 },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: THEME.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: THEME.textMain },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 11, fontWeight: '800', color: THEME.textDim, marginBottom: 8, marginLeft: 4, letterSpacing: 1 },
  input: { backgroundColor: THEME.inputBg, height: 56, borderRadius: 14, borderWidth: 1, borderColor: THEME.border, color: THEME.textMain, paddingHorizontal: 16, fontSize: 15 },
  submitBtn: { backgroundColor: THEME.primary, height: 56, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginTop: 8, marginBottom: 30 },
  submitText: { color: '#FFF', fontWeight: '900', fontSize: 15, letterSpacing: 1 },
});

export default LocalInvestorFleetAssetsScreen;
