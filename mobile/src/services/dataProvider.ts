import API from './api';
import { supabase, USE_SUPABASE } from '../config/supabase';

class DataProvider {
  private mapData(item: any) {
    if (!item) return item;
    return {
      ...item,
      _id: item.id, // Map Supabase 'id' to MongoDB style '_id' for UI compatibility
    };
  }

  // --- City Operations ---
  async getCities() {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from('cities')
        .select('*')
        .order('name');
      if (error) throw error;
      return data?.map(this.mapData);
    } else {
      const response = await API.get('/cities');
      return response.data;
    }
  }

  async addCity(cityData: any) {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from('cities')
        .insert([cityData])
        .select()
        .single();
      if (error) throw error;
      return this.mapData(data);
    } else {
      const response = await API.post('/cities', cityData);
      return response.data;
    }
  }

  async updateCityStatus(id: string, status: string) {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from('cities')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return this.mapData(data);
    } else {
      const response = await API.put(`/cities/${id}`, { status });
      return response.data;
    }
  }

  // --- Investor Operations ---
  async getInvestors() {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from('investors')
        .select('*')
        .order('name');
      if (error) throw error;
      return data?.map(this.mapData);
    } else {
      const response = await API.get('/investors');
      return response.data;
    }
  }

  async getInvestor(id: string) {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from('investors')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return this.mapData(data);
    } else {
      const response = await API.get(`/investors/${id}`);
      return response.data;
    }
  }

  async createInvestor(investorData: any) {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from('investors')
        .insert([investorData])
        .select()
        .single();
      if (error) throw error;
      return this.mapData(data);
    } else {
      const response = await API.post('/investors', investorData);
      return response.data;
    }
  }

  async updateInvestor(id: string, investorData: any) {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from('investors')
        .update(investorData)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return this.mapData(data);
    } else {
      const response = await API.put(`/investors/${id}`, investorData);
      return response.data;
    }
  }

  async deleteInvestor(id: string) {
    if (USE_SUPABASE) {
      const { error } = await supabase
        .from('investors')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return { message: 'Investor deleted successfully' };
    } else {
      const response = await API.delete(`/investors/${id}`);
      return response.data;
    }
  }
}

export const dataProvider = new DataProvider();
