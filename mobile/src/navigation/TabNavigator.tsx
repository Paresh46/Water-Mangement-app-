import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AdminDashboard } from '../screens/dashboard/AdminDashboard';
import { CityManagement } from '../screens/city/CityManagement';
import { InvestorList } from '../screens/investor/InvestorList';
import { AnalyticsDashboard } from '../screens/analytics/AnalyticsDashboard';
import { AdminProfile } from '../screens/profile/AdminProfile';
import { DriverManagementScreen } from '../screens/driver/DriverManagementScreen';
import { LocalInvestorManagement } from '../screens/localInvestor/LocalInvestorManagement';
import { MainTabParamList } from './types';
import { LayoutDashboard, Map, Users, BarChart3, User, Menu, Truck, UserCheck, FileEdit } from 'lucide-react-native';
import { TouchableOpacity, View, Text, Platform, useWindowDimensions, StyleSheet } from 'react-native';
import { DrawerActions } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { useDispatch } from 'react-redux';
import { toggleSidebar } from '../store/uiSlice';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from '../components/LanguageToggle';

const Tab = createBottomTabNavigator<MainTabParamList>();

/**
 * 🎨 THEME TOKENS: ENTERPRISE DARK GLASS
 */
const THEME = {
  bg: '#020617',
  glass: 'rgba(15, 23, 42, 0.8)',
  primary: '#6366F1',
  textDim: '#94A3B8',
  border: 'rgba(255, 255, 255, 0.08)'
};

export const TabNavigator = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 1024;

  return (
    <Tab.Navigator
      screenOptions={({ route, navigation }) => ({
        tabBarShowLabel: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 30,
          left: 20,
          right: 20,
          backgroundColor: Platform.OS === 'ios' ? 'transparent' : THEME.glass,
          borderRadius: 24,
          height: 72,
          paddingBottom: 0,
          paddingTop: 0,
          borderTopWidth: 1,
          borderColor: THEME.border,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.4,
          shadowRadius: 20,
        },
        tabBarBackground: () => (
          Platform.OS === 'ios' ? (
            <BlurView intensity={80} tint="dark" style={{ ...StyleSheet.absoluteFillObject, borderRadius: 24, overflow: 'hidden' }} />
          ) : (
            <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: THEME.glass, borderRadius: 24 }} />
          )
        ),
        tabBarIcon: ({ focused }) => {
          let IconComponent;
          let label = '';
          
          switch (route.name) {
            case 'Dashboard': IconComponent = LayoutDashboard; label = t('tab_core'); break;
            case 'Cities': IconComponent = Map; label = t('tab_hubs'); break;
            case 'Investors': IconComponent = Users; label = t('tab_network'); break;
            case 'Reports': IconComponent = BarChart3; label = t('tab_insight'); break;
            case 'Profile': IconComponent = User; label = t('tab_admin'); break;
            case 'DriverLogs': IconComponent = Truck; label = t('tab_fleet'); break;
            case 'LocalInvestors': IconComponent = UserCheck; label = t('tab_local_invest'); break;
            default: IconComponent = LayoutDashboard; label = '';
          }

          if (focused) {
            return (
              <View style={styles.activeTab}>
                <IconComponent size={20} color={THEME.primary} strokeWidth={2.5} />
                <Text style={styles.activeLabel}>{label}</Text>
              </View>
            );
          }

          return (
            <View style={styles.inactiveTab}>
               <IconComponent size={20} color={THEME.textDim} strokeWidth={2} />
            </View>
          );
        },
        headerStyle: {
          backgroundColor: THEME.bg,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: THEME.border,
        },
        headerTitleStyle: {
          fontWeight: '900',
          color: '#FFF',
          fontSize: 14,
          letterSpacing: 2,
        },
        headerLeft: () => (
          <TouchableOpacity 
            onPress={() => {
              if (isLargeScreen) {
                dispatch(toggleSidebar());
              } else {
                navigation.dispatch(DrawerActions.openDrawer());
              }
            }}
            style={{ marginLeft: 20, padding: 8 }}
          >
            <Menu size={20} color="#FFF" />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <View style={{ marginRight: 20 }}>
            <LanguageToggle />
          </View>
        ),
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={AdminDashboard} 
        options={{ headerShown: false }}
      />
      <Tab.Screen name="Cities" component={CityManagement} options={{ title: t('navigation.network_hubs').toUpperCase() }} />
      <Tab.Screen name="Investors" component={InvestorList} options={{ title: t('navigation.distributors').toUpperCase() }} />
      <Tab.Screen name="LocalInvestors" component={LocalInvestorManagement} options={{ title: t('navigation.local_investors').toUpperCase() }} />
      <Tab.Screen name="Reports" component={AnalyticsDashboard} options={{ headerShown: false }} />
      <Tab.Screen name="Profile" component={AdminProfile} />
      <Tab.Screen name="DriverLogs" component={DriverManagementScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  activeTab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  activeLabel: {
    marginLeft: 8,
    color: '#FFF',
    fontWeight: '800',
    fontSize: 11,
    letterSpacing: 0.5
  },
  inactiveTab: {
    padding: 10,
    opacity: 0.8
  },
});
