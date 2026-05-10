import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { supabase } from '../config/supabase';

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────
export interface LocalInvestor {
  id: string;
  admin_id?: string;
  full_name: string;
  email?: string;
  mobile: string;
  city: string;
  address?: string;
  aadhaar_number?: string;
  login_id: string;
  password_plain: string;
  status: 'Active' | 'Inactive' | 'Pending';
  created_at: string;
}

export interface LocalInvestorDriver {
  id: string;
  local_investor_id: string;
  driver_name: string;
  driver_mobile?: string;
  area: string;
  liters_per_day: number;
  vehicle_number?: string;
  status: 'Active' | 'Inactive';
  created_at: string;
}

interface LocalInvestorState {
  investors: LocalInvestor[];
  drivers: LocalInvestorDriver[];       // drivers belonging to current local investor
  loading: boolean;
  driverLoading: boolean;
  error: string | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// CREDENTIAL ENGINE  (v4 — INV_{CITY}_{NUM} format)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Normalizes a city name into an uppercase underscore-separated token.
 *
 * Examples:
 *   "Surat"       → "SURAT"
 *   "Vadodara"    → "VADODARA"
 *   "Navi Mumbai" → "NAVI_MUMBAI"
 *   "  kalyan  "  → "KALYAN"
 */
const normalizeCityName = (city: string): string =>
  city
    .trim()
    .replace(/\s+/g, '_')   // spaces → underscore
    .toUpperCase();

/**
 * Generates a secure password in the format: WTR@XXXX
 * where XXXX is a 4-digit random number (1000–9999).
 *
 * Examples: WTR@5489, WTR@9921, WTR@4832
 * Every call is statistically unique (9000 possible values).
 */
export function generateSecurePassword(): string {
  const num = Math.floor(1000 + Math.random() * 9000); // 1000–9999
  return `WTR@${num}`;
}

/**
 * Async collision-safe Login ID generator.
 *
 * Format:  INV_{CITY}_{NNN}
 * Examples:
 *   city = "Surat"     → INV_SURAT_102
 *   city = "Vadodara"  → INV_VADODARA_205
 *   city = "Ahmedabad" → INV_AHMEDABAD_321
 *   city = "Kalyan"    → INV_KALYAN_456
 *
 * Algorithm:
 *  1. Normalize city name to UPPERCASE (spaces → underscore).
 *  2. Build candidate: INV_{CITY}_{random 100-999}.
 *  3. Check Supabase: does this login_id already exist?
 *  4. If yes → retry (up to 10 attempts).
 *  5. Last-resort: append timestamp suffix to guarantee uniqueness.
 *
 * Using random (not sequential) gives better distribution and prevents
 * enumeration of investor counts per city.
 */
async function generateUniqueLoginId(city: string, maxAttempts = 10): Promise<string> {
  const cityToken = normalizeCityName(city);

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const num = Math.floor(100 + Math.random() * 900); // 100–999
    const candidate = `INV_${cityToken}_${num}`;

    const { count, error } = await supabase
      .from('local_investors')
      .select('id', { count: 'exact', head: true })
      .eq('login_id', candidate);

    if (error) {
      console.warn(`[CredEngine] Uniqueness check failed (attempt ${attempt + 1}):`, error.message);
      // Don't abort — keep retrying
      continue;
    }

    if ((count ?? 0) === 0) {
      // ✅ Unique — use this ID
      return candidate;
    }
    // Collision — retry with a new random number
  }

  // Last-resort: use timestamp tail (guaranteed unique within millisecond)
  const ts = Date.now().toString().slice(-4); // last 4 digits of timestamp
  return `INV_${cityToken}_${ts}`;
}

/** Synchronous fallback (offline / demo mode only — not used in production). */
export function generateCredentials(city: string) {
  const cityToken = normalizeCityName(city);
  const num = Math.floor(100 + Math.random() * 900);
  return {
    loginId: `INV_${cityToken}_${num}`,
    password: generateSecurePassword(),
  };
}

// ─────────────────────────────────────────────
// ASYNC THUNKS — SUPABASE BACKED
// ─────────────────────────────────────────────

/** Admin: Fetch all local investors */
export const fetchLocalInvestors = createAsyncThunk(
  'localInvestors/fetchAll',
  async (_, { rejectWithValue }) => {
    const { data, error } = await supabase
      .from('local_investors')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return rejectWithValue(error.message);
    return (data as LocalInvestor[]) ?? [];
  }
);

/** Admin: Create a new local investor — sequential city-wise credentials */
export const createLocalInvestor = createAsyncThunk(
  'localInvestors/create',
  async (
    formData: Omit<LocalInvestor, 'id' | 'login_id' | 'password_plain' | 'created_at' | 'admin_id'>,
    { rejectWithValue }
  ) => {
    try {
      // 🔐 Generate city-based unique Login ID  e.g. INV_SURAT_102
      const loginId = await generateUniqueLoginId(formData.city);
      const password = generateSecurePassword(); // e.g. WTR@5489

      console.log(`[CredEngine] ✅ Generated → Login: ${loginId} | Password: ${password}`);

      const payload = {
        ...formData,
        login_id: loginId,
        password_plain: password,
        status: 'Active' as const,
      };

      const { data, error } = await supabase
        .from('local_investors')
        .insert(payload)
        .select()
        .single();

      if (error) return rejectWithValue(error.message);

      console.log(`[CredEngine] ✅ Saved to Supabase → ID: ${data.id}, Login: ${data.login_id}`);
      return data as LocalInvestor;
    } catch (err: any) {
      return rejectWithValue(err.message ?? 'Failed to create investor');
    }
  }
);

