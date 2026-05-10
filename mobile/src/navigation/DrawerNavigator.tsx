import React from 'react';
import { createDrawerNavigator, DrawerContentScrollView } from '@react-navigation/drawer';
import { TabNavigator } from './TabNavigator';
import { COLORS, SHADOWS } from '../constants/theme';
import { View, Text, StyleSheet, Alert, TouchableOpacity, useWindowDimensions, Platform } from 'react-native';
import { 
  User, 
  LogOut, 
  LayoutDashboard, 
  Map, 
  Users, 
  BarChart3, 
  Truck, 
  ShieldCheck,
  ChevronRight,
  Circle,
  UserCheck,
} from 'lucide-react-native';
import { useAuthStore } from '../store/authStore';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/reduxStore';
import { Avatar } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import Animated, { FadeIn, SlideInLeft } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from '../components/LanguageToggle';

const Drawer = createDrawerNavigator();

/**
 * 🍱 Premium Drawer Item
 */
const DrawerItemCustom = ({ label, icon: Icon, onPress, active, collapsed }: any) => (
  <TouchableOpacity 
    onPress={onPress} 
    style={[
      styles.drawerItem, 
      active && styles.activeDrawerItem,
      collapsed && { justifyContent: 'center', paddingHorizontal: 0, marginHorizontal: 8 }
    ]}
    activeOpacity={0.7}
  >
    <View style={[styles.itemContent, collapsed && { marginRight: 0, justifyContent: 'center' }]}>
      <View style={[
        styles.iconBox, 
        active ? { backgroundColor: '#6366F1' } : { backgroundColor: 'rgba(255,255,255,0.03)' },
        collapsed && { marginRight: 0, width: 44, height: 44 }
      ]}>
        <Icon 
          size={collapsed ? 22 : 18} 
          color={active ? '#FFF' : '#94A3B8'} 
          strokeWidth={active ? 2.5 : 2} 
        />
      </View>
      {!collapsed && (
        <Animated.View entering={FadeIn.duration(200)}>
          <Text style={[styles.itemLabel, active && styles.activeItemLabel]}>{label}</Text>
        </Animated.View>
      )}
    </View>
    {!collapsed && active && (
      <Animated.View entering={FadeIn} style={styles.activeIndicator} />
    )}
  </TouchableOpacity>
);

const CustomDrawerContent = (props: any) => {
  const { user, signOut } = useAuthStore();
  const { t } = useTranslation();
  const isSidebarCollapsed = useSelector((state: RootState) => state.ui.isSidebarCollapsed);
  
  const state = props.state;
  const activeRoute = state.routes[state.index].name;

  const handleLogout = async () => {
    const performSignOut = async () => {
      try {
        await signOut();
      } catch (e) {
        console.error('[Drawer] signOut failed:', e);
      }
    };

    if (Platform.OS === 'web') {
      // Alert.alert is a no-op on web — use native browser confirm
      if (window.confirm(t('navigation.confirm_revocation'))) {
        await performSignOut();
      }
    } else {
      Alert.alert(t('navigation.terminate_session'), t('navigation.confirm_revocation'), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.logout'), style: 'destructive', onPress: performSignOut },
      ]);
    }
  };

  const menuItems = [
    { label: t('navigation.control_center'), icon: LayoutDashboard, route: 'Dashboard' },
    { label: t('navigation.network_hubs'), icon: Map, route: 'Cities' },
    { label: t('navigation.distributors'), icon: Users, route: 'Investors' },
    { label: t('navigation.local_investors'), icon: UserCheck, route: 'LocalInvestors' },
    { label: t('navigation.fleet_logs'), icon: Truck, route: 'DriverLogs' },
    { label: t('navigation.performance'), icon: BarChart3, route: 'Reports' },
    { label: t('profile.title'), icon: User, route: 'Profile' },
  ];

  return (
    <View style={styles.drawerContainer}>
      {/* 👑 ENTERPRISE PROFILE NODE */}
      <View style={[styles.profileNode, isSidebarCollapsed && { paddingHorizontal: 0, alignItems: 'center' }]}>
        <LinearGradient
          colors={['#1E293B', '#0F172A']}
          style={styles.profileGradient}
        >
          <View style={[styles.profileInfo, isSidebarCollapsed && { flexDirection: 'column', gap: 10 }]}>
            <View style={styles.avatarWrapper}>
              <Avatar.Text 
                size={isSidebarCollapsed ? 38 : 48} 
                label={user?.name?.[0] || 'A'} 
                style={styles.avatar}
                labelStyle={styles.avatarLabel}
              />
              <View style={styles.onlineStatus} />
            </View>
            {!isSidebarCollapsed && (
              <View style={styles.textWrapper}>
                <Text style={styles.userName} numberOfLines={1}>{user?.name || 'Administrator'}</Text>
                <View style={styles.roleTag}>
                  <ShieldCheck size={10} color="#10B981" />
                  <Text style={styles.roleText}>{t('navigation.verified_admin')}</Text>
                </View>
              </View>
            )}
          </View>
        </LinearGradient>
      </View>

      <DrawerContentScrollView {...props} style={styles.itemsScroll} contentContainerStyle={{ paddingVertical: 20 }}>
        {!isSidebarCollapsed && <Text style={styles.sectionLabel}>{t('navigation.core_systems')}</Text>}
        {menuItems.map((item) => {
          const isFocused = activeRoute === 'MainTabs' && props.state.routes[props.state.index].state?.routes[props.state.routes[props.state.index].state?.index ?? 0]?.name === item.route;

          return (
            <DrawerItemCustom
              key={item.label}
              label={item.label}
              icon={item.icon}
              onPress={() => props.navigation.navigate('MainTabs', { screen: item.route })}
              active={isFocused}
              collapsed={isSidebarCollapsed}
            />
          );
        })}
      </DrawerContentScrollView>

      {/* 🚪 SYSTEM TERMINATION NODE */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={18} color="#EF4444" />
          {!isSidebarCollapsed && <Text style={styles.logoutText}>{t('navigation.terminate_session')}</Text>}
        </TouchableOpacity>
        
        {!isSidebarCollapsed && (
          <View style={styles.drawerLanguageToggle}>
            <LanguageToggle />
          </View>
        )}

        {!isSidebarCollapsed && (
          <Text style={styles.versionInfo}>{t('profile.version')}</Text>
        )}
      </View>
    </View>
  );
};

