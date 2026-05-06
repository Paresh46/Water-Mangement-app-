import { supabase } from '../config/supabase';

export interface City {
  id: string;
  name: string;
  is_active: boolean;
  created_at?: string;
}

class CityService {
  /**
   * 🏙️ FETCH CITIES (LIVE DATA)
   */
  async fetchCities() {
    const { data, error } = await supabase
      .from('cities')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) throw error;
    return data || [];
  }

  /**
   * 📍 FETCH CITY HUBS
   */
  async fetchHubs() {
    const { data, error } = await supabase
      .from('city_hubs')
      .select('id, name')
      .eq('is_active', true)
      .order('name');

    if (error) throw error;
    return data || [];
  }

  /**
   * 🧑💼 ADMIN: ADD CITY
   */
  async addCity(name: string) {
    const { data, error } = await supabase
      .from('cities')
      .insert([{ name, is_active: true }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * 🔄 REALTIME SUBSCRIPTION
   */
  subscribeToLocations(onUpdate: () => void) {
    return supabase
      .channel('location-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cities' }, onUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'city_hubs' }, onUpdate)
      .subscribe();
  }

  /**
   * 🚫 TOGGLE STATUS
   */
  async toggleCityStatus(id: string, currentStatus: boolean) {
    const { error } = await supabase
      .from('cities')
      .update({ is_active: !currentStatus })
      .eq('id', id);

    if (error) throw error;
  }

  /**
   * 🧨 DELETE CITY
   */
  async deleteCity(id: string) {
    const { error } = await supabase
      .from('cities')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
}

export const cityService = new CityService();
