import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Alert, ActivityIndicator } from 'react-native';
import { TextInput, Button, Switch } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, TYPOGRAPHY } from '../../constants/theme';
import { ChevronLeft, MapPin, TrendingUp, Info, CheckCircle2 } from 'lucide-react-native';
import { PremiumCard } from '../../components/PremiumCard';
import { LinearGradient } from 'expo-linear-gradient';
import { useSelector, useDispatch } from 'react-redux';
import { addCityAsync } from '../../store/citySlice';
import { AppDispatch, RootState } from '../../store/reduxStore';
import { useTranslation } from 'react-i18next';

export const AddCityForm = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();
  const cities = useSelector((state: RootState) => state.cities.cities);

  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBack = () => navigation.goBack();

  const handleSave = async () => {
    const cleanName = name.trim();

    if (!cleanName) {
      Alert.alert(t('common.error'), t('validation.city_name_required'));
      return;
    }

    const isDuplicate = cities.some(
      c => c.name.toLowerCase().trim() === cleanName.toLowerCase()
    );

    if (isDuplicate) {
      Alert.alert(t('city.hub_exists'), t('city.hub_already_registered', { name: cleanName }));
      return;
    }

    setLoading(true);
    
    try {
      await dispatch(addCityAsync(cleanName)).unwrap();
      
      Alert.alert(
        t('city.hub_initialized'), 
        t('city.hub_created_synced', { name: cleanName }),
        [{ text: t('city.great'), onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert(t('common.error'), error || t('city.cloud_error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={COLORS.indigoGradient as any} style={styles.header}>
        <View style={styles.navRow}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
            <ChevronLeft color="#FFF" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('city.add_master_node')}</Text>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>{t('city.cloud_hub_configuration')}</Text>
        
        <PremiumCard style={styles.formCard}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('city.hub_name_city')}</Text>
            <TextInput
              mode="outlined"
              placeholder="e.g. Surat"
              value={name}
              onChangeText={setName}
              outlineColor={COLORS.border}
              activeOutlineColor={COLORS.primary}
              style={styles.input}
              left={<TextInput.Icon icon={() => <MapPin size={20} color={COLORS.textLight} />} />}
            />
          </View>

          <View style={styles.statusBox}>
            <CheckCircle2 size={16} color={COLORS.success} />
            <Text style={styles.statusText}>{t('city.activated_instantly')}</Text>
          </View>
        </PremiumCard>

        <PremiumCard style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Info size={18} color={COLORS.secondary} />
            <Text style={styles.infoText}>
              {t('city.immediate_dropdown_appearance')}
            </Text>
          </View>
        </PremiumCard>

        <TouchableOpacity 
          onPress={handleSave}
          disabled={loading || !name}
          style={[styles.saveBtn, (loading || !name) && { opacity: 0.5 }]}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.saveBtnText}>{t('city.initialize_cloud_node')}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 30, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: '800', letterSpacing: -0.5 },
  content: { padding: 20 },
  sectionLabel: { ...TYPOGRAPHY.caption, marginBottom: 12, marginLeft: 4 },
  formCard: { marginBottom: 20 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  input: { backgroundColor: '#FFF' },
  statusBox: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, padding: 12, backgroundColor: COLORS.success + '10', borderRadius: 12 },
  statusText: { fontSize: 11, color: COLORS.success, fontWeight: '700' },
  infoCard: { backgroundColor: COLORS.secondary + '10', borderColor: COLORS.secondary + '20', marginBottom: 30 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  infoText: { flex: 1, fontSize: 12, color: COLORS.secondary, lineHeight: 18, fontWeight: '500' },
  saveBtn: { backgroundColor: COLORS.primary, borderRadius: 16, height: 56, justifyContent: 'center', alignItems: 'center', ...SHADOWS.medium, marginBottom: 50 },
  saveBtnText: { color: '#FFF', fontWeight: '900', letterSpacing: 1 },
});
