import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  Linking,
  ScrollView,
  Dimensions,
  Pressable
} from 'react-native';
import { 
  Button, 
  IconButton, 
  Searchbar,
  Divider,
  Menu
} from 'react-native-paper';
import { 
  Download,
  Database,
  DatabaseZap,
  LayoutGrid,
  FileSpreadsheet,
  RefreshCw,
  Search,
  Filter,
  User
} from 'lucide-react-native';
import { supabase } from '../../config/supabase';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import { format } from 'date-fns';
import { exportService } from '../../services/exportService';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

/**
 * 🏛️ ENTERPRISE MASTER DASHBOARD (MULTI-DRIVER VERSION)
 * Grouped logs, driver-specific filters, and isolated exports.
 */
export const DriverManagementScreen = () => {
  const [activeTab, setActiveTab] = useState('data');
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<any[]>([]);
  const [files, setFiles] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { t } = useTranslation();
  
  // 👥 DRIVER FILTER STATE
  const [selectedDriver, setSelectedDriver] = useState<string | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);

  const DRIVERS = [
    { id: 'driver_001', name: 'Driver 1' },
    { id: 'driver_002', name: 'Driver 2' },
    { id: 'driver_003', name: 'Driver 3' },
  ];

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'data') {
        const { data, error } = await supabase
          .from('driver_entries')
          .select('*')
          .order('date', { ascending: false });
        
        if (error) throw error;
        setEntries(data || []);
      } else {
        const { data, error } = await supabase
          .storage
          .from('reports')
          .list('', { sortBy: { column: 'created_at', order: 'desc' } });
        
        if (error) throw error;
        setFiles(data || []);
      }
    } catch (error: any) {
      console.error('[AdminSync] Fetch Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleExport = async (type: 'MASTER' | 'DRIVER' | 'BATCH') => {
    setLoading(true);
    try {
      if (type === 'MASTER') {
        await exportService.exportMasterExcel(DRIVERS);
      } else if (type === 'BATCH') {
        await exportService.exportIndividualBatch(DRIVERS);
      } else if (selectedDriver) {
        const driverName = DRIVERS.find(d => d.id === selectedDriver)?.name || 'Driver';
        await exportService.exportDriverExcel(selectedDriver, driverName);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (fileName: string) => {
    const { data: { publicUrl } } = supabase.storage.from('reports').getPublicUrl(fileName);
    Linking.openURL(publicUrl);
  };

  const filteredEntries = entries.filter(e => {
    const matchesSearch = e.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         e.driver_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         e.city?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDriver = selectedDriver ? e.driver_id === selectedDriver : true;
    return matchesSearch && matchesDriver;
  });

  /**
   * 📊 LEDGER GRID COMPONENTS
   */
  const TableHeader = () => (
    <View style={styles.headerRow}>
      <View style={{ width: 15 }} />
      <Text style={[styles.headerText, { width: 100 }]}>{t('driver.date')}</Text>
      <Text style={[styles.headerText, { width: 120 }]}>{t('driver.operator')}</Text>
      <Text style={[styles.headerText, { width: 120 }]}>{t('driver.city_area')}</Text>
      <Text style={[styles.headerText, { width: 160 }]}>{t('driver.customer')}</Text>
      <Text style={[styles.headerText, { width: 120 }]}>{t('driver.vehicle')}</Text>
      <Text style={[styles.headerText, { width: 90, textAlign: 'right' }]}>{t('driver.water')}</Text>
      <Text style={[styles.headerText, { width: 90, textAlign: 'right' }]}>{t('driver.card')}</Text>
      <Text style={[styles.headerText, { width: 110, textAlign: 'right' }]}>{t('driver.recharge')}</Text>
    </View>
  );

  const renderTableRow = ({ item }: { item: any }) => (
    <Pressable style={({ pressed }) => [
      styles.row,
      { 
        backgroundColor: pressed ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
        transform: [{ scale: pressed ? 0.995 : 1 }]
      }
    ]}>
      <View style={styles.rowAccent} />
      <Text style={[styles.cellDate, { width: 100 }]}>{format(new Date(item.date), 'MMM dd')}</Text>
      <Text style={[styles.cellDriver, { width: 120 }]} numberOfLines={1}>{item.driver_name || item.driver_id || '---'}</Text>
      <Text style={[styles.cell, { width: 120 }]} numberOfLines={1}>{item.city}</Text>
      <Text style={[styles.cellSecondary, { width: 160 }]} numberOfLines={1}>{item.customer_name}</Text>
      <Text style={[styles.cellSecondary, { width: 120 }]}>{item.vehicle_no}</Text>
      <Text style={[styles.cellNumeric, { width: 90 }]}>{item.water}L</Text>
      <Text style={[styles.cellNumeric, { width: 90 }]}>{item.card_no}</Text>
      <Text style={[styles.cellAmount, { width: 110 }]}>₹{item.cash_recharge}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.pillBox}>
            <Pressable 
              onPress={() => setActiveTab('data')}
              style={[styles.pill, activeTab === 'data' && styles.activePill]}
            >
              <Text style={[styles.pillText, activeTab === 'data' && styles.activePillText]}>{t('driver.real_time_logs')}</Text>
            </Pressable>
            <Pressable 
              onPress={() => setActiveTab('files')}
              style={[styles.pill, activeTab === 'files' && styles.activePill]}
            >
              <Text style={[styles.pillText, activeTab === 'files' && styles.activePillText]}>{t('driver.system_reports')}</Text>
            </Pressable>
          </View>

          <View style={styles.actionGroup}>
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              anchor={
                <TouchableOpacity 
                  style={styles.exportBtn} 
                  onPress={() => setMenuVisible(true)}
                  activeOpacity={0.8}
                >
                  <FileSpreadsheet size={18} color="#FFF" />
                  <Text style={styles.exportBtnText}>{t('driver.export')}</Text>
                </TouchableOpacity>
              }
            >
              <Menu.Item onPress={() => { handleExport('MASTER'); setMenuVisible(false); }} title={t('driver.master_excel')} leadingIcon="database-export" />
              <Menu.Item onPress={() => { handleExport('BATCH'); setMenuVisible(false); }} title={t('driver.individual_batch')} leadingIcon="file-multiple" />
              <Divider />
              <Menu.Item 
                onPress={() => { handleExport('DRIVER'); setMenuVisible(false); }} 
                title={selectedDriver ? t('driver.export_driver', { name: DRIVERS.find(d => d.id === selectedDriver)?.name }) : t('driver.filter_driver_first')} 
                disabled={!selectedDriver}
                leadingIcon="account-details"
              />
            </Menu>
          </View>
        </View>

        {activeTab === 'data' && (
          <View style={styles.filterSection}>
            <View style={[styles.searchWrapper, isSearchFocused && styles.searchFocused]}>
              <Search size={18} color={isSearchFocused ? '#6366F1' : '#64748B'} />
              <Searchbar
                placeholder={t('driver.search_placeholder')}
                onChangeText={setSearchQuery}
                value={searchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                style={styles.searchBar}
                inputStyle={styles.searchInput}
                placeholderTextColor="rgba(148, 163, 184, 0.4)"
                icon={() => null}
              />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.driverScroll}>
              <Pressable 
                onPress={() => setSelectedDriver(null)}
                style={({ pressed }) => [
                  styles.driverTag, 
                  !selectedDriver && styles.activeTag,
                  { transform: [{ scale: pressed ? 0.96 : 1 }] }
                ]}
              >
                <Text style={[styles.tagText, !selectedDriver && styles.activeTagText]}>{t('driver.all_operators')}</Text>
              </Pressable>
              {DRIVERS.map(driver => (
                <Pressable 
                  key={driver.id}
                  onPress={() => setSelectedDriver(driver.id)}
                  style={({ pressed }) => [
                    styles.driverTag, 
                    selectedDriver === driver.id && styles.activeTag,
                    { transform: [{ scale: pressed ? 0.96 : 1 }] }
                  ]}
                >
                  <User size={14} color={selectedDriver === driver.id ? '#FFF' : '#64748B'} />
                  <Text style={[styles.tagText, selectedDriver === driver.id && styles.activeTagText]}>{driver.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* 📊 GRID CONTENT */}
      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>{t('driver.establishing_secure_data_pipeline')}</Text>
        </View>
      ) : (
        <View style={styles.gridContainer}>
          {activeTab === 'data' ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={true}>
              <View style={styles.ledgerBox}>
                <TableHeader />
                <FlatList
                  data={filteredEntries}
                  renderItem={renderTableRow}
                  keyExtractor={item => item.id}
                  contentContainerStyle={{ paddingBottom: 120 }}
                  onRefresh={() => { setRefreshing(true); fetchData(); }}
                  refreshing={refreshing}
                  ListEmptyComponent={
                    <View style={styles.emptyBox}>
                      <LayoutGrid size={48} color="rgba(148, 163, 184, 0.1)" />
                      <Text style={styles.emptyTitle}>{t('driver.no_operational_data')}</Text>
                      <Text style={styles.emptySub}>{t('driver.awaiting_encrypted_cloud_sync')}</Text>
                    </View>
                  }
                />
              </View>
            </ScrollView>
          ) : (
            <FlatList
              data={files}
              renderItem={({ item }) => (
                <Pressable style={styles.fileCard}>
                  <View style={styles.fileIconBox}><DatabaseZap size={22} color="#10B981" /></View>
                  <View style={styles.fileInfo}>
                    <Text style={styles.fileName}>{item.name}</Text>
                    <Text style={styles.fileMeta}>{format(new Date(item.created_at), 'MMM dd, yyyy')}</Text>
                  </View>
                  <IconButton icon="download" iconColor="#10B981" onPress={() => handleDownload(item.name)} />
                </Pressable>
              )}
              keyExtractor={item => item.name}
              contentContainerStyle={styles.fileList}
            />
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  header: { 
    paddingHorizontal: 24, 
    paddingTop: 24, 
    paddingBottom: 20, 
    backgroundColor: '#020617', 
    borderBottomWidth: 1, 
    borderColor: 'rgba(148,163,184,0.08)', 
    gap: 20 
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pillBox: { 
    flexDirection: 'row', 
    backgroundColor: '#0B1220', 
    padding: 4, 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: 'rgba(148,163,184,0.12)' 
  },
  pill: { paddingVertical: 8, paddingHorizontal: 18, borderRadius: 10 },
  activePill: { backgroundColor: '#1E293B' },
  pillText: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  activePillText: { color: '#F1F5F9', fontWeight: '700' },
  actionGroup: { flexDirection: 'row', gap: 8 },
  exportBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#10B981', 
    paddingVertical: 12, 
    paddingHorizontal: 18, 
    borderRadius: 12, 
    gap: 10,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4
  },
  exportBtnText: { color: '#FFF', fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
  filterSection: { gap: 16 },
  searchWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(15,23,42,0.7)', 
    borderRadius: 14, 
    paddingHorizontal: 16, 
    borderWidth: 1, 
    borderColor: 'rgba(148,163,184,0.15)',
    height: 52
  },
  searchFocused: {
    borderColor: '#6366F1',
    backgroundColor: 'rgba(15,23,42,0.9)',
  },
  searchBar: { flex: 1, backgroundColor: 'transparent', elevation: 0, height: '100%' },
  searchInput: { color: '#E6EDF3', fontSize: 14, minHeight: 0, fontWeight: '500' },
  driverScroll: { flexDirection: 'row' },
  driverTag: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(99,102,241,0.05)', 
    paddingVertical: 10, 
    paddingHorizontal: 16, 
    borderRadius: 999, 
    marginRight: 10, 
    borderWidth: 1, 
    borderColor: 'rgba(148,163,184,0.08)', 
    gap: 8 
  },
  activeTag: { backgroundColor: '#6366F1', borderColor: '#6366F1' },
  tagText: { fontSize: 12, color: '#94A3B8', fontWeight: '600' },
  activeTagText: { color: '#FFF' },
  gridContainer: { flex: 1, padding: 20 },
  ledgerBox: { 
    backgroundColor: 'rgba(11,18,32,0.7)', 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: 'rgba(148,163,184,0.12)', 
    overflow: 'hidden', 
    minWidth: width - 40,
    flex: 1
  },
  headerRow: { 
    flexDirection: 'row', 
    paddingVertical: 18, 
    paddingHorizontal: 20, 
    backgroundColor: 'rgba(15,23,42,0.6)' 
  },
  headerText: { 
    fontSize: 11, 
    fontWeight: '700', 
    color: '#94A3B8', 
    letterSpacing: 1.2,
    textTransform: 'uppercase'
  },
  row: { 
    flexDirection: 'row', 
    paddingVertical: 20, 
    paddingHorizontal: 20, 
    borderTopWidth: 1, 
    borderColor: 'rgba(148,163,184,0.05)', 
    alignItems: 'center' 
  },
  rowAccent: { 
    width: 3, 
    height: 22, 
    backgroundColor: '#6366F1', 
    marginRight: 14, 
    borderRadius: 4 
  },
  cell: { fontSize: 14, color: '#E2E8F0', fontWeight: '500' },
  cellDate: { fontSize: 14, color: '#F1F5F9', fontWeight: '600' },
  cellDriver: { fontSize: 14, color: '#E2E8F0', fontWeight: '600' },
  cellSecondary: { fontSize: 14, color: '#94A3B8', fontWeight: '400' },
  cellNumeric: { fontSize: 14, color: '#E2E8F0', fontWeight: '600', textAlign: 'right' },
  cellAmount: { fontSize: 16, color: '#22C55E', fontWeight: '700', textAlign: 'right' },
  fileList: { padding: 20 },
  fileCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 20, 
    borderRadius: 18, 
    marginBottom: 14, 
    borderWidth: 1, 
    borderColor: 'rgba(148,163,184,0.12)', 
    backgroundColor: 'rgba(11,18,32,0.7)' 
  },
  fileIconBox: { 
    width: 48, 
    height: 48, 
    borderRadius: 14, 
    backgroundColor: 'rgba(16, 185, 129, 0.1)', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 16 
  },
  fileInfo: { flex: 1 },
  fileName: { color: '#E6EDF3', fontSize: 15, fontWeight: '700' },
  fileMeta: { color: '#94A3B8', fontSize: 12, marginTop: 4 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 24, color: '#94A3B8', fontSize: 14, fontWeight: '700', letterSpacing: 1 },
  emptyBox: { paddingVertical: 120, alignItems: 'center' },
  emptyTitle: { color: '#E6EDF3', fontSize: 13, fontWeight: '900', marginTop: 24, letterSpacing: 3 },
  emptySub: { color: '#64748B', fontSize: 12, marginTop: 10, textAlign: 'center' }
});

export default DriverManagementScreen;
