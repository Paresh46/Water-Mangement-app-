import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Menu, Divider, Avatar, ActivityIndicator } from 'react-native-paper';
import { LogOut, User, Settings, Shield, LogIn } from 'lucide-react-native';
import { useAuthStore } from '../store/authStore';
import { COLORS, BORDER_RADIUS } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';

export const ProfileMenu = () => {
  const { authState, user, clearAuth } = useAuthStore();
  const [visible, setVisible] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigation = useNavigation<any>();

  const openMenu = () => !isLoggingOut && setVisible(true);
  const closeMenu = () => setVisible(false);

  const handleLogout = () => {
    closeMenu();
    Alert.alert(
      '🔒 SYSTEM TERMINATION',
      'Are you sure you want to logout? This will revoke all active distribution permissions for this device.',
      [
        { text: 'Keep Session', style: 'cancel' },
        { 
          text: 'Logout Now', 
          style: 'destructive', 
          onPress: async () => {
            setIsLoggingOut(true);
            try {
              // Micro-delay for a snappy but smooth transition
              await new Promise(resolve => setTimeout(resolve, 200));
              await clearAuth();
            } finally {
              setIsLoggingOut(false);
            }
          } 
        }
      ]
    );
  };

  // 🛡️ STRICT GATE: If not authenticated, do NOT show the login button here.
  // The root navigator handles the Auth redirect.
  if (authState !== 'ADMIN' && authState !== 'DRIVER') {
    return null;
  }

  return (
    <View style={styles.container}>
      {isLoggingOut && <ActivityIndicator size="small" color={COLORS.secondary} style={{ marginRight: 10 }} />}
      <Menu
        visible={visible}
        onDismiss={closeMenu}
        anchor={
          <TouchableOpacity onPress={openMenu} style={styles.avatarTrigger}>
            <View style={styles.avatarWrapper}>
              <Text style={styles.avatarText}>{user?.name?.[0] || 'H'}</Text>
              <View style={styles.onlineStatus} />
            </View>
          </TouchableOpacity>
        }
        contentStyle={styles.menuContent}
      >
        <View style={styles.menuHeader}>
          <Text style={styles.menuUserName}>{user?.name || 'Administrator'}</Text>
          <Text style={styles.menuUserRole}>{user?.role || 'Super Admin'}</Text>
        </View>
        <Divider style={styles.divider} />
        
        <Menu.Item 
          leadingIcon={() => <User size={18} color={COLORS.text} />} 
          onPress={() => { closeMenu(); navigation.navigate('Profile'); }} 
          title="My Profile" 
          titleStyle={styles.menuItemText}
        />
        <Menu.Item 
          leadingIcon={() => <Settings size={18} color={COLORS.text} />} 
          onPress={closeMenu} 
          title="Account Settings" 
          titleStyle={styles.menuItemText}
        />
        <Menu.Item 
          leadingIcon={() => <Shield size={18} color={COLORS.text} />} 
          onPress={closeMenu} 
          title="Security Privacy" 
          titleStyle={styles.menuItemText}
        />
        
        <Divider style={styles.divider} />
        
        <Menu.Item 
          leadingIcon={() => <LogOut size={18} color={COLORS.error} />} 
          onPress={handleLogout} 
          title="Logout" 
          titleStyle={[styles.menuItemText, { color: COLORS.error, fontWeight: '800' }]}
        />
      </Menu>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarTrigger: {
    marginLeft: 10,
  },
  avatarWrapper: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    borderWidth: 2,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  avatarText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '900',
  },
  onlineStatus: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  loginText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 13,
  },
  menuContent: {
    backgroundColor: '#FFF',
    borderRadius: BORDER_RADIUS.lg,
    marginTop: 45,
    paddingVertical: 8,
    width: 220,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  menuHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuUserName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  menuUserRole: {
    fontSize: 11,
    color: COLORS.textLight,
    fontWeight: '600',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
  },
  divider: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    marginVertical: 4,
  },
});
