import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Investor } from './investorStore';

const STORAGE_KEY = '@water_mgmt_investors_v1';
const API_URL = 'http://localhost:5000/api/investors';

interface InvestorState {
  investors: Investor[];
  selectedInvestor: Investor | null;
  loading: boolean;
  detailLoading: boolean;
  error: string | null;
  detailError: string | null;
}

const INITIAL_DATA: Investor[] = [
  { id: '1', name: 'Rajesh Kumar', city: 'Ahmedabad', mobile: '9876543210', status: 'Active', createdAt: new Date().toISOString() },
  { id: '2', name: 'Suresh Patel', city: 'Vadodara', mobile: '9876543211', status: 'Active', createdAt: new Date().toISOString() },
  { id: '3', name: 'Amit Shah', city: 'Surat', mobile: '9876543212', status: 'Pending', createdAt: new Date().toISOString() },
  { id: '4', name: 'Vijay Rupani', city: 'Rajkot', mobile: '9876543213', status: 'Active', createdAt: new Date().toISOString() },
  { id: '5', name: 'Nitin Patel', city: 'Gandhinagar', mobile: '9876543214', status: 'Inactive', createdAt: new Date().toISOString() },
];

const initialState: InvestorState = {
  investors: [],
  selectedInvestor: null,
  loading: false,
  detailLoading: false,
  error: null,
  detailError: null,
};

// ⚡ ASYNC THUNK: PERSISTENT FETCH (Storage + Backend)
export const fetchInvestors = createAsyncThunk(
  'investors/fetchInvestors',
  async (_, { rejectWithValue }) => {
    try {
      // 1. Try Storage First
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      
      // 2. If empty, use initial data and persist
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
      return INITIAL_DATA;
    } catch (err: any) {
      return rejectWithValue('Persistence Error');
    }
  }
);

// ⚡ ASYNC THUNK: SECURE DETAIL FETCH (Multi-Layer Lookup)
export const fetchInvestorById = createAsyncThunk(
  'investors/fetchInvestorById',
  async (id: string, { getState, rejectWithValue }) => {
    try {
      // LAYER 1: SEARCH ACTIVE UI STATE (Instant)
      const state = (getState() as any).investors.investors as Investor[];
      let investor = state.find(
        (inv) => String(inv.id) === String(id) || String((inv as any)._id) === String(id)
      );

      if (investor) return investor;

      // LAYER 2: SEARCH LOCAL STORAGE (Persistence Recovery)
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const all = JSON.parse(stored) as Investor[];
        investor = all.find(
          (inv) => String(inv.id) === String(id) || String((inv as any)._id) === String(id)
        );
        if (investor) return investor;
      }

      // LAYER 3: BACKEND FALLBACK (Sync)
      const response = await axios.get(`${API_URL}/${id}`);
      return response.data.data;
    } catch (err: any) {
      console.error('[PersistenceArchitect] Detail Fetch Error:', err);
      return rejectWithValue('Investor profile could not be retrieved.');
    }
  }
);

export const createInvestor = createAsyncThunk(
  'investors/createInvestor',
  async (formData: any, { getState, rejectWithValue }) => {
    try {
      const newInvestor = {
        ...formData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString()
      };
      
      const current = (getState() as any).investors.investors;
      const updated = [newInvestor, ...current];
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return newInvestor;
    } catch (err: any) {
      return rejectWithValue('Save Error');
    }
  }
);

// 🗑️ ASYNC THUNK: SECURE DELETE (HARD PERSISTENCE FIX)
export const deleteInvestor = createAsyncThunk(
  'investors/deleteInvestor',
  async (id: string, { getState, rejectWithValue }) => {
    try {
      console.log(`[PersistenceArchitect] Initiating Hard Purge for Investor: ${id}`);
      
      const state = (getState() as any).investors.investors as Investor[];
      
      // STEP 1: FILTER OUT INVESTOR (ID MAPPING PROTECTION)
      const updatedInvestors = state.filter(
        (item) => String(item.id) !== String(id) && String((item as any)._id) !== String(id)
      );

      // STEP 2: SAVE TO STORAGE FIRST (CRITICAL FOR PERSISTENCE)
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedInvestors)
      );

      console.log(`[PersistenceArchitect] Storage updated. Remaining: ${updatedInvestors.length}`);
      
      // OPTIONAL: Backend Sync
      // await axios.delete(`${API_URL}/${id}`);

      return id;
    } catch (error: any) {
      console.error('[PersistenceArchitect] DELETE ERROR:', error);
      return rejectWithValue(error.message);
    }
  }
);

const investorSlice = createSlice({
  name: 'investors',
  initialState,
  reducers: {
    clearInvestorState: (state) => {
      state.investors = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvestors.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchInvestors.fulfilled, (state, action) => {
        state.loading = false;
        state.investors = action.payload;
      })
      .addCase(fetchInvestorById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedInvestor = action.payload;
      })
      .addCase(createInvestor.fulfilled, (state, action) => {
        state.investors.unshift(action.payload);
      })
      // 🛡️ REDUCER: UI STATE DESTRUCTION
      .addCase(deleteInvestor.fulfilled, (state, action: PayloadAction<string>) => {
        state.investors = state.investors.filter(
          i => String(i.id) !== String(action.payload) && String((i as any)._id) !== String(action.payload)
        );
      });
  },
});

export const { clearInvestorState } = investorSlice.actions;
export default investorSlice.reducer;