export const DrawerNavigator = () => {
  const { width } = useWindowDimensions();
  const isSidebarCollapsed = useSelector((state: RootState) => state.ui.isSidebarCollapsed);
  const isLargeScreen = width >= 1024;

  const drawerWidth = isLargeScreen 
    ? (isSidebarCollapsed ? 80 : 280) 
    : 300;

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: isLargeScreen ? 'permanent' : 'front',
        drawerStyle: {
          width: drawerWidth,
          backgroundColor: '#020617',
          borderRightWidth: 1,
          borderRightColor: 'rgba(255,255,255,0.05)',
        },
        overlayColor: 'rgba(0, 0, 0, 0.7)',
      }}
    >
      <Drawer.Screen name="MainTabs" component={TabNavigator} />
    </Drawer.Navigator>
  );
};

const styles = StyleSheet.create({
  drawerContainer: { flex: 1, backgroundColor: '#020617' },
  profileNode: { padding: 20, paddingTop: 60 },
  profileGradient: { 
    borderRadius: 20, 
    padding: 16, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.08)' 
  },
  profileInfo: { flexDirection: 'row', alignItems: 'center' },
  avatarWrapper: { position: 'relative' },
  avatar: { backgroundColor: '#6366F1' },
  avatarLabel: { color: '#FFF', fontWeight: '900' },
  onlineStatus: { 
    position: 'absolute', 
    bottom: 0, 
    right: 0, 
    width: 12, 
    height: 12, 
    borderRadius: 6, 
    backgroundColor: '#10B981', 
    borderWidth: 2, 
    borderColor: '#0F172A' 
  },
  textWrapper: { marginLeft: 16, flex: 1 },
  userName: { color: '#F1F5F9', fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  roleTag: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(16, 185, 129, 0.1)', 
    paddingHorizontal: 8, 
    paddingVertical: 2, 
    borderRadius: 6, 
    marginTop: 4,
    alignSelf: 'flex-start',
    gap: 4
  },
  roleText: { color: '#10B981', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  itemsScroll: { flex: 1 },
  sectionLabel: { 
    color: '#475569', 
    fontSize: 10, 
    fontWeight: '900', 
    letterSpacing: 2, 
    marginLeft: 28, 
    marginBottom: 16 
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 12,
    borderRadius: 14,
    marginBottom: 6,
  },
  activeDrawerItem: { backgroundColor: 'rgba(99, 102, 241, 0.1)' },
  itemContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  itemLabel: { fontSize: 14, color: '#94A3B8', fontWeight: '600', letterSpacing: 0.3 },
  activeItemLabel: { color: '#F1F5F9', fontWeight: '700' },
  activeIndicator: { 
    width: 4, 
    height: 20, 
    backgroundColor: '#6366F1', 
    borderRadius: 4,
    shadowColor: '#6366F1',
    shadowOpacity: 0.5,
    shadowRadius: 10
  },
  footer: { 
    padding: 20, 
    borderTopWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)', 
    paddingBottom: 40 
  },
  logoutBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(239, 68, 68, 0.05)', 
    padding: 14, 
    borderRadius: 14, 
    gap: 12 
  },
  logoutText: { color: '#EF4444', fontWeight: '800', fontSize: 13, letterSpacing: 0.5 },
  versionInfo: { 
    textAlign: 'center', 
    color: '#334155', 
    fontSize: 9, 
    fontWeight: '700', 
    marginTop: 16, 
    letterSpacing: 2 
  },
  drawerLanguageToggle: {
    marginTop: 16,
    alignItems: 'center',
  },
});
