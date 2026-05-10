/**
 * 🔡 GUJARATI TRANSLITERATOR
 * Pure utility — zero dependencies, no API calls, fully offline.
 * Converts Gujarati Unicode text to phonetic English.
 *
 * Unicode block: U+0A80 – U+0AFF (Gujarati)
 */

// ─── Special Combining Characters ─────────────────────────────────────────────
const VIRAMA      = '\u0ACD'; // ્  (halant — suppresses inherent 'a')
const ANUSVARA    = '\u0A82'; // ં  (nasal 'n')
const VISARGA     = '\u0A83'; // ઃ  (aspiration 'h')
const CHANDRABINDU = '\u0A81'; // ઁ  (nasal)
const AVAGRAHA    = '\u0ABD'; // ઽ

// ─── Consonant Map (base form, no inherent 'a') ────────────────────────────────
const CONSONANT_MAP: Record<string, string> = {
  '\u0A95': 'k',    // ક  ka
  '\u0A96': 'kh',   // ખ  kha
  '\u0A97': 'g',    // ગ  ga
  '\u0A98': 'gh',   // ઘ  gha
  '\u0A99': 'ng',   // ઙ  nga
  '\u0A9A': 'ch',   // ચ  cha
  '\u0A9B': 'chh',  // છ  chha
  '\u0A9C': 'j',    // જ  ja
  '\u0A9D': 'jh',   // ઝ  jha
  '\u0A9E': 'ny',   // ઞ  nya
  '\u0A9F': 't',    // ટ  tta
  '\u0AA0': 'th',   // ઠ  ttha
  '\u0AA1': 'd',    // ડ  dda
  '\u0AA2': 'dh',   // ઢ  ddha
  '\u0AA3': 'n',    // ણ  nna
  '\u0AA4': 't',    // ત  ta
  '\u0AA5': 'th',   // થ  tha
  '\u0AA6': 'd',    // દ  da
  '\u0AA7': 'dh',   // ધ  dha
  '\u0AA8': 'n',    // ન  na
  '\u0AAA': 'p',    // પ  pa
  '\u0AAB': 'f',    // ફ  pha/fa
  '\u0AAC': 'b',    // બ  ba
  '\u0AAD': 'bh',   // ભ  bha
  '\u0AAE': 'm',    // મ  ma
  '\u0AAF': 'y',    // ય  ya
  '\u0AB0': 'r',    // ર  ra
  '\u0AB2': 'l',    // લ  la
  '\u0AB3': 'l',    // ળ  lla (retroflex)
  '\u0AB5': 'v',    // વ  va
  '\u0AB6': 'sh',   // શ  sha
  '\u0AB7': 'sh',   // ષ  ssa
  '\u0AB8': 's',    // સ  sa
  '\u0AB9': 'h',    // હ  ha
};

// ─── Independent Vowel Map ─────────────────────────────────────────────────────
const VOWEL_MAP: Record<string, string> = {
  '\u0A85': 'a',    // અ
  '\u0A86': 'aa',   // આ
  '\u0A87': 'i',    // ઇ
  '\u0A88': 'ee',   // ઈ
  '\u0A89': 'u',    // ઉ
  '\u0A8A': 'oo',   // ઊ
  '\u0A8B': 'ri',   // ઋ
  '\u0A8C': 'li',   // ઌ (rare)
  '\u0A8D': 'e',    // ઍ (rare)
  '\u0A8F': 'e',    // એ
  '\u0A90': 'ai',   // ઐ
  '\u0A91': 'o',    // ઑ (rare)
  '\u0A93': 'o',    // ઓ
  '\u0A94': 'au',   // ઔ
};

