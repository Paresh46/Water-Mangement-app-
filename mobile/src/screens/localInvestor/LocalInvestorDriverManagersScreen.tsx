import React, { useEffect, useState } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  SafeAreaView, StatusBar, Alert, TextInput, Modal, KeyboardAvoidingView 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  ChevronLeft, PlusCircle, X, ShieldCheck, ClipboardList, Trash2
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { ActivityIndicator } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

const THEME = {
  bg: '#020617',
  card: '#0B1220',
  primary: '#10B981',
  secondary: '#3B82F6',
  accent: '#F59E0B',
  border: 'rgba(255,255,255,0.06)',
  textMain: '#F1F5F9',
  textDim: '#94A3B8',
  error: '#EF4444',
  inputBg: '#0F172A',
};

export const LocalInvestorDriverManagersScreen = () => {
  const navigation = useNavigation();
  const { localInvestorData } = useAuthStore();
  const { t } = useTranslation();
  const [managers, setManagers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');

  const fetchManagers = async () => {
    if (!localInvestorData?.id) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('driver_managers')
        .select('*')
        .eq('local_investor_id', localInvestorData.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setManagers(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagers();
  }, [localInvestorData?.id]);

  const handleCreate = async () => {
    if (!name || !mobile || !password) {
      Alert.alert(t('common.error'), t('investor.fill_all_fields'));
      return;
    }

    setSaving(true);
    try {
      // Generate Login ID
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const loginId = `DM_${localInvestorData?.city.substring(0,3).toUpperCase()}_${randomNum}`;

      const { data, error } = await supabase
        .from('driver_managers')
        .insert({
          local_investor_id: localInvestorData?.id,
          name,
          mobile,
          login_id: loginId,
          password_plain: password,
          status: 'Active'
        })
        .select()
        .single();

      if (error) throw error;
      
      setManagers([data, ...managers]);
      setModalVisible(false);
      setName('');
      setMobile('');
      setPassword('');
      Alert.alert(t('common.success'), t('investor.manager_created_success', { loginId }));
    } catch (e: any) {
      Alert.alert(t('common.error'), e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert(t('investor.confirm_delete_manager'), t('investor.confirm_delete_manager_message'), [
      { text: t('common.cancel'), style: 'cancel' },
      { 
        text: t('common.delete'), 
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase.from('driver_managers').delete().eq('id', id);
            if (error) throw error;
            setManagers(managers.filter(m => m.id !== id));
          } catch (e: any) {
            Alert.alert(t('common.error'), e.message);
          }
        }
      }
    ]);
  };

  const renderManager = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name[0]}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.mobile}>{item.mobile}</Text>
        </View>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
          <Trash2 size={18} color={THEME.error} />
        </TouchableOpacity>
      </View>
      <View style={styles.credentialsBox}>
        <View>
          <Text style={styles.credLabel}>{t('investor.login_id')}</Text>
          <Text style={styles.credValue}>{item.login_id}</Text>
        </View>
        <View>
          <Text style={styles.credLabel}>{t('investor.password')}</Text>
          <Text style={styles.credValue}>{item.password_plain}</Text>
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
          <Text style={styles.title}>{t('investor.driver_managers')}</Text>
          <Text style={styles.subtitle}>{t('investor.dispatch_team')}</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <PlusCircle size={20} color="#FFF" />
          <Text style={styles.addBtnText}>{t('common.new')}</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerBox}><ActivityIndicator color={THEME.primary} /></View>
      ) : (
        <FlatList
          data={managers}
          keyExtractor={item => item.id}
          renderItem={renderManager}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <ClipboardList size={40} color={THEME.textDim} />
              <Text style={styles.emptyTitle}>{t('investor.no_driver_managers')}</Text>
              <Text style={styles.emptySub}>{t('investor.create_managers_help')}</Text>
            </View>
          }
        />
      )}

      {/* CREATE MODAL */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior="padding" style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('investor.new_driver_manager')}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={24} color={THEME.textDim} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('investor.full_name')}</Text>
              <TextInput style={styles.input} placeholder="John Doe" placeholderTextColor={THEME.textDim} value={name} onChangeText={setName} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('investor.mobile_number')}</Text>
              <TextInput style={styles.input} placeholder="+91..." keyboardType="phone-pad" placeholderTextColor={THEME.textDim} value={mobile} onChangeText={setMobile} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('investor.set_password')}</Text>
              <TextInput style={styles.input} placeholder="Secret..." placeholderTextColor={THEME.textDim} value={password} onChangeText={setPassword} />
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={handleCreate} disabled={saving}>
              {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitText}>{t('investor.create_manager_btn')}</Text>}
            </TouchableOpacity>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16, borderBottomWidth: 1, borderColor: THEME.border },
  backBtn: { padding: 10, backgroundColor: THEME.card, borderRadius: 12, borderWidth: 1, borderColor: THEME.border },
  title: { fontSize: 22, fontWeight: '900', color: THEME.textMain },
  subtitle: { fontSize: 13, color: THEME.primary, fontWeight: '700' },
  addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, gap: 6 },
  addBtnText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 60 },
  listContent: { padding: 20, paddingBottom: 60 },
  card: { backgroundColor: THEME.card, borderRadius: 20, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: THEME.border },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  avatar: { width: 44, height: 44, borderRadius: 12, backgroundColor: THEME.primary + '20', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: THEME.primary, fontSize: 18, fontWeight: '900' },
  cardInfo: { flex: 1 },
  name: { fontSize: 16, fontWeight: '800', color: THEME.textMain, marginBottom: 4 },
  mobile: { fontSize: 13, color: THEME.textDim },
  deleteBtn: { padding: 8, backgroundColor: THEME.error + '10', borderRadius: 10 },
  credentialsBox: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: THEME.bg, padding: 12, borderRadius: 12 },
  credLabel: { fontSize: 10, fontWeight: '800', color: THEME.textDim, marginBottom: 4 },
  credValue: { fontSize: 14, fontWeight: '800', color: THEME.primary },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: THEME.textMain, marginTop: 16, marginBottom: 8 },
  emptySub: { fontSize: 13, color: THEME.textDim },
  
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

export default LocalInvestorDriverManagersScreen;
