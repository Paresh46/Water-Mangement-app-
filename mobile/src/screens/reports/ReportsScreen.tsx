import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Linking,
  FlatList 
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import { GlassView } from '../../components/GlassView';
import { 
  FileText, 
  Download, 
  BarChart2, 
  FileSpreadsheet,
  AlertCircle,
  RefreshCw
} from 'lucide-react-native';
import { List, Divider, Button, IconButton } from 'react-native-paper';
import { supabase } from '../../config/supabase';
import { format } from 'date-fns';

import { useTranslation } from 'react-i18next';

export const ReportsScreen = () => {
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      // 📂 Fetch from the root of 'reports' bucket
      const { data, error } = await supabase
        .storage
        .from('reports')
        .list('', { 
          limit: 100,
          offset: 0,
          sortBy: { column: 'created_at', order: 'desc' } 
        });

      if (error) throw error;
      setFiles(data || []);
    } catch (err: any) {
      console.error('[Reports] Storage Fetch Error:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDownload = (fileName: string) => {
    const { data: { publicUrl } } = supabase.storage.from('reports').getPublicUrl(fileName);
    Linking.openURL(publicUrl);
  };

  const renderReportItem = ({ item }: { item: any }) => (
    <GlassView intensity={8} style={styles.reportCard}>
      <View style={styles.reportHeader}>
        <View style={styles.iconBox}>
          <FileSpreadsheet size={24} color={COLORS.success} />
        </View>
        <View style={styles.reportInfo}>
          <Text style={styles.reportName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.reportMeta}>
            {format(new Date(item.created_at), 'MMM dd, yyyy • HH:mm')}
          </Text>
        </View>
        <IconButton 
          icon="download" 
          mode="contained"
          containerColor={COLORS.secondary}
          iconColor="#FFF"
          size={20}
          onPress={() => handleDownload(item.name)}
        />
      </View>
    </GlassView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{t('reports.system_reports')}</Text>
          <Text style={styles.subtitle}>{t('reports.cloud_generated_excel')}</Text>
        </View>
        <TouchableOpacity onPress={fetchReports} disabled={loading}>
          <RefreshCw size={20} color={COLORS.secondary} />
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.secondary} />
          <Text style={styles.loadingText}>{t('reports.connecting_to_storage')}</Text>
        </View>
      ) : (
        <FlatList
          data={files}
          renderItem={renderReportItem}
          keyExtractor={item => item.id || item.name}
          contentContainerStyle={styles.listContent}
          onRefresh={() => { setRefreshing(true); fetchReports(); }}
          refreshing={refreshing}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <AlertCircle size={48} color={COLORS.textExtraLight} />
              <Text style={styles.emptyTitle}>{t('reports.no_reports_found')}</Text>
              <Text style={styles.emptySub}>{t('reports.excel_files_appear_here')}</Text>
              <Button 
                mode="contained" 
                onPress={fetchReports}
                style={styles.retryBtn}
                buttonColor={COLORS.secondary}
              >
                {t('reports.retry_sync')}
              </Button>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: '600',
    marginTop: 2,
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  reportCard: {
    padding: 16,
    marginBottom: 12,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    ...SHADOWS.soft,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.success + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  reportInfo: {
    flex: 1,
  },
  reportName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  reportMeta: {
    fontSize: 11,
    color: COLORS.textLight,
    fontWeight: '600',
    marginTop: 4,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textLight,
  },
  emptyBox: {
    marginTop: 80,
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 16,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  retryBtn: {
    marginTop: 24,
    borderRadius: BORDER_RADIUS.md,
  }
});

export default ReportsScreen;