// ─── Dependent Vowel (Matra) Map ───────────────────────────────────────────────
const MATRA_MAP: Record<string, string> = {
  '\u0ABE': 'aa',   // ા
  '\u0ABF': 'i',    // િ
  '\u0AC0': 'ee',   // ી
  '\u0AC1': 'u',    // ુ
  '\u0AC2': 'oo',   // ૂ
  '\u0AC3': 'ri',   // ૃ
  '\u0AC4': 'rri',  // ૄ (rare)
  '\u0AC5': 'e',    // ૅ (rare)
  '\u0AC7': 'e',    // ે
  '\u0AC8': 'ai',   // ૈ
  '\u0AC9': 'o',    // ૉ (rare)
  '\u0ACB': 'o',    // ો
  '\u0ACC': 'au',   // ૌ
};

// ─── Gujarati Numeral Map ──────────────────────────────────────────────────────
const GUJARATI_NUMERALS: Record<string, string> = {
  '\u0AE6': '0', '\u0AE7': '1', '\u0AE8': '2', '\u0AE9': '3', '\u0AEA': '4',
  '\u0AEB': '5', '\u0AEC': '6', '\u0AED': '7', '\u0AEE': '8', '\u0AEF': '9',
};

// ─── Helpers ───────────────────────────────────────────────────────────────────
const isConsonant  = (c: string) => c in CONSONANT_MAP;
const isVowel      = (c: string) => c in VOWEL_MAP;
const isMatra      = (c: string) => c in MATRA_MAP;
const isNumeral    = (c: string) => c in GUJARATI_NUMERALS;

/**
 * Returns true if the string is entirely within the Gujarati Unicode block
 * (including matras, virama, digits, punctuation inside that block).
 * Letters that are NOT in U+0A80–U+0AFF and NOT ASCII digits/spaces/punctuation
 * are considered non-Gujarati.
 */
export const isGujaratiChar = (char: string): boolean => {
  const cp = char.codePointAt(0) ?? 0;
  return cp >= 0x0A80 && cp <= 0x0AFF;
};

/**
 * Returns true if the text contains any Latin alphabet character (A-Z, a-z).
 * Used to block English input in Gujarati mode.
 */
export const hasEnglishAlpha = (text: string): boolean => /[a-zA-Z]/.test(text);

/**
 * Returns true when the input is valid for the current language mode.
 * In Gujarati mode ('gu'), English alpha characters are NOT allowed.
 * In any other mode, all input is valid.
 */
export const isValidDriverInput = (text: string, lang: string): boolean => {
  if (lang !== 'gu') return true;
  return !hasEnglishAlpha(text);
};

// ─── Core Transliterator ───────────────────────────────────────────────────────
/**
 * Converts Gujarati Unicode text to its phonetic English (Latin) equivalent.
 *
 * Algorithm:
 *   - Consonant + VIRAMA   → consonant only (no inherent 'a')
 *   - Consonant + MATRA    → consonant + matra vowel
 *   - Consonant (last)     → consonant only (suppress trailing inherent 'a')
 *   - Consonant (mid)      → consonant + inherent 'a'
 *   - Independent vowel    → vowel string
 *   - ANUSVARA             → 'n'
 *   - VISARGA              → 'h'
 *   - Gujarati numeral     → ASCII digit
 *   - All other chars      → pass through as-is (ASCII, spaces, etc.)
 *
 * @example
 *   transliterateGujaratiToEnglish('પ્રથમેશ') // → 'Prathamesh'
 *   transliterateGujaratiToEnglish('સુરત')    // → 'Surat'
 *   transliterateGujaratiToEnglish('Already English') // → 'Already English'
 */
