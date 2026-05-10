import React from 'react';
import { View, Text, StyleSheet, Share, Platform, Alert } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { GlassView } from '../../components/GlassView';
import { GradientCard } from '../../components/GradientCard';
import { Key, Copy, Share2, ShieldCheck, Phone as WhatsApp } from 'lucide-react-native';
import { Button, IconButton } from 'react-native-paper';
import * as Clipboard from 'expo-clipboard';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/reduxStore';
import { resetInvestorPassword } from '../../store/localInvestorSlice';

export const CredentialsScreen = ({ route }: any) => {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  
  const { investorId, investorName: paramName, loginId: paramLogin, password: paramPassword } = route.params || {};

  // 🔍 Dynamic Lookup (Redux)
  const localInvestor = useSelector((s: RootState) => 
    s.localInvestors.investors.find(i => i.id === investorId)
  );
  
  const regularInvestor = useSelector((s: RootState) => 
    s.investors.investors.find(i => i.id === investorId)
  );

  // Final Data Resolution
  const name = localInvestor?.full_name || regularInvestor?.name || paramName || 'Investor';
  const loginId = localInvestor?.login_id || regularInvestor?.login_id || paramLogin;
  const password = localInvestor?.password_plain || regularInvestor?.password_plain || paramPassword;

  const copyToClipboard = async (text: string) => {
    if (!text) return;
    await Clipboard.setStringAsync(text);
  };

  const handleShare = async () => {
    if (!loginId || !password) return;
    try {
      await Share.share({
        message: t('investor.share_message', { name, loginId, password }),
      });
    } catch (error) {
      console.log(error);
    }
  };

  const handleResetPassword = async () => {
    if (!investorId) return;
    
    const doReset = async () => {
      try {
        await dispatch(resetInvestorPassword(investorId)).unwrap();
        Alert.alert('✅ Success', 'A new secure password has been generated.');
      } catch (e: any) {
        Alert.alert('Error', typeof e === 'string' ? e : 'Reset failed');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Reset this investor\'s password?')) doReset();
    } else {
      Alert.alert('Reset Password', 'Generate a new secure password?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: doReset },
      ]);
    }
  };

  if (!loginId) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ShieldCheck size={48} color={COLORS.error} />
        <Text style={[styles.title, { color: COLORS.error }]}>Access Denied</Text>
        <Text style={styles.subtitle}>No credentials found for this record.</Text>
        <Button mode="contained" onPress={() => navigation.goBack()} style={{ marginTop: 20 }}>
          Go Back
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ShieldCheck size={60} color={COLORS.primary} />
        <Text style={styles.title}>{t('investor.investor_credentials')}</Text>
        <Text style={styles.subtitle}>{t('investor.auto_generated_secure_details')}</Text>
      </View>

      <GradientCard style={styles.card}>
        <View style={styles.credentialRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>{t('investor.login_id')}</Text>
            <Text style={styles.value}>{loginId}</Text>
          </View>
          <IconButton 
            icon="content-copy" 
            iconColor="#FFF" 
            onPress={() => copyToClipboard(loginId)} 
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.credentialRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>{t('investor.password')}</Text>
            <Text style={styles.value}>{password}</Text>
          </View>
          <IconButton 
            icon="content-copy" 
            iconColor="#FFF" 
            onPress={() => copyToClipboard(password)} 
          />
        </View>
      </GradientCard>

      <View style={styles.actions}>
        <Button 
          mode="contained" 
          icon="whatsapp" 
          onPress={handleShare}
          style={[styles.actionButton, { backgroundColor: '#25D366' }]}
        >
          {t('investor.share_whatsapp')}
        </Button>

        <Button 
          mode="outlined" 
          icon="share-variant" 
          onPress={handleShare}
          style={styles.actionButton}
        >
          {t('investor.share_other')}
        </Button>

        <Button 
          mode="text" 
          onPress={handleResetPassword} 
          textColor={COLORS.error}
          style={styles.resetButton}
        >
          {t('investor.reset_password')}
        </Button>

        <Button 
          mode="contained" 
          onPress={() => navigation.navigate('App')} 
          style={styles.dashboardButton}
          contentStyle={{ height: 50 }}
        >
          {t('investor.back_to_dashboard')}
        </Button>
      </View>

      <GlassView intensity={5} style={styles.infoBox}>
        <Key size={20} color={COLORS.primary} />
        <Text style={styles.infoText}>
          {t('investor.credentials_encrypted_info')}
        </Text>
      </GlassView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 16,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  card: {
    padding: 24,
    marginBottom: 30,
  },
  credentialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  value: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 20,
  },
  actions: {
    gap: 12,
  },
  actionButton: {
    borderRadius: BORDER_RADIUS.md,
  },
  resetButton: {
    marginTop: 10,
  },
  dashboardButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    marginTop: 10,
  },
  infoBox: {
    flexDirection: 'row',
    padding: 16,
    marginTop: 'auto',
    marginBottom: 20,
    alignItems: 'center',
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textLight,
    marginLeft: 12,
  },
});
