import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { hasEnglishAlpha } from '../utils/gujaratiTransliterator';

/**
 * 🔒 useGujaratiInput
 *
 * A drop-in wrapper around react-hook-form's `onChange` that enforces
 * Gujarati-only character entry when the app language is set to 'gu'.
 *
 * Behaviour:
 *  - lang = 'en'  → passthrough, no restriction.
 *  - lang = 'gu'  → if the new value contains any Latin a-z / A-Z character,
 *                    the change is rejected (old value kept), and an inline
 *                    error message is returned.
 *
 * Allowed in Gujarati mode:
 *  ✅ Gujarati Unicode characters (U+0A80–U+0AFF)
 *  ✅ ASCII digits  0-9
 *  ✅ Spaces, punctuation (comma, dash, dot, slash, etc.)
 *  ❌ Latin alphabet  A-Z / a-z
 *
 * @param rhfOnChange  - The `onChange` function from react-hook-form's Controller field.
 * @param exempt       - When true, bypass restriction (use for vehicle/card number fields).
 *
 * @returns
 *  handleChange  - Pass to TextInput's `onChangeText`.
 *  errorMessage  - Inline restriction message (null when no violation).
 *  clearError    - Call on onBlur to clear any lingering error.
 */
export const useGujaratiInput = (
  rhfOnChange: (value: string) => void,
  exempt: boolean = false,
) => {
  const { i18n, t } = useTranslation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleChange = useCallback(
    (newValue: string) => {
      // No restriction in English mode, or for exempt fields
      if (i18n.language !== 'gu' || exempt) {
        setErrorMessage(null);
        rhfOnChange(newValue);
        return;
      }

      // Block if English alpha present
      if (hasEnglishAlpha(newValue)) {
        setErrorMessage(t('validation.gujarati_only'));
        // Do NOT call rhfOnChange — field stays at current value
        return;
      }

      setErrorMessage(null);
      rhfOnChange(newValue);
    },
    [i18n.language, exempt, rhfOnChange, t],
  );

  const clearError = useCallback(() => setErrorMessage(null), []);

  return { handleChange, errorMessage, clearError };
};