export const transliterateGujaratiToEnglish = (text: string): string => {
  if (!text || typeof text !== 'string') return text;

  // Fast-path: if no Gujarati characters, return as-is
  if (!/[\u0A80-\u0AFF]/.test(text)) return text;

  const chars = [...text]; // handle multi-codepoint (though Gujarati is BMP)
  let result = '';
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    const next = chars[i + 1];

    // ── Gujarati numeral ──────────────────────────────────────────────────────
    if (isNumeral(ch)) {
      result += GUJARATI_NUMERALS[ch];
      i++;
      continue;
    }

    // ── Skip standalone virama (shouldn't appear alone but be safe) ───────────
    if (ch === VIRAMA) { i++; continue; }

    // ── ANUSVARA ─────────────────────────────────────────────────────────────
    if (ch === ANUSVARA || ch === CHANDRABINDU) {
      result += 'n';
      i++;
      continue;
    }

    // ── VISARGA ──────────────────────────────────────────────────────────────
    if (ch === VISARGA) {
      result += 'h';
      i++;
      continue;
    }

    // ── AVAGRAHA ─────────────────────────────────────────────────────────────
    if (ch === AVAGRAHA) {
      result += "'";
      i++;
      continue;
    }

    // ── Independent vowel ────────────────────────────────────────────────────
    if (isVowel(ch)) {
      result += VOWEL_MAP[ch];
      i++;
      continue;
    }

    // ── Consonant ────────────────────────────────────────────────────────────
    if (isConsonant(ch)) {
      const base = CONSONANT_MAP[ch];

      // Consonant + VIRAMA → no inherent 'a', skip virama
      if (next === VIRAMA) {
        result += base;
        i += 2;
        continue;
      }

      // Consonant + MATRA → consonant + explicit vowel
      if (next && isMatra(next)) {
        result += base + MATRA_MAP[next];
        i += 2;
        continue;
      }

      // Last consonant in word → no trailing inherent 'a'
      if (!next || next === ' ' || next === '\n') {
        result += base;
        i++;
        continue;
      }

      // Mid-word consonant → inherent 'a'
      result += base + 'a';
      i++;
      continue;
    }

    // ── Matra appearing without preceding consonant (edge case) ──────────────
    if (isMatra(ch)) {
      result += MATRA_MAP[ch];
      i++;
      continue;
    }

    // ── All other characters (ASCII, spaces, punctuation, numbers) ────────────
    result += ch;
    i++;
  }

  // Capitalise first letter of each word for names/places
  return result.replace(/\b\w/g, (l) => l.toUpperCase());
};

/**
 * Transliterates only text-semantic string fields of a driver entry object.
 * Numeric and system fields are left untouched.
 *
 * Fields transliterated: city, customer_name, driver_name
 * Fields skipped: card_no, vehicle_no, water, cash_recharge, date, driver_id
 */
export const transliterateDriverEntry = <T extends Record<string, any>>(entry: T): T => {
  const TEXT_FIELDS = ['city', 'customer_name', 'driver_name'] as const;
  const result = { ...entry };
  for (const field of TEXT_FIELDS) {
    if (typeof result[field] === 'string') {
      result[field] = transliterateGujaratiToEnglish(result[field]);
    }
  }
  return result;
};

// ─── English → Gujarati City Display ──────────────────────────────────────────
/**
 * Lookup table of common Indian city / hub names → Gujarati script.
 * Keys are lowercase. For unlisted cities, a phonetic fallback is used.
 */
