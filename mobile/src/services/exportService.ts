import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { supabase } from '../config/supabase';
import { Alert, Platform } from 'react-native';

/**
 * 📊 ANTIGRAVITY EXPORT SERVICE
 * Implements a strict DB -> Fetch -> Transform -> local XLSX pipeline.
 */
class ExportService {
  /**
   * 📊 FORMAT DATA (PROFESSIONAL)
   * Maps raw database rows to human-readable Excel headers.
   */
  private formatLogs(logs: any[]) {
    const formatted = logs.map((l, index) => ({
      'No': index + 1,
      'Date': new Date(l.date).toLocaleDateString(),
      'Driver': l.driver_name || 'N/A',
      'City': l.city,
      'Customer': l.customer_name || l.customer || 'N/A',
      'Vehicle': l.vehicle_no || l.vehicle || 'N/A',
      'Card No': l.card_no || l.card || 'N/A',
      'Water (L)': l.water || l.water_consumption || 0,
      'Cash (₹)': l.cash_recharge || l.cash || 0,
    }));

    // Calculate Totals
    const totalWater = logs.reduce((sum, l) => sum + (l.water || l.water_consumption || 0), 0);
    const totalCash = logs.reduce((sum, l) => sum + (l.cash_recharge || l.cash || 0), 0);

    // Add Total Row
    formatted.push({
      'No': 0 as any,
      'Date': '',
      'Driver': '',
      'City': '',
      'Customer': '',
      'Vehicle': '',
      'Card No': 'TOTAL',
      'Water (L)': totalWater,
      'Cash (₹)': totalCash,
    });

    return formatted;
  }

  /**
   * 📐 SET COLUMN WIDTHS
   */
  private setColumnWidths(ws: XLSX.WorkSheet) {
    ws['!cols'] = [
      { wch: 5 },  // No
      { wch: 15 }, // Date
      { wch: 15 }, // Driver
      { wch: 15 }, // City
      { wch: 20 }, // Customer
      { wch: 15 }, // Vehicle
      { wch: 15 }, // Card No
      { wch: 12 }, // Water
      { wch: 12 }, // Cash
    ];
  }

  /**
   * 🗄️ FETCH FROM DATABASE
   */
  private async fetchDriverLogs(driverId: string) {
    let query = supabase
      .from('driver_entries')
      .select('*')
      .order('date', { ascending: false });

    if (driverId !== 'ALL') {
      query = query.eq('driver_id', driverId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  /**
   * 👤 EXPORT INDIVIDUAL DRIVER REPORT
   */
  async exportDriverExcel(driverId: string, driverName: string) {
    try {
      const logs = await this.fetchDriverLogs(driverId);
      if (!logs.length) {
        Alert.alert('NO DATA', `No records found for ${driverName}`);
        return;
      }

      const formatted = this.formatLogs(logs);
      const ws = XLSX.utils.json_to_sheet(formatted);
      this.setColumnWidths(ws);

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'My Logs');

      const fileName = `Report_${driverName.replace(/\s+/g, '_')}_${Date.now()}.xlsx`;
      await this.saveAndShare(wb, fileName);
    } catch (error: any) {
      console.error('[ExportService] Export Failed:', error);
      Alert.alert('EXPORT ERROR', error.message);
    }
  }

  /**
   * 🧑💼 ADMIN: EXPORT MASTER FILE (MULTI-SHEET)
   */
  async exportMasterExcel(drivers: any[]) {
    try {
      const wb = XLSX.utils.book_new();
      let hasData = false;

      for (const driver of drivers) {
        const logs = await this.fetchDriverLogs(driver.driver_id || driver.id);
        if (logs.length > 0) {
          const formatted = this.formatLogs(logs);
          const ws = XLSX.utils.json_to_sheet(formatted);
          this.setColumnWidths(ws);
          XLSX.utils.book_append_sheet(wb, ws, (driver.name || driver.driver_name).substring(0, 31));
          hasData = true;
        }
      }

      if (!hasData) {
        Alert.alert('NO DATA', 'No driver logs found across all selected drivers.');
        return;
      }

      const fileName = `Master_Report_${Date.now()}.xlsx`;
      await this.saveAndShare(wb, fileName);
    } catch (error: any) {
      console.error('[ExportService] Master Export Failed:', error);
      Alert.alert('EXPORT ERROR', error.message);
    }
  }

  /**
   * 📂 BATCH EXPORT: SEPARATE FILES FOR EVERY DRIVER
   */
  async exportIndividualBatch(drivers: any[]) {
    try {
      let filesGenerated = 0;
      for (const driver of drivers) {
        const logs = await this.fetchDriverLogs(driver.driver_id || driver.id);
        if (logs.length > 0) {
          const formatted = this.formatLogs(logs);
          const ws = XLSX.utils.json_to_sheet(formatted);
          this.setColumnWidths(ws);
          
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'Log Report');
          
          const name = (driver.name || driver.driver_name).replace(/\s+/g, '_');
          const fileName = `Report_${name}_${Date.now()}.xlsx`;
          
          await this.saveAndShare(wb, fileName);
          filesGenerated++;
        }
      }

      if (filesGenerated === 0) {
        Alert.alert('EMPTY', 'No data found to export for these drivers.');
      }
    } catch (error: any) {
      console.error('[ExportService] Batch Export Failed:', error);
      Alert.alert('EXPORT ERROR', error.message);
    }
  }

  /**
   * 💾 SAVE & SHARE (PLATFORM AGNOSTIC)
   */
  private async saveAndShare(wb: XLSX.WorkBook, fileName: string) {
    if (Platform.OS === 'web') {
      XLSX.writeFile(wb, fileName);
    } else {
      const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
      const uri = (FileSystem as any).cacheDirectory + fileName;
      await (FileSystem as any).writeAsStringAsync(uri, wbout, {
        encoding: (FileSystem as any).EncodingType.Base64,
      });

      await Sharing.shareAsync(uri, {
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: 'Share Report',
        UTI: 'com.microsoft.excel.xlsx',
      });
    }
  }

  // Backwards compatibility
  async exportToExcel(driverId: string, driverName: string) {
    return this.exportDriverExcel(driverId, driverName);
  }
}

export const exportService = new ExportService();
