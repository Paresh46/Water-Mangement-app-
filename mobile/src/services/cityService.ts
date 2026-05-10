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
   *
   * Uses a timestamped channel name on every call to guarantee a fresh
   * channel instance. Supabase reuses channels by name — if the same name
   * is used after subscribe() the SDK throws. Callers must call
   * supabase.removeChannel(channel) in their useEffect cleanup.
   */
  subscribeToLocations(onUpdate: () => void) {
    // Remove any lingering channel with the base name to avoid ghost listeners
    const existingChannels = supabase.getChannels();
    existingChannels.forEach(ch => {
      if (ch.topic.includes('location-live-sync')) {
        supabase.removeChannel(ch);
      }
    });

    const channelName = `location-live-sync-${Date.now()}`;
    return supabase
      .channel(channelName)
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