const CITY_GU_MAP: Record<string, string> = {
  // Gujarat
  'ahmedabad':    'અમદાવાદ',
  'surat':        'સુરત',
  'vadodara':     'વડોદરા',
  'rajkot':       'રાજકોટ',
  'bhavnagar':    'ભાવનગર',
  'jamnagar':     'જામનગર',
  'junagadh':     'જૂનાગઢ',
  'gandhinagar':  'ગાંધીનગર',
  'anand':        'આણંદ',
  'navsari':      'નવસારી',
  'mehsana':      'મહેસાણા',
  'bharuch':      'ભરૂચ',
  'valsad':       'વલસાડ',
  'morbi':        'મોરબી',
  'surendranagar':'સુરેન્દ્રનગર',
  'patan':        'પાટણ',
  'botad':        'બોટાદ',
  'dahod':        'દાહોદ',
  'amreli':       'અમરેલી',
  'porbandar':    'પોરબંદર',
  'godhra':       'ગોધરા',
  'dhoraji':      'ધોરાજી',
  'dwarka':       'દ્વારકા',
  'palitana':     'પાલિતાણા',
  'veraval':      'વેરાવળ',
  'deesa':        'ડીસા',
  'palanpur':     'પાલનપુર',
  // Maharashtra
  'mumbai':       'મુંબઈ',
  'pune':         'પૂણે',
  'nagpur':       'નાગપુર',
  'thane':        'થાણે',
  'kalyan':       'કલ્યાણ',
  'nashik':       'નાશિક',
  'aurangabad':   'ઔરંગાબાદ',
  'solapur':      'સોલાપુર',
  'kolhapur':     'કોલ્હાપુર',
  'pali':         'પાળી',
  'navi mumbai':  'નવી મુંબઈ',
  // Other Indian cities
  'delhi':        'દિલ્હી',
  'new delhi':    'નવી દિલ્હી',
  'jaipur':       'જયપુર',
  'kolkata':      'કોલકાતા',
  'chennai':      'ચેન્નઈ',
  'bangalore':    'બેંગ્લોર',
  'bengaluru':    'બેંગ્લોર',
  'hyderabad':    'હૈદરાબાદ',
  'lucknow':      'લખનૌ',
  'kanpur':       'કાનપુર',
  'indore':       'ઇન્દોર',
  'bhopal':       'ભોપાલ',
  'patna':        'પટના',
  'agra':         'આગ્રા',
  'varanasi':     'વારાણસી',
  'jodhpur':      'જોધપુર',
  'udaipur':      'ઉદયપુર',
  'ajmer':        'અજમેર',
  'bikaner':      'બીકાનેર',
  'kota':         'કોટા',
  'chandigarh':   'ચંડીગઢ',
  'amritsar':     'અમૃતસર',
  'ludhiana':     'લુધિયાણા',
  'srinagar':     'શ્રીનગર',
  'guwahati':     'ગુવાહાટી',
  'bhubaneswar':  'ભુવનેશ્વર',
  'visakhapatnam':'વિશાખાપટ્ટણ',
  'coimbatore':   'કોઇમ્બતૂર',
  'kochi':        'કોચ્ચિ',
  'thiruvananthapuram': 'તિરૂવનંતપુરમ',
  // Hub suffixes / directions
  'hub':          'હબ',
  'east':         'ઈસ્ટ',
  'west':         'વેસ્ટ',
  'north':        'નોર્થ',
  'south':        'સાઉથ',
  'central':      'સેન્ટ્રલ',
  'other':        'અન્ય',
};

/**
 * Converts an English city name to Gujarati script for driver-side display.
 *
 * Strategy:
 *  1. Try exact match in CITY_GU_MAP (case-insensitive).
 *  2. For compound names (e.g. "Mumbai East Hub"), translate word-by-word.
 *  3. Unrecognised words are returned as-is (English) — never errors.
 *
 * This is DISPLAY-ONLY. The English name is always what gets stored in the DB.
 *
 * @example
 *   cityNameToGujarati('Surat')          // → 'સુરત'
 *   cityNameToGujarati('Mumbai East Hub')// → 'મુંબઈ ઈસ્ટ હબ'
 *   cityNameToGujarati('Kalyan')         // → 'કલ્યાણ'
 */
export const cityNameToGujarati = (cityName: string): string => {
  if (!cityName || typeof cityName !== 'string') return cityName;

  // Fast-path: already Gujarati
  if (/[\u0A80-\u0AFF]/.test(cityName)) return cityName;

  // Exact match (case-insensitive)
  const lower = cityName.trim().toLowerCase();
  if (CITY_GU_MAP[lower]) return CITY_GU_MAP[lower];

  // Try without suffix like " (Hub)"
  const stripped = lower.replace(/\s*\(hub\)\s*$/i, '').trim();
  if (CITY_GU_MAP[stripped]) {
    return CITY_GU_MAP[stripped] + (lower !== stripped ? ' (હબ)' : '');
  }

  // Word-by-word fallback for compound names e.g. "Mumbai East Hub"
  const words = cityName.trim().split(/\s+/);
  if (words.length > 1) {
    const converted = words.map(w => CITY_GU_MAP[w.toLowerCase()] ?? w);
    return converted.join(' ');
  }

  // Unknown single word — return as-is
  return cityName;
};
