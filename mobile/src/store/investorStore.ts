import { create } from 'zustand';

export interface Investor {
  id: string;
  _id?: string; // Support for MongoDB compatibility
  name: string;
  city: string;
  mobile: string;
  status: 'Active' | 'Pending' | 'Inactive';
  vehicle?: string;
  email?: string;
  aadhaarNumber?: string;
  createdAt: string;
}

interface InvestorState {
  investors: Investor[];
  isLoading: boolean;
  addInvestor: (investor: Investor) => void;
  setInvestors: (investors: Investor[]) => void;
  fetchInvestors: () => Promise<void>;
}

// MOCK INITIAL DATA
const INITIAL_INVESTORS: Investor[] = [
  { id: '1', name: 'Rajesh Kumar', city: 'Ahmedabad', mobile: '9876543210', status: 'Active', createdAt: new Date().toISOString() },
  { id: '2', name: 'Suresh Patel', city: 'Vadodara', mobile: '9876543211', status: 'Active', createdAt: new Date().toISOString() },
  { id: '3', name: 'Amit Shah', city: 'Surat', mobile: '9876543212', status: 'Pending', createdAt: new Date().toISOString() },
  { id: '4', name: 'Vijay Rupani', city: 'Rajkot', mobile: '9876543213', status: 'Active', createdAt: new Date().toISOString() },
  { id: '5', name: 'Nitin Patel', city: 'Gandhinagar', mobile: '9876543214', status: 'Inactive', createdAt: new Date().toISOString() },
];

/**
 * 📊 INVESTOR NETWORK STORE
 * Centralized state for synchronized distribution partner management.
 */
export const useInvestorStore = create<InvestorState>((set) => ({
  investors: INITIAL_INVESTORS,
  isLoading: false,

  addInvestor: (investor) => {
    set((state) => ({
      investors: [investor, ...state.investors], // Real-time prepending
    }));
  },

  setInvestors: (investors) => set({ investors }),

  fetchInvestors: async () => {
    set({ isLoading: true });
    try {
      // In a real app, this would be: 
      // const response = await axios.get('/investors');
      // set({ investors: response.data });
      
      // Simulating API latency
      await new Promise(resolve => setTimeout(resolve, 800));
      // State remains with INITIAL_INVESTORS for demo
    } catch (error) {
      console.error('Fetch Investors Error:', error);
    } finally {
      set({ isLoading: false });
    }
  },
}));
