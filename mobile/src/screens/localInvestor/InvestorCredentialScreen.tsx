/**
 * InvestorCredentialScreen.tsx
 *
 * Admin-facing credential management panel for a specific Local Investor.
 * Features: view, copy, WhatsApp share, other share, reset password, disable login.
 *
 * PURELY ADDITIVE — zero changes to existing screens, slices, or APIs.
 * Route name: 'InvestorCredential'  (add to your navigator)
 * Params: { investorId: string }
 */

import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, Alert, StatusBar, Share, Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronLeft, ShieldCheck, Copy, Share2, RefreshCw,
  ToggleLeft, ToggleRight, MapPin, Phone, CheckCircle2, Lock, Unlock,
} from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/reduxStore';
import {
  resetInvestorPassword,
  toggleLocalInvestorStatus,
} from '../../store/localInvestorSlice';
import * as Clipboard from 'expo-clipboard';
import { ActivityIndicator } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

const THEME = {
  bg: '#020617',
  card: '#0B1220',
  primary: '#6366F1',
  secondary: '#10B981',
  accent: '#F59E0B',
  error: '#EF4444',
  border: 'rgba(255,255,255,0.08)',
  textMain: '#F1F5F9',
  textDim: '#94A3B8',
};

export const InvestorCredentialScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();

  const { investorId } = route.params || {};
  const investor = useSelector((s: RootState) =>
    s.localInvestors.investors.find(i => i.id === investorId)
  );

  const [copied, setCopied] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [toggling, setToggling] = useState(false);

  // ── Copy to clipboard ──────────────────────────────────────────────────────
  const copyField = useCallback(async (value: string, key: string) => {
    await Clipboard.setStringAsync(value);
    setCopied(key);
    setTimeout(() => setCopied(null), 2500);
  }, []);

  // ── WhatsApp share ─────────────────────────────────────────────────────────
  const shareWhatsApp = useCallback(async () => {
    if (!investor) return;
    const message =
      `🌊 *Water Management System*\n\n` +
      `Investor: *${investor.full_name}*\n` +
      `City: *${investor.city}*\n\n` +
      `🔐 *Login Credentials*\n` +
      `Login ID: \`${investor.login_id}\`\n` +
      `Password: \`${investor.password_plain}\`\n\n` +
      `Please keep these credentials secure.`;

    const url = `whatsapp://send?text=${encodeURIComponent(message)}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('WhatsApp Not Found', 'WhatsApp is not installed on this device.');
    }
  }, [investor]);

  // ── Generic share ──────────────────────────────────────────────────────────
  const shareGeneric = useCallback(async () => {
    if (!investor) return;
    try {
      await Share.share({
        message:
          `Water Management – Investor Access\n\n` +
          `Name: ${investor.full_name}\n` +
          `City: ${investor.city}\n` +
          `Login ID: ${investor.login_id}\n` +
          `Password: ${investor.password_plain}\n\n` +
          `Please keep these credentials secure.`,
        title: `Investor Credentials – ${investor.full_name}`,
      });
    } catch (e) {
      console.error('[Share]', e);
    }
  }, [investor]);

  // ── Reset password ─────────────────────────────────────────────────────────
  const handleResetPassword = useCallback(() => {
    const doReset = async () => {
      setResetting(true);
      try {
        await dispatch(resetInvestorPassword(investorId)).unwrap();
        Alert.alert('✅ Password Reset', 'A new secure password has been generated and saved.');
      } catch (e: any) {
        Alert.alert('Error', typeof e === 'string' ? e : 'Reset failed. Please try again.');
      } finally {
        setResetting(false);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Reset this investor\'s password? A new one will be auto-generated.')) doReset();
    } else {
      Alert.alert(
        '🔄 Reset Password',
        `Generate a new secure password for ${investor?.full_name}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Reset', style: 'destructive', onPress: doReset },
        ]
      );
    }
  }, [dispatch, investorId, investor]);

  // ── Toggle status (Disable / Enable) ──────────────────────────────────────
  const handleToggleStatus = useCallback(async () => {
    if (!investor) return;
    const next = investor.status === 'Active' ? 'Inactive' : 'Active';
    const action = next === 'Active' ? 'Enable' : 'Disable';

    const doToggle = async () => {
      setToggling(true);
      try {
        await dispatch(toggleLocalInvestorStatus({ id: investorId, status: next })).unwrap();
      } catch (e: any) {
        Alert.alert('Error', typeof e === 'string' ? e : 'Status change failed.');
      } finally {
        setToggling(false);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`${action} login for ${investor.full_name}?`)) doToggle();
    } else {
      Alert.alert(
        `${action} Login`,
        `${action} portal access for ${investor.full_name}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: action, style: next === 'Inactive' ? 'destructive' : 'default', onPress: doToggle },
        ]
      );
    }
  }, [dispatch, investorId, investor]);

  // ── Guard ──────────────────────────────────────────────────────────────────
  if (!investor) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: THEME.textDim }}>Investor not found.</Text>
      </View>
    );
  }

  const isActive = investor.status === 'Active';

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#020617', '#0F172A']} style={StyleSheet.absoluteFill} />

      {/* HEADER */}
      <LinearGradient
        colors={['#4F46E5', '#7C3AED']}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <View style={styles.navRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ChevronLeft color="#FFF" size={22} />
          </TouchableOpacity>
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.headerTitle}>INVESTOR CREDENTIALS</Text>
            <Text style={styles.headerSub}>{investor.full_name}</Text>
          </View>
          <View style={styles.statusPillHeader}>
            <View style={[
              styles.statusDot,
              { backgroundColor: isActive ? THEME.secondary : THEME.error }
            ]} />
            <Text style={[
              styles.statusTextHeader,
              { color: isActive ? THEME.secondary : THEME.error }
            ]}>
              {isActive ? 'ACTIVE' : 'DISABLED'}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >

        {/* COPIED BANNER */}
        {copied && (
          <View style={styles.copiedBanner}>
            <CheckCircle2 size={14} color={THEME.secondary} />
            <Text style={styles.copiedText}>Copied to clipboard!</Text>
          </View>
        )}

        {/* CREDENTIAL CARD */}
        <LinearGradient colors={['#4F46E5', '#7C3AED']} style={styles.credCard}>
          <View style={styles.credHeader}>
            <ShieldCheck size={20} color="rgba(255,255,255,0.8)" />
            <Text style={styles.credCardTitle}>SECURE CREDENTIALS</Text>
            <Text style={styles.credGeneratedAt}>
              {new Date(investor.created_at).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })}
            </Text>
          </View>

          {/* Investor Name */}
          <CredRow
            label="INVESTOR NAME"
            value={investor.full_name}
            fieldKey="name"
            copied={copied}
            onCopy={copyField}
            showCopy
          />
          <CredDivider />

          {/* Login ID */}
          <CredRow
            label="LOGIN ID"
            value={investor.login_id}
            fieldKey="login_id"
            copied={copied}
            onCopy={copyField}
            showCopy
            valueStyle={{ fontSize: 20, letterSpacing: 1 }}
          />
          <CredDivider />

          {/* Password */}
          <CredRow
            label="PASSWORD"
            value={investor.password_plain}
            fieldKey="password"
            copied={copied}
            onCopy={copyField}
            showCopy
            valueStyle={{ fontSize: 20, letterSpacing: 1 }}
          />
          <CredDivider />

          {/* City */}
          <CredRow
            label="ASSIGNED CITY"
            value={investor.city}
            fieldKey="city"
            copied={copied}
            onCopy={copyField}
          />
        </LinearGradient>

        {/* INFO CHIPS */}
        <View style={styles.chipsRow}>
          <View style={styles.chip}>
            <MapPin size={12} color={THEME.textDim} />
            <Text style={styles.chipText}>{investor.city}</Text>
          </View>
          {investor.mobile && (
            <View style={styles.chip}>
              <Phone size={12} color={THEME.textDim} />
              <Text style={styles.chipText}>{investor.mobile}</Text>
            </View>
          )}
          <View style={[
            styles.chip,
            { backgroundColor: isActive ? '#10B98115' : '#EF444415' }
          ]}>
            <Text style={[styles.chipText, { color: isActive ? THEME.secondary : THEME.error }]}>
              {investor.status}
            </Text>
          </View>
        </View>

        {/* ACTION BUTTONS */}
        <Text style={styles.sectionLabel}>ACTIONS</Text>

        {/* Share row */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={shareWhatsApp} activeOpacity={0.8}>
            <LinearGradient colors={['#25D36620', '#25D36610']} style={styles.actionBtnGrad}>
              <Share2 size={18} color="#25D366" />
              <Text style={[styles.actionBtnText, { color: '#25D366' }]}>WhatsApp</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={shareGeneric} activeOpacity={0.8}>
            <LinearGradient colors={[`${THEME.primary}20`, `${THEME.primary}10`]} style={styles.actionBtnGrad}>
              <Share2 size={18} color={THEME.primary} />
              <Text style={[styles.actionBtnText, { color: THEME.primary }]}>Share</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Reset Password */}
        <TouchableOpacity
          style={styles.wideBtn}
          onPress={handleResetPassword}
          disabled={resetting}
          activeOpacity={0.8}
        >
          <LinearGradient colors={[`${THEME.accent}25`, `${THEME.accent}10`]} style={styles.wideBtnGrad}>
            {resetting
              ? <ActivityIndicator size={18} color={THEME.accent} />
              : <RefreshCw size={18} color={THEME.accent} />
            }
            <Text style={[styles.wideBtnText, { color: THEME.accent }]}>
              {resetting ? 'Resetting...' : 'Reset Password'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Enable / Disable login */}
        <TouchableOpacity
          style={styles.wideBtn}
          onPress={handleToggleStatus}
          disabled={toggling}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={isActive ? [`${THEME.error}25`, `${THEME.error}10`] : [`${THEME.secondary}25`, `${THEME.secondary}10`]}
            style={styles.wideBtnGrad}
          >
            {toggling
              ? <ActivityIndicator size={18} color={isActive ? THEME.error : THEME.secondary} />
              : isActive
                ? <Lock size={18} color={THEME.error} />
                : <Unlock size={18} color={THEME.secondary} />
            }
            <Text style={[styles.wideBtnText, { color: isActive ? THEME.error : THEME.secondary }]}>
              {toggling
                ? 'Updating...'
                : isActive ? 'Disable Investor Login' : 'Enable Investor Login'
              }
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Security note */}
        <View style={styles.secNote}>
          <ShieldCheck size={14} color={THEME.secondary} />
          <Text style={styles.secNoteText}>
            Credentials are stored securely in Supabase.
            Disable login anytime to revoke access instantly.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
};

// ─── Sub-components ────────────────────────────────────────────────────────────

interface CredRowProps {
  label: string;
  value: string;
  fieldKey: string;
  copied: string | null;
  onCopy: (v: string, k: string) => void;
  showCopy?: boolean;
  valueStyle?: object;
}

const CredRow = ({ label, value, fieldKey, copied, onCopy, showCopy, valueStyle }: CredRowProps) => (
  <View style={credRowStyles.row}>
    <View style={{ flex: 1 }}>
      <Text style={credRowStyles.label}>{label}</Text>
      <Text style={[credRowStyles.value, valueStyle]}>{value}</Text>
    </View>
    {showCopy && (
      <TouchableOpacity
        onPress={() => onCopy(value, fieldKey)}
        style={credRowStyles.copyBtn}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Copy size={16} color={copied === fieldKey ? '#10B981' : 'rgba(255,255,255,0.5)'} />
      </TouchableOpacity>
    )}
  </View>
);

const credRowStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  label: { fontSize: 9, color: 'rgba(255,255,255,0.5)', fontWeight: '900', letterSpacing: 1.5, marginBottom: 4 },
  value: { fontSize: 17, color: '#FFF', fontWeight: '800' },
  copyBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 8, marginLeft: 10 },
});

const CredDivider = () => <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.12)', marginVertical: 14 }} />;

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  header: { paddingBottom: 20, paddingHorizontal: 20 },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: 13, fontWeight: '900', color: '#FFF', letterSpacing: 0.5 },
  headerSub: { fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: '600', marginTop: 2 },
  statusPillHeader: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusTextHeader: { fontSize: 9, fontWeight: '900', letterSpacing: 1 },

  scroll: { padding: 20 },
  copiedBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(16,185,129,0.1)', padding: 12,
    borderRadius: 12, borderWidth: 1, borderColor: 'rgba(16,185,129,0.2)',
    marginBottom: 16,
  },
  copiedText: { color: THEME.secondary, fontSize: 13, fontWeight: '700' },

  credCard: { borderRadius: 24, padding: 24, marginBottom: 16 },
  credHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  credCardTitle: { flex: 1, fontSize: 11, fontWeight: '900', color: 'rgba(255,255,255,0.7)', letterSpacing: 2 },
  credGeneratedAt: { fontSize: 9, color: 'rgba(255,255,255,0.4)', fontWeight: '700' },

  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 10, borderWidth: 1, borderColor: THEME.border,
  },
  chipText: { fontSize: 11, color: THEME.textDim, fontWeight: '700' },

  sectionLabel: {
    fontSize: 9, fontWeight: '900', color: THEME.textDim,
    letterSpacing: 2, marginBottom: 12,
  },

  actionsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  actionBtn: { flex: 1, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: THEME.border },
  actionBtnGrad: { paddingVertical: 16, alignItems: 'center', gap: 8 },
  actionBtnText: { fontSize: 13, fontWeight: '800' },

  wideBtn: { borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: THEME.border, marginBottom: 12 },
  wideBtnGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 16,
  },
  wideBtnText: { fontSize: 14, fontWeight: '800' },

  secNote: {
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
    backgroundColor: 'rgba(16,185,129,0.05)',
    padding: 14, borderRadius: 14,
    borderWidth: 1, borderColor: 'rgba(16,185,129,0.1)',
    marginTop: 8,
  },
  secNoteText: { flex: 1, fontSize: 12, color: THEME.textDim, lineHeight: 18 },
});

export default InvestorCredentialScreen;
