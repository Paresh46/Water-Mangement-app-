import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Dimensions, Platform, Switch } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { 
  User, Shield, Bell, Lock, LogOut, ChevronRight, 
  Settings, LayoutDashboard, CreditCard, HelpCircle, 
  Mail, Globe 
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import { useNavigation } from '@react-navigation/native';
import { Divider } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export const AdminProfile = () => {
  const { user, clearAuth } = useAuthStore();
  const navigation = useNavigation<any>();
  const { t, i18n } = useTranslation();
  const [notifications, setNotifications] = React.useState(true);
  const [faceId, setFaceId] = React.useState(true);

  const toggleLanguage = async () => {
    const newLang = i18n.language === 'en' ? 'gu' : 'en';
    await i18n.changeLanguage(newLang);
    await AsyncStorage.setItem('user-language', newLang);
  };

  const handleLogout = async () => {
    const performSignOut = async () => {
      try {
        await clearAuth();
      } catch (e) {
        console.error('[AdminProfile] signOut failed:', e);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(t('common.confirm_logout'))) {
        await performSignOut();
      }
    } else {
      Alert.alert(t('common.logout'), t('common.confirm_logout'), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.logout'), style: 'destructive', onPress: performSignOut },
      ]);
    }
  };

  const SettingRow = ({ icon: Icon, title, right, onPress }: any) => (
    <TouchableOpacity style={styles.settingRow} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.settingLeft}>
        <View style={styles.iconBox}>
          <Icon size={18} color={COLORS.primary} />
        </View>
        <Text style={styles.settingTitle}>{title}</Text>
      </View>
      {right ? right : <ChevronRight size={18} color={COLORS.textLight} />}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* SaaS Profile Header */}
      <View style={styles.profileHeader}>
        <LinearGradient
          colors={COLORS.gradient as unknown as [string, string]}
          style={styles.headerBg}
        />
        <View style={styles.profileCard}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name?.[0] || 'A'}</Text>
            </View>
            <TouchableOpacity style={styles.editBtn}>
              <Settings size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{user?.name || 'Harishj'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'admin@watermgmt.io'}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{t('profile.role_admin')}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>{t('profile.account_management')}</Text>
        <View style={styles.groupCard}>
          <SettingRow 
            icon={LayoutDashboard} 
            title={t('navigation.dashboard')} 
            onPress={() => navigation.navigate('Dashboard')}
          />
          <Divider style={styles.divider} />
          <SettingRow icon={User} title={t('profile.personal_info')} />
          <Divider style={styles.divider} />
          <SettingRow icon={Shield} title={t('profile.security')} />
          <Divider style={styles.divider} />
          <SettingRow icon={CreditCard} title={t('profile.billing')} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>{t('profile.preferences')}</Text>
        <View style={styles.groupCard}>
          <SettingRow 
            icon={Bell} 
            title={t('profile.push_notifications')} 
            right={<Switch value={notifications} onValueChange={setNotifications} color={COLORS.secondary} />} 
          />
          <Divider style={styles.divider} />
          <SettingRow 
            icon={Lock} 
            title={t('profile.biometric_login')} 
            right={<Switch value={faceId} onValueChange={setFaceId} color={COLORS.secondary} />} 
          />
          <Divider style={styles.divider} />
          <SettingRow 
            icon={Globe} 
            title={t('profile.language')} 
            right={
              <TouchableOpacity onPress={toggleLanguage} style={styles.langToggle}>
                <Text style={styles.langToggleText}>{i18n.language === 'en' ? 'ENG' : 'ગુજરાતી'}</Text>
              </TouchableOpacity>
            } 
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>{t('profile.support_legal')}</Text>
        <View style={styles.groupCard}>
          <SettingRow icon={HelpCircle} title={t('profile.help_center')} />
          <Divider style={styles.divider} />
          <SettingRow icon={Mail} title={t('profile.contact_support')} />
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <LogOut size={20} color={COLORS.error} />
        <Text style={styles.logoutText}>{t('profile.sign_out')}</Text>
      </TouchableOpacity>

      <Text style={styles.versionText}>{t('profile.version')}</Text>
      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: 40,
  },
  profileHeader: {
    height: 280,
    position: 'relative',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerBg: {
    width: '100%',
    height: 180,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  profileCard: {
    position: 'absolute',
    top: 80,
    width: width - 40,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  avatarWrapper: {
    position: 'relative',
    marginTop: -64,
    marginBottom: 15,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFF',
  },
  editBtn: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: COLORS.secondary,
    width: 28,
    height: 28,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  userName: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
  },
  userEmail: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 2,
    fontWeight: '500',
  },
  roleBadge: {
    marginTop: 15,
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 25,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textLight,
    letterSpacing: 1,
    marginBottom: 10,
    marginLeft: 5,
  },
  groupCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.03)',
    marginHorizontal: 16,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    marginHorizontal: 20,
    padding: 16,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.error + '10',
  },
  logoutText: {
    marginLeft: 10,
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.error,
  },
  versionText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: '500',
  },
  langToggle: {
    backgroundColor: COLORS.secondary + '15',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.secondary + '30',
  },
  langToggleText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.secondary,
  },
});
