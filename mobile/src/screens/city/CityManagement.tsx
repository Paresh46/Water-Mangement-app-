import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Alert, Platform, ActivityIndicator } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import { Search, MapPin, ChevronRight, Map, Trash2, RefreshCw } from 'lucide-react-native';
import { FAB } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store/reduxStore';
import { loadCities, syncCities, deleteCityAsync, toggleCityStatusAsync } from '../../store/citySlice';
import { cityService, City } from '../../services/cityService';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';

export const CityManagement = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const { cities, loading } = useSelector((state: RootState) => state.cities);
  const { user } = useAuthStore();
  const { t } = useTranslation();
  const isAdmin = user?.role === 'Super Admin' || user?.role === 'admin';
  
  const [searchQuery, setSearchQuery] = useState('');
  const insets = useSafeAreaInsets();
  
  let tabBarHeight = 0;
  try {
    tabBarHeight = useBottomTabBarHeight();
  } catch (e) {
    tabBarHeight = 0;
  }

  const { investors } = useSelector((state: RootState) => state.investors);

  // 🔄 REAL-TIME INITIALIZATION
  useEffect(() => {
    dispatch(loadCities());

    const channel = cityService.subscribeToLocations(async () => {
      const updated = await cityService.fetchCities();
      dispatch(syncCities(updated));
    });

    return () => {
      channel.unsubscribe();
    };
  }, [dispatch]);

  const filteredCities = cities.filter(city => 
    city.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteCity = (id: string, name: string) => {
    const confirmDelete = () => {
      dispatch(deleteCityAsync(id))
        .unwrap()
        .catch(err => {
          Alert.alert(t('common.error'), err || 'Failed to purge data.');
        });
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`${t('city.permanent_purge')}\n\n${t('city.delete_city_confirm', { name })}`)) {
        confirmDelete();
      }
      return;
    }

    Alert.alert(
      t('city.permanent_purge'),
      t('city.delete_city_confirm', { name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.delete'), style: 'destructive', onPress: confirmDelete }
      ]
    );
  };

  const renderCityItem = ({ item }: { item: City }) => {
    const cityInvestorCount = investors.filter(
      inv => inv.city.toLowerCase().trim() === item.name.toLowerCase().trim()
    ).length;

    const status = item.is_active ? t('city.active') : t('city.inactive');

    return (
      <View style={styles.cityCard}>
        <View style={styles.cityMainInfo}>
          <View style={[styles.cityIcon, { backgroundColor: item.is_active ? COLORS.secondary + '10' : COLORS.textLight + '10' }]}>
            <MapPin size={22} color={item.is_active ? COLORS.secondary : COLORS.textLight} />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.cityName}>{item.name}</Text>
            <View style={styles.subInfo}>
              <Text style={styles.investorCount}>{t('city.investors_count', { count: cityInvestorCount })}</Text>
              <View style={styles.dot} />
              <Text style={styles.growthText}>{t('city.live_sync')}</Text>
            </View>
          </View>
        </View>
        <View style={styles.cityActions}>
          <TouchableOpacity 
            style={[styles.statusBadge, { backgroundColor: item.is_active ? COLORS.success + '15' : COLORS.textLight + '15' }]}
            onPress={() => dispatch(toggleCityStatusAsync({ id: item.id, status: item.is_active }))}
          >
            <Text style={[styles.statusBadgeText, { color: item.is_active ? COLORS.success : COLORS.textLight }]}>
              {status}
            </Text>
          </TouchableOpacity>

          {isAdmin && (
            <TouchableOpacity 
              onPress={() => handleDeleteCity(item.id, item.name)}
              style={styles.deleteBtn}
            >
              <Trash2 size={18} color={COLORS.error} />
            </TouchableOpacity>
          )}
          
          <ChevronRight size={18} color={COLORS.textLight} />
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>{t('city.city_master')}</Text>
            <Text style={styles.headerSubtitle}>{t('city.real_time_cloud_node_management')}</Text>
          </View>
          {loading && <ActivityIndicator color={COLORS.secondary} />}
        </View>
        
        <View style={styles.searchWrapper}>
          <Search size={20} color={COLORS.textLight} style={styles.searchIcon} />
          <TextInput
            placeholder={t('city.filter_hubs')}
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={COLORS.textLight}
          />
        </View>
      </View>

      <FlatList
        data={filteredCities}
        keyExtractor={item => item.id}
        renderItem={renderCityItem}
        onRefresh={() => dispatch(loadCities())}
        refreshing={loading}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: tabBarHeight + 100 + insets.bottom }
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Map size={48} color={COLORS.textLight} strokeWidth={1} />
            <Text style={styles.emptyText}>{loading ? t('city.syncing') : t('city.no_matching_hubs')}</Text>
          </View>
        }
      />

      <FAB
        icon="plus"
        style={[
          styles.fab,
          { bottom: tabBarHeight + 16 + insets.bottom }
        ]}
        onPress={() => navigation.navigate('AddCity')}
        color="#FFF"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SPACING.lg, backgroundColor: COLORS.surface, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, ...SHADOWS.medium, zIndex: 10 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: '900', color: COLORS.text },
  headerSubtitle: { fontSize: 13, color: COLORS.textLight, marginTop: 4, fontWeight: '500' },
  searchWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: BORDER_RADIUS.md, marginTop: 20, paddingHorizontal: 15, height: 50 },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text, fontWeight: '500' },
  listContent: { padding: SPACING.md, paddingTop: 20, paddingBottom: 100 },
  cityCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.surface, padding: 16, borderRadius: BORDER_RADIUS.lg, marginBottom: 12, ...SHADOWS.small },
  cityMainInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  cityIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  textContainer: { flex: 1 },
  cityName: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  subInfo: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  investorCount: { fontSize: 12, color: COLORS.textLight, fontWeight: '600' },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', marginHorizontal: 8 },
  growthText: { fontSize: 12, color: COLORS.success, fontWeight: '700' },
  cityActions: { flexDirection: 'row', alignItems: 'center' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, marginRight: 10 },
  statusBadgeText: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 60, opacity: 0.5 },
  emptyText: { marginTop: 15, fontSize: 16, color: COLORS.textLight, fontWeight: '600' },
  deleteBtn: { padding: 12, marginRight: 4, backgroundColor: COLORS.error + '15', borderRadius: 12, zIndex: 100 },
  fab: { position: 'absolute', right: 20, backgroundColor: COLORS.primary, borderRadius: 20, elevation: 10, zIndex: 1000, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
});
