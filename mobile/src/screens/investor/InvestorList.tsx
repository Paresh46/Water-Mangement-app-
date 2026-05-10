import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { Search, Filter, Phone, MapPin, Truck, ShieldCheck, User, Trash2 } from 'lucide-react-native';
import { TextInput, Chip, FAB, ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/reduxStore';
import { fetchInvestors, deleteInvestor } from '../../store/investorSlice';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';
import type { Investor } from '../../store/investorStore';

export const InvestorList = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  
  // Safe calculation for floating navbar overlap
  let tabBarHeight = 0;
  try {
    tabBarHeight = useBottomTabBarHeight();
  } catch (e) {
    tabBarHeight = 0;
  }

  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Super Admin' || user?.role === 'admin';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  
  // 🔄 REDUX GLOBAL SYNC (PERSISTENT SOURCE OF TRUTH)
  const { investors, loading, error } = useSelector((state: RootState) => state.investors);

  useEffect(() => {
    // FORCE FETCH FROM BACKEND DATABASE ON LOAD
    dispatch(fetchInvestors());
  }, [dispatch]);

  const handleDeleteInvestor = (id: string, name: string) => {
    console.log(`[InvestorAdmin] Initiating Delete Protocol for: ${name} (ID: ${id})`);
    
    const executePurge = async () => {
      try {
        console.log(`[InvestorAdmin] Executing Hard Purge for ID: ${id}`);
        await dispatch(deleteInvestor(id)).unwrap();
        console.log(`[InvestorAdmin] Purge Successful for: ${name}`);
        if (Platform.OS !== 'web') {
          Alert.alert(t('common.success'), t('investor.partner_removed'));
        }
      } catch (error) {
        console.error('[InvestorAdmin] Purge Failed:', error);
        Alert.alert(t('common.error'), t('investor.database_sync_failed'));
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`${t('city.permanent_purge')}\n\n${t('investor.delete_city_confirm', { name })}`)) {
        executePurge();
      }
      return;
    }

    Alert.alert(
      t('city.permanent_purge'),
      t('investor.delete_city_confirm', { name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { 
          text: t('common.delete'), 
          style: 'destructive', 
          onPress: executePurge
        }
      ]
    );
  };

  // 🔄 DYNAMIC HUB SYNC: Fetch initialized distribution hubs
  const { cities: hubDirectory } = useSelector((state: RootState) => state.cities);
  const filterChips = ['All', ...hubDirectory.map(c => c.name)];

  const filteredInvestors = investors.filter(inv => {
    const nameMatch = inv.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const mobileMatch = inv.mobile?.includes(searchQuery);
    const matchesSearch = nameMatch || mobileMatch;
    const matchesCity = selectedCity === 'All' || inv.city === selectedCity;
    return matchesSearch && matchesCity;
  });

  const renderInvestorItem = ({ item }: { item: Investor }) => (
    <View style={styles.investorCard}>
      <View style={styles.cardHeader}>
        <View style={styles.profileInfo}>
          <View style={[styles.avatar, { backgroundColor: item.status === 'Active' ? COLORS.primary : COLORS.textLight + '20' }]}>
            <Text style={[styles.avatarText, { color: item.status === 'Active' ? '#FFF' : COLORS.textLight }]}>{item.name[0]}</Text>
          </View>
          <View>
            <Text style={styles.investorName}>{item.name}</Text>
            <View style={styles.locationRow}>
              <MapPin size={12} color={COLORS.textLight} />
              <Text style={styles.cityText}>{item.city}</Text>
            </View>
          </View>
        </View>
        <View style={styles.headerActions}>
          <View style={[styles.statusBadge, { backgroundColor: item.status === 'Active' ? COLORS.success + '15' : item.status === 'Pending' ? COLORS.accent + '15' : COLORS.error + '15' }]}>
            <Text style={[styles.statusBadgeText, { color: item.status === 'Active' ? COLORS.success : item.status === 'Pending' ? COLORS.accent : COLORS.error }]}>
              {item.status === 'Active' ? t('investor.status_active') : item.status === 'Pending' ? t('investor.status_pending') : t('investor.status_inactive')}
            </Text>
          </View>
          {isAdmin && (
            <TouchableOpacity 
              onPress={() => {
                console.log(`[InvestorAdmin] Hard Purge Triggered for: ${item.name} (ID: ${item._id || item.id})`);
                handleDeleteInvestor(item._id || item.id, item.name);
              }}
              style={styles.deleteIconBtn}
              hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            >
              <Trash2 size={16} color={COLORS.error} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.detailsGrid}>
        <View style={styles.detailItem}>
          <Phone size={14} color={COLORS.textLight} />
          <Text style={styles.detailValue}>{item.mobile}</Text>
        </View>
        {item.vehicle && (
          <View style={styles.detailItem}>
            <Truck size={14} color={COLORS.textLight} />
            <Text style={styles.detailValue}>{item.vehicle}</Text>
          </View>
        )}
      </View>

      <View style={styles.cardFooter}>
        <TouchableOpacity 
          style={styles.outlineButton}
          onPress={() => {
            console.log(`[InvestorAdmin] Opening Credentials for: ${item.name}`);
            navigation.navigate('Credentials', { investorId: item.id, investorName: item.name });
          }}
        >
          <ShieldCheck size={16} color={COLORS.primary} style={{ marginRight: 6 }} />
          <Text style={styles.outlineButtonText}>{t('investor.credentials')}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => {
            console.log(`[InvestorAdmin] Viewing Details for: ${item.name}`);
            navigation.navigate('InvestorDetail', { investorId: item._id || item.id });
          }}
        >
          <Text style={styles.primaryButtonText}>{t('investor.view_detail')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('investor.investor_network')}</Text>
        <Text style={styles.headerSubtitle}>{t('investor.directory_of_verified_partners')}</Text>
        
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Search size={18} color={COLORS.textLight} />
            <TextInput
              placeholder={t('investor.search_placeholder')}
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchInput}
              placeholderTextColor={COLORS.textLight}
              underlineColor="transparent"
            />
          </View>
          <TouchableOpacity style={styles.filterBtn}>
            <Filter size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filterChips}
          keyExtractor={item => item}
          renderItem={({ item }) => (
            <TouchableOpacity 
              onPress={() => setSelectedCity(item)}
              style={[styles.cityChip, selectedCity === item && styles.selectedChip]}
            >
              <Text style={[styles.chipText, selectedCity === item && styles.selectedChipText]}>{item}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.cityFilterList}
        />
      </View>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator animating={true} color={COLORS.primary} size="large" />
          <Text style={styles.loadingText}>{t('investor.syncing_investor_network')}</Text>
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
          <TouchableOpacity onPress={() => dispatch(fetchInvestors())} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry Connection</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={filteredInvestors}
        keyExtractor={item => item._id || item.id}
        renderItem={renderInvestorItem}
        contentContainerStyle={[
          styles.listContent, 
          { paddingBottom: tabBarHeight + 100 + insets.bottom }
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <User size={48} color={COLORS.textLight} strokeWidth={1} />
              <Text style={styles.emptyText}>{t('investor.no_partners_found')}</Text>
            </View>
          ) : null
        }
      />

      <FAB
        icon="plus"
        label={t('investor.onboard_new')}
        style={[
          styles.fab, 
          { bottom: tabBarHeight + 16 + insets.bottom }
        ]}
        onPress={() => navigation.navigate('AddInvestor')}
        color="#FFF"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 5,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 4,
    fontWeight: '500',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: 15,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: 'transparent',
    height: 46,
  },
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cityFilterList: {
    marginTop: 15,
    paddingBottom: 5,
  },
  cityChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  selectedChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textLight,
  },
  selectedChipText: {
    color: '#FFF',
  },
  listContent: {
    padding: SPACING.md,
    paddingTop: 20,
    paddingBottom: 100,
  },
  investorCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '900',
  },
  investorName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  cityText: {
    fontSize: 12,
    color: COLORS.textLight,
    marginLeft: 4,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteIconBtn: {
    padding: 6,
    backgroundColor: COLORS.error + '10',
    borderRadius: 8,
  },
  detailsGrid: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    gap: 15,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '600',
    marginLeft: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16,
  },
  outlineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  outlineButtonText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '700',
  },
  primaryButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },
  primaryButtonText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 80,
    opacity: 0.5,
  },
  emptyText: {
    marginTop: 15,
    fontSize: 16,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    elevation: 10,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  loadingOverlay: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 12,
  },
  errorContainer: {
    margin: 20,
    padding: 15,
    backgroundColor: COLORS.error + '10',
    borderRadius: 12,
    alignItems: 'center',
  },
  errorText: {
    color: COLORS.error,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  retryBtn: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: COLORS.error,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
