import { supabase, USE_SUPABASE } from '../config/supabase';

/**
 * Interface representing the new strict Supabase 'driver_entries' table structure.
 */
export interface DriverEntry {
  date: string;            // ISO Date String
  city: string;
  card_no: string;         // New Field
  customer_name: string;   // Renamed from customer
  vehicle_no: string;      // Renamed from vehicle
  water: number;           // Renamed from water_consumption
  cash_recharge: number;   // New Field
  driver_id?: string;      // Back-end tracking
  driver_name?: string;    // Human readable tracking for Excel
}

class DriverService {
  /**
   * 📤 SUBMIT LOG ENTRY
   * Persists driver operational data to Supabase.
   */
  async submitEntry(entry: Omit<DriverEntry, 'id' | 'created_at'>, driverId: string) {
    console.log(`[DriverService] Initiating database insert for: ${driverId}`);
    
    if (USE_SUPABASE) {
      try {
        const { data, error } = await supabase
          .from('driver_entries')
          .insert([
            { 
              ...entry,
              driver_id: driverId 
            }
          ]);

        if (error) throw error;
        
        console.log('[DriverService] ✅ Entry successfully persisted:', data);
        return data;
      } catch (err: any) {
        console.error('[DriverService] Unexpected Exception:', err);
        throw err;
      }
    } else {
      console.warn('[DriverService] ⚠️ USE_SUPABASE is disabled. Simulating success...');
      return { ...entry, id: 'temp-' + Date.now() };
    }
  }
}

export const driverService = new DriverService();
