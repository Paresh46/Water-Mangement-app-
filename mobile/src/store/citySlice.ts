import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cityService, City } from '../services/cityService';

interface CityState {
  cities: City[];
  loading: boolean;
  error: string | null;
  isInitialized: boolean;
}

const initialState: CityState = {
  cities: [],
  loading: false,
  error: null,
  isInitialized: false,
};

// ⚡ ASYNC THUNK: CLOUD DATA FETCH
export const loadCities = createAsyncThunk(
  'cities/loadCities',
  async (_, { rejectWithValue }) => {
    try {
      return await cityService.fetchCities();
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// ⚡ ASYNC THUNK: CLOUD ADD
export const addCityAsync = createAsyncThunk(
  'cities/addCity',
  async (name: string, { rejectWithValue }) => {
    try {
      return await cityService.addCity(name);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// ⚡ ASYNC THUNK: CLOUD TOGGLE
export const toggleCityStatusAsync = createAsyncThunk(
  'cities/toggleStatus',
  async ({ id, status }: { id: string; status: boolean }, { rejectWithValue }) => {
    try {
      await cityService.toggleCityStatus(id, status);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// ⚡ ASYNC THUNK: CLOUD DELETE
export const deleteCityAsync = createAsyncThunk(
  'cities/deleteCity',
  async (id: string, { rejectWithValue }) => {
    try {
      await cityService.deleteCity(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const citySlice = createSlice({
  name: 'cities',
  initialState,
  reducers: {
    // 🔄 REAL-TIME STATE UPDATE
    syncCities: (state, action) => {
      state.cities = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCities.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadCities.fulfilled, (state, action) => {
        state.cities = action.payload;
        state.isInitialized = true;
        state.loading = false;
      })
      .addCase(loadCities.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(addCityAsync.fulfilled, (state, action) => {
        state.cities.unshift(action.payload);
      })
      .addCase(deleteCityAsync.fulfilled, (state, action) => {
        state.cities = state.cities.filter(c => c.id !== action.payload);
      });
  },
});

export const { syncCities } = citySlice.actions;
export default citySlice.reducer;
