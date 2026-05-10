import { supabase } from '../config/supabase';

export interface CustomerOrder {
  id: string;
  driver_id: string;
  driver_name: string;
  local_investor_id?: string;
  driver_manager_id?: string;
  customer_id?: string;
  customer_name: string;
  liters: number;
  status: 'Pending' | 'Approved' | 'Delivered' | 'Rejected';
  created_at: string;
}

export const orderService = {
  // Driver Manager creates an order with a suggested driver
  async createOrderRequest(orderData: { 
    customer_name: string; 
    liters: number; 
    driver_id: string; 
    driver_name: string; 
    local_investor_id: string; 
    driver_manager_id: string;
  }) {
    const { data, error } = await supabase
      .from('customer_orders')
      .insert({
        ...orderData,
        status: 'Pending'
      })
      .select()
      .single();
      
    if (error) throw error;
    return data as CustomerOrder;
  },

  // Driver fetches their own orders
  async fetchDriverOrders(driverId: string) {
    const { data, error } = await supabase
      .from('customer_orders')
      .select('*')
      .eq('driver_id', driverId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as CustomerOrder[];
  },

  // Local Investor fetches pending orders for their area
  async fetchOrdersForInvestor(investorId: string) {
    const { data, error } = await supabase
      .from('customer_orders')
      .select('*')
      .eq('local_investor_id', investorId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as CustomerOrder[];
  },

  // Local investor assigns a driver to an order
  async assignDriverToOrder(orderId: string, driverId: string, driverName: string) {
    const { data, error } = await supabase
      .from('customer_orders')
      .update({ status: 'Approved', driver_id: driverId, driver_name: driverName })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    return data as CustomerOrder;
  },

  // Local investor rejects an order, or driver marks delivered
  async updateOrderStatus(orderId: string, status: 'Pending' | 'Approved' | 'Delivered' | 'Rejected') {
    const { data, error } = await supabase
      .from('customer_orders')
      .update({ status })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    return data as CustomerOrder;
  }
};