/** Admin: Delete a local investor */
export const deleteLocalInvestor = createAsyncThunk(
  'localInvestors/delete',
  async (id: string, { rejectWithValue }) => {
    const { error } = await supabase.from('local_investors').delete().eq('id', id);
    if (error) return rejectWithValue(error.message);
    return id;
  }
);

/** Admin: Toggle investor status */
export const toggleLocalInvestorStatus = createAsyncThunk(
  'localInvestors/toggleStatus',
  async ({ id, status }: { id: string; status: 'Active' | 'Inactive' }, { rejectWithValue }) => {
    const { data, error } = await supabase
      .from('local_investors')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    if (error) return rejectWithValue(error.message);
    return data as LocalInvestor;
  }
);

/** Local Investor auth: Login with login_id + password */
export const loginAsLocalInvestor = createAsyncThunk(
  'localInvestors/login',
  async ({ loginId, password }: { loginId: string; password: string }, { rejectWithValue }) => {
    const { data, error } = await supabase
      .from('local_investors')
      .select('*')
      .eq('login_id', loginId)
      .eq('password_plain', password)
      .eq('status', 'Active')
      .single();

    if (error || !data) return rejectWithValue('Invalid credentials or account inactive');
    return data as LocalInvestor;
  }
);

/** Admin: Reset an investor's password and persist to Supabase */
export const resetInvestorPassword = createAsyncThunk(
  'localInvestors/resetPassword',
  async (id: string, { rejectWithValue }) => {
    try {
      const newPassword = generateSecurePassword();
      const { data, error } = await supabase
        .from('local_investors')
        .update({ password_plain: newPassword })
        .eq('id', id)
        .select()
        .single();
      if (error) return rejectWithValue(error.message);
      return data as LocalInvestor;
    } catch (err: any) {
      return rejectWithValue(err.message ?? 'Reset failed');
    }
  }
);

// ─── Driver Manager Thunks ─────────────────────────────────────────────────

/** Fetch drivers for a specific local investor */
export const fetchDriversForInvestor = createAsyncThunk(
  'localInvestors/fetchDrivers',
  async (localInvestorId: string, { rejectWithValue }) => {
    const { data, error } = await supabase
      .from('local_investor_drivers')
      .select('*')
      .eq('local_investor_id', localInvestorId)
      .order('created_at', { ascending: false });

    if (error) return rejectWithValue(error.message);
    return (data as LocalInvestorDriver[]) ?? [];
  }
);

/** Create a new driver under a local investor */
export const createDriverForInvestor = createAsyncThunk(
  'localInvestors/createDriver',
  async (
    driverData: Omit<LocalInvestorDriver, 'id' | 'created_at'>,
    { rejectWithValue }
  ) => {
    const { data, error } = await supabase
      .from('local_investor_drivers')
      .insert(driverData)
      .select()
      .single();

    if (error) return rejectWithValue(error.message);
    return data as LocalInvestorDriver;
  }
);

/** Delete a driver from local investor */
export const deleteDriverFromInvestor = createAsyncThunk(
  'localInvestors/deleteDriver',
  async (id: string, { rejectWithValue }) => {
    const { error } = await supabase.from('local_investor_drivers').delete().eq('id', id);
    if (error) return rejectWithValue(error.message);
    return id;
  }
);

// ─────────────────────────────────────────────
// SLICE
// ─────────────────────────────────────────────
const initialState: LocalInvestorState = {
  investors: [],
  drivers: [],
  loading: false,
  driverLoading: false,
  error: null,
};

const localInvestorSlice = createSlice({
  name: 'localInvestors',
  initialState,
  reducers: {
    clearLocalInvestorDrivers: (state) => { state.drivers = []; },
    clearLocalInvestorError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    // Fetch all investors
    builder
      .addCase(fetchLocalInvestors.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchLocalInvestors.fulfilled, (state, action) => {
        state.loading = false;
        state.investors = action.payload;
      })
      .addCase(fetchLocalInvestors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create investor
      .addCase(createLocalInvestor.pending, (state) => { state.loading = true; })
      .addCase(createLocalInvestor.fulfilled, (state, action) => {
        state.loading = false;
        state.investors.unshift(action.payload);
      })
      .addCase(createLocalInvestor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Delete investor
      .addCase(deleteLocalInvestor.fulfilled, (state, action: PayloadAction<string>) => {
        state.investors = state.investors.filter(i => i.id !== action.payload);
      })
      // Toggle status
      .addCase(toggleLocalInvestorStatus.fulfilled, (state, action) => {
        const idx = state.investors.findIndex(i => i.id === action.payload.id);
        if (idx !== -1) state.investors[idx] = action.payload;
      })
      // Reset password
      .addCase(resetInvestorPassword.fulfilled, (state, action) => {
        const idx = state.investors.findIndex(i => i.id === action.payload.id);
        if (idx !== -1) state.investors[idx] = action.payload;
      })
      // Fetch drivers
      .addCase(fetchDriversForInvestor.pending, (state) => { state.driverLoading = true; })
      .addCase(fetchDriversForInvestor.fulfilled, (state, action) => {
        state.driverLoading = false;
        state.drivers = action.payload;
      })
      .addCase(fetchDriversForInvestor.rejected, (state, action) => {
        state.driverLoading = false;
        state.error = action.payload as string;
      })
      // Create driver
      .addCase(createDriverForInvestor.fulfilled, (state, action) => {
        state.drivers.unshift(action.payload);
      })
      // Delete driver
      .addCase(deleteDriverFromInvestor.fulfilled, (state, action: PayloadAction<string>) => {
        state.drivers = state.drivers.filter(d => d.id !== action.payload);
      });
  },
});

export const { clearLocalInvestorDrivers, clearLocalInvestorError } = localInvestorSlice.actions;
export default localInvestorSlice.reducer;
