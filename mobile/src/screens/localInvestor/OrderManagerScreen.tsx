import React, { useEffect, useState } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  SafeAreaView, StatusBar, Alert, Platform, Modal
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  ChevronLeft, ChevronRight, Check, X, FileEdit, Truck, Droplets, MapPin, Search 
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { orderService, CustomerOrder } from '../../services/orderService';
import { ActivityIndicator } from 'react-native-paper';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { RootState } from '../../store/reduxStore';

const THEME = {
  bg: '#020617',
  card: '#0B1220',
  primary: '#6366F1',
  secondary: '#10B981',
  accent: '#F59E0B',
  border: 'rgba(255,255,255,0.06)',
  textMain: '#F1F5F9',
  textDim: '#94A3B8',
  error: '#EF4444',
};

export const OrderManagerScreen = () => {
  const navigation = useNavigation();
  const { localInvestorData } = useAuthStore();
  const { t } = useTranslation();
  const { drivers } = useSelector((s: RootState) => s.localInvestors);
  
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Assignment Modal State
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const fetchOrders = async () => {
    if (!localInvestorData?.id) return;
    setLoading(true);
    try {
      const data = await orderService.fetchOrdersForInvestor(localInvestorData.id);
      setOrders(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [localInvestorData?.id]);

  const handleReject = async (orderId: string) => {
    try {
      await orderService.updateOrderStatus(orderId, 'Rejected');
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Rejected' } : o));
    } catch (e: any) {
      if (Platform.OS === 'web') window.alert(e.message);
      else Alert.alert(t('common.error'), e.message);
    }
  };

  const openAssignModal = (orderId: string) => {
    setSelectedOrderId(orderId);
    setAssignModalVisible(true);
  };

  const handleAssignDriver = async (driverId: string, driverName: string) => {
    if (!selectedOrderId) return;
    try {
      await orderService.assignDriverToOrder(selectedOrderId, driverId, driverName);
      setOrders(prev => prev.map(o => o.id === selectedOrderId ? { ...o, status: 'Approved', driver_id: driverId, driver_name: driverName } : o));
      setAssignModalVisible(false);
      setSelectedOrderId(null);
    } catch (e: any) {
      if (Platform.OS === 'web') window.alert(e.message);
      else Alert.alert(t('common.error'), e.message);
    }
  };

  const renderOrder = ({ item }: { item: CustomerOrder }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderTop}>
        <View>
          <Text style={styles.customerName}>{item.customer_name}</Text>
          <View style={styles.orderMetaRow}>
            {item.driver_name && (
              <>
                <Truck size={12} color={THEME.textDim} />
                <Text style={styles.metaText}>{item.driver_name}</Text>
              </>
            )}
          </View>
        </View>
        <View style={styles.litersBadge}>
          <Droplets size={12} color={THEME.primary} />
          <Text style={styles.litersText}>{item.liters}L</Text>
        </View>
      </View>

      <View style={styles.orderBottom}>
        <View style={[styles.statusBadge, { 
          backgroundColor: item.status === 'Pending' ? '#F59E0B20' : 
                         item.status === 'Approved' ? '#10B98120' : 
                         item.status === 'Rejected' ? '#EF444420' : '#3B82F620'
        }]}>
          <Text style={[styles.statusText, { 
            color: item.status === 'Pending' ? THEME.accent : 
                 item.status === 'Approved' ? THEME.secondary : 
                 item.status === 'Rejected' ? THEME.error : '#3B82F6'
          }]}>
            {item.status === 'Pending' ? t('investor.status_pending') :
             item.status === 'Approved' ? t('investor.status_approved') :
             item.status === 'Rejected' ? t('investor.status_rejected') : item.status.toUpperCase()}
          </Text>
        </View>

        {item.status === 'Pending' && (
          <View style={styles.actionsRow}>
            <TouchableOpacity 
              style={[styles.actionBtn, { backgroundColor: '#EF444420' }]}
              onPress={() => handleReject(item.id)}
            >
              <X size={16} color={THEME.error} />
              <Text style={[styles.actionText, { color: THEME.error }]}>{t('investor.reject')}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.actionBtn, { backgroundColor: '#10B98120' }]}
              onPress={() => openAssignModal(item.id)}
            >
              <Check size={16} color={THEME.secondary} />
              <Text style={[styles.actionText, { color: THEME.secondary }]}>{t('investor.assign_driver')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#020617', '#0F172A']} style={StyleSheet.absoluteFill} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft size={24} color={THEME.textMain} />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>{t('investor.order_manager')}</Text>
          <Text style={styles.subtitle}>{t('investor.area_requests', { city: localInvestorData?.city })}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={THEME.primary} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrder}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <FileEdit size={32} color={THEME.textDim} />
              <Text style={styles.emptyTitle}>{t('investor.no_orders_yet')}</Text>
              <Text style={styles.emptySub}>{t('investor.order_empty_info', { city: localInvestorData?.city })}</Text>
            </View>
          }
        />
      )}

      {/* Driver Assignment Modal */}
      <Modal visible={assignModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('investor.assign_to_driver')}</Text>
              <TouchableOpacity onPress={() => setAssignModalVisible(false)}>
                <X size={24} color={THEME.textDim} />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={drivers.filter(d => d.status === 'Active')}
              keyExtractor={item => item.id}
              contentContainerStyle={{ paddingBottom: 20 }}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.driverItem}
                  onPress={() => handleAssignDriver(item.id, item.driver_name)}
                >
                  <View style={styles.driverAvatar}>
                    <Text style={styles.driverAvatarText}>{item.driver_name[0]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.driverName}>{item.driver_name}</Text>
                    <Text style={styles.driverArea}>{item.area}</Text>
                  </View>
                  <ChevronRight size={20} color={THEME.textDim} />
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={{ color: THEME.textDim, textAlign: 'center', marginTop: 20 }}>{t('investor.no_active_drivers_available')}</Text>
              }
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16, borderBottomWidth: 1, borderColor: THEME.border },
  backBtn: { padding: 10, backgroundColor: THEME.card, borderRadius: 12, borderWidth: 1, borderColor: THEME.border },
  title: { fontSize: 22, fontWeight: '900', color: THEME.textMain },
  subtitle: { fontSize: 13, color: THEME.textDim, fontWeight: '500' },
  loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 20, paddingBottom: 60 },
  orderCard: { backgroundColor: THEME.card, padding: 16, borderRadius: 20, marginBottom: 12, borderWidth: 1, borderColor: THEME.border },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  customerName: { fontSize: 16, fontWeight: '800', color: THEME.textMain, marginBottom: 4 },
  orderMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: THEME.textDim, fontWeight: '600' },
  litersBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.primary + '20', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, gap: 4 },
  litersText: { color: THEME.primary, fontWeight: '900', fontSize: 12 },
  orderBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: THEME.border, paddingTop: 16 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  actionsRow: { flexDirection: 'row', gap: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, gap: 4 },
  actionText: { fontSize: 12, fontWeight: '800' },
  emptyBox: { padding: 40, alignItems: 'center', marginTop: 40 },
  emptyTitle: { fontSize: 18, color: THEME.textMain, fontWeight: '800', marginTop: 16, marginBottom: 8 },
  emptySub: { fontSize: 13, color: THEME.textDim, textAlign: 'center', lineHeight: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: THEME.card, height: '60%', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: THEME.textMain },
  driverItem: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#0F172A', borderRadius: 16, marginBottom: 12 },
  driverAvatar: { width: 40, height: 40, borderRadius: 12, backgroundColor: THEME.primary + '30', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  driverAvatarText: { color: THEME.primary, fontWeight: '900', fontSize: 16 },
  driverName: { color: THEME.textMain, fontWeight: '700', fontSize: 15 },
  driverArea: { color: THEME.textDim, fontSize: 12, marginTop: 2 }
});

export default OrderManagerScreen;
