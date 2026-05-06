import React from 'react';
import { View, Text, StyleSheet, Share } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { GlassView } from '../../components/GlassView';
import { GradientCard } from '../../components/GradientCard';
import { Key, Copy, Share2, ShieldCheck, Phone as WhatsApp } from 'lucide-react-native';
import { Button, IconButton } from 'react-native-paper';
import * as Clipboard from 'expo-clipboard';
import { useNavigation } from '@react-navigation/native';

export const CredentialsScreen = ({ route }: any) => {
  const navigation = useNavigation<any>();
  // Mock data if params are missing
  const { investorName = 'Rajesh Kumar', loginId = 'INV_AHMD_1024', password = 'Wtr@5489' } = route.params || {};

  const copyToClipboard = async (text: string) => {
    await Clipboard.setStringAsync(text);
    // You could show a toast here
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Welcome to Water Management System!\n\nInvestor: ${investorName}\nLogin ID: ${loginId}\nPassword: ${password}\n\nPlease keep these credentials secure.`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ShieldCheck size={60} color={COLORS.primary} />
        <Text style={styles.title}>Investor Credentials</Text>
        <Text style={styles.subtitle}>Auto-generated secure access details</Text>
      </View>

      <GradientCard style={styles.card}>
        <View style={styles.credentialRow}>
          <View>
            <Text style={styles.label}>LOGIN ID</Text>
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
          <View>
            <Text style={styles.label}>PASSWORD</Text>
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
          Share on WhatsApp
        </Button>

        <Button 
          mode="outlined" 
          icon="share-variant" 
          onPress={handleShare}
          style={styles.actionButton}
        >
          Share Other
        </Button>

        <Button 
          mode="text" 
          onPress={() => {}} 
          textColor={COLORS.error}
          style={styles.resetButton}
        >
          Reset Password
        </Button>

        <Button 
          mode="contained" 
          onPress={() => navigation.navigate('App')} 
          style={styles.dashboardButton}
          contentStyle={{ height: 50 }}
        >
          Back to Dashboard
        </Button>
      </View>

      <GlassView intensity={5} style={styles.infoBox}>
        <Key size={20} color={COLORS.primary} />
        <Text style={styles.infoText}>
          Credentials are encrypted and secure. You can disable this login at any time from the investor profile.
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
