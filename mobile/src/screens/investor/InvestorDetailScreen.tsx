import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator, Image, Platform } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/reduxStore';
import { fetchInvestorById } from '../../store/investorSlice';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { ChevronLeft, Phone, MapPin, Truck, Calendar, ShieldCheck, Mail, CreditCard, ExternalLink, AlertCircle } from 'lucide-react-native';
import { GlassView } from '../../components/GlassView';
import { Avatar, Badge, Button, Divider } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

export const InvestorDetailScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();
  const { investorId } = route.params;

  const { selectedInvestor: investor, detailLoading: loading, detailError: error } = useSelector(
    (state: RootState) => state.investors
  );

  useEffect(() => {
    if (investorId) {
      dispatch(fetchInvestorById(investorId));
    }
  }, [dispatch, investorId]);

  const handleBack = () => navigation.goBack();

  const maskAadhaar = (num: string) => {
    if (!num) return 'XXXX-XXXX-XXXX';
    const clean = num.replace(/\s/g, '');
    return `XXXX-XXXX-${clean.slice(-4)}`;
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>{t('investor.loading_secure_profile')}</Text>
      </View>
    );
  }

  if (error || !investor) {
    return (
      <View style={styles.centerContainer}>
        <AlertCircle size={48} color={COLORS.error} />
        <Text style={styles.errorTitle}>{t('investor.access_error')}</Text>
        <Text style={styles.errorText}>{error || t('investor.profile_not_found')}</Text>
        <Button mode="contained" onPress={handleBack} style={styles.backBtn}>
          {t('investor.return_to_network')}
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER SECTION */}
      <LinearGradient colors={COLORS.gradient as any} style={styles.headerGradient}>
        <View style={styles.headerNav}>
          <TouchableOpacity onPress={handleBack} style={styles.iconBtn}>
            <ChevronLeft color="#FFF" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('investor.partner_profile')}</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Avatar.Text 
              size={80} 
              label={investor.name[0]} 
              style={styles.avatar} 
              labelStyle={styles.avatarLabel}
            />
            <View style={[styles.statusIndicator, { backgroundColor: investor.status === 'Active' ? COLORS.success : COLORS.error }]} />
          </View>
          <Text style={styles.name}>{investor.name}</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.statusBadge, { backgroundColor: investor.status === 'Active' ? COLORS.success + '20' : COLORS.error + '20' }]}>
              <Text style={[styles.statusBadgeText, { color: investor.status === 'Active' ? COLORS.success : COLORS.error }]}>
                {t('investor.partner_status', { status: investor.status === 'Active' ? t('investor.status_active') : t('investor.status_inactive') })}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPadding}>
        {/* INFO GRID */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCard}>
            <Phone size={20} color={COLORS.primary} />
            <Text style={styles.infoLabel}>{t('investor.mobile_number')}</Text>
            <Text style={styles.infoValue}>{investor.mobile}</Text>
          </View>
          
          <View style={styles.infoCard}>
            <MapPin size={20} color={COLORS.primary} />
            <Text style={styles.infoLabel}>{t('investor.city_region')}</Text>
            <Text style={styles.infoValue}>{investor.city}</Text>
          </View>

          <View style={styles.infoCard}>
            <Truck size={20} color={COLORS.primary} />
            <Text style={styles.infoLabel}>{t('investor.vehicle_assigned')}</Text>
            <Text style={styles.infoValue}>{investor.vehicle || t('investor.na')}</Text>
          </View>

          <View style={styles.infoCard}>
            <Calendar size={20} color={COLORS.primary} />
            <Text style={styles.infoLabel}>{t('investor.onboarded_on')}</Text>
            <Text style={styles.infoValue}>
              {new Date(investor.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </Text>
          </View>
        </View>

        {/* SECURE DATA SECTION */}
        <Text style={styles.sectionTitle}>{t('investor.identification_legal')}</Text>
        <GlassView intensity={10} style={styles.legalCard}>
          <View style={styles.legalRow}>
            <View style={styles.legalIcon}>
              <CreditCard size={18} color={COLORS.primary} />
            </View>
            <View style={styles.legalContent}>
              <Text style={styles.legalLabel}>{t('investor.aadhaar_verified')}</Text>
              <Text style={styles.legalValue}>{maskAadhaar(investor.aadhaarNumber || '')}</Text>
            </View>
            <ShieldCheck size={20} color={COLORS.success} />
          </View>
          
          <Divider style={styles.divider} />
          
          <View style={styles.legalRow}>
            <View style={styles.legalIcon}>
              <Mail size={18} color={COLORS.primary} />
            </View>
            <View style={styles.legalContent}>
              <Text style={styles.legalLabel}>{t('investor.official_email')}</Text>
              <Text style={styles.legalValue}>{investor.email || 'not_provided@system.com'}</Text>
            </View>
          </View>
        </GlassView>

        {/* DOCUMENT PREVIEW */}
        <Text style={styles.sectionTitle}>{t('investor.digital_documents')}</Text>
        <View style={styles.docGrid}>
          <TouchableOpacity style={styles.docCard}>
            <View style={styles.docIcon}>
              <Image source={{ uri: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=200' }} style={styles.docImage} />
            </View>
            <Text style={styles.docLabel}>{t('investor.user_photo')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.docCard}>
            <View style={styles.docIcon}>
              <LinearGradient colors={['#f1f5f9', '#e2e8f0']} style={styles.docPlaceholder}>
                <CreditCard size={24} color={COLORS.textLight} />
              </LinearGradient>
            </View>
            <Text style={styles.docLabel}>{t('investor.aadhaar_front')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.docCard}>
            <View style={styles.docIcon}>
              <LinearGradient colors={['#f1f5f9', '#e2e8f0']} style={styles.docPlaceholder}>
                <CreditCard size={24} color={COLORS.textLight} />
              </LinearGradient>
            </View>
            <Text style={styles.docLabel}>{t('investor.aadhaar_back')}</Text>
          </TouchableOpacity>
        </View>

        {/* ACTIONS */}
        <View style={styles.actionRow}>
          <Button 
            mode="contained" 
            icon="shield-key"
            onPress={() => navigation.navigate('Credentials', { investorId: investor.id, investorName: investor.name })}
            style={styles.actionBtn}
          >
            {t('investor.manage_credentials')}
          </Button>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#FFF',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 14,
    color: COLORS.textLight,
    fontWeight: '600',
    letterSpacing: 1,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.error,
    marginTop: 20,
    letterSpacing: 2,
  },
  errorText: {
    textAlign: 'center',
    color: COLORS.textLight,
    marginTop: 8,
    marginBottom: 24,
    fontSize: 14,
    lineHeight: 20,
  },
  backBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 20,
  },
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  headerNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  profileHeader: {
    alignItems: 'center',
    marginTop: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  avatar: {
    backgroundColor: '#FFF',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  avatarLabel: {
    color: COLORS.primary,
    fontWeight: '900',
  },
  statusIndicator: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
    borderColor: '#FFF',
  },
  name: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFF',
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: 'row',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  content: {
    flex: 1,
  },
  scrollPadding: {
    padding: 20,
    paddingBottom: 50,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.primary,
    marginTop: 24,
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  infoCard: {
    width: (width - 52) / 2,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  infoLabel: {
    fontSize: 10,
    color: COLORS.textLight,
    fontWeight: '700',
    marginTop: 8,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '800',
    marginTop: 2,
  },
  legalCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legalIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  legalContent: {
    flex: 1,
  },
  legalLabel: {
    fontSize: 11,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  legalValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '800',
    marginTop: 2,
  },
  divider: {
    marginVertical: 15,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  docGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  docCard: {
    width: (width - 60) / 3,
    alignItems: 'center',
  },
  docIcon: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#f1f5f9',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  docImage: {
    width: '100%',
    height: '100%',
  },
  docPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  docLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textLight,
  },
  actionRow: {
    marginTop: 30,
  },
  actionBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 6,
  }
});
