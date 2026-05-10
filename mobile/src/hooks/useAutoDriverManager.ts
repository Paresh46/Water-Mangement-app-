import { supabase, USE_SUPABASE } from '../config/supabase';

// ─── Types ─────────────────────────────────────────────────────────────────────
export interface AutoDriverManager {
  id: string;
  local_investor_id: string;
  name: string;
  mobile?: string;
  login_id: string;
  password_plain: string;
  status: string;
  city?: string;
  isExisting: boolean; // true = linked existing, false = newly created
}

// ─── Helpers ───────────────────────────────────────────────────────────────────
const generatePassword = (): string => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let pwd = '';
  for (let i = 0; i < 8; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
  return pwd;
};

const generateLoginId = (city: string): string => {
  const prefix = city.replace(/\s+/g, '').substring(0, 3).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `DM_${prefix}_${num}`;
};

// ─── Core Hook ─────────────────────────────────────────────────────────────────
/**
 * useAutoDriverManager
 *
 * Provides auto-assignment logic for Driver Managers when a Local Investor
 * is created. PURELY ADDITIVE — does not modify any existing slice, service,
 * API, or database schema. Uses the existing `driver_managers` table as-is.
 *
 * Flow:
 *  1. Check if a Driver Manager already exists for this investor + city.
 *  2. If yes → link and return it (no duplicate created).
 *  3. If no  → create a default Driver Manager for that city and return it.
 */
export const useAutoDriverManager = () => {

  /**
   * Checks Supabase for an existing Driver Manager linked to this investor.
   * Falls back to a city-name match if no exact investor match.
   */
  const checkExistingManager = async (
    investorId: string,
    city: string,
  ): Promise<AutoDriverManager | null> => {
    if (!USE_SUPABASE) return null;

    try {
      // 1️⃣ Try exact investor match
      const { data: exactMatch } = await supabase
        .from('driver_managers')
        .select('*')
        .eq('local_investor_id', investorId)
        .limit(1)
        .single();

      if (exactMatch) {
        return { ...exactMatch, isExisting: true };
      }
    } catch {
      // no exact match — continue
    }

    try {
      // 2️⃣ Try city match (covers the "same city, different investor" scenario)
      const { data: cityMatch } = await supabase
        .from('driver_managers')
        .select('*')
        .ilike('name', `%${city}%`)
        .limit(1)
        .single();

      if (cityMatch) {
        return { ...cityMatch, isExisting: true };
      }
    } catch {
      // no city match either
    }

    return null;
  };

  /**
   * Creates a default Driver Manager entry for the given investor + city.
   * Auto-generates credentials. Returns the created record.
   */
  const createDefaultManager = async (
    investorId: string,
    city: string,
  ): Promise<AutoDriverManager> => {
    const password = generatePassword();
    const loginId = generateLoginId(city);
    const managerName = `${city} Manager`;

    if (!USE_SUPABASE) {
      // Offline / dev simulation
      return {
        id: `temp_dm_${Date.now()}`,
        local_investor_id: investorId,
        name: managerName,
        login_id: loginId,
        password_plain: password,
        status: 'Active',
        city,
        isExisting: false,
      };
    }

    const { data, error } = await supabase
      .from('driver_managers')
      .insert({
        local_investor_id: investorId,
        name: managerName,
        login_id: loginId,
        password_plain: password,
        status: 'Active',
        city,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { ...data, isExisting: false };
  };

  /**
   * Main entry point: checks for existing manager → links OR creates new.
   *
   * @param investorId  - ID of the newly created Local Investor
   * @param city        - City assigned to that investor
   * @returns           - AutoDriverManager with isExisting flag
   */
  const autoAssignDriverManager = async (
    investorId: string,
    city: string,
  ): Promise<AutoDriverManager> => {
    const existing = await checkExistingManager(investorId, city);
    if (existing) return existing;
    return createDefaultManager(investorId, city);
  };

  return { autoAssignDriverManager };
};
