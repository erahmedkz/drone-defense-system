// src/hooks/useI18n.ts

import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { normalizeLanguage, t, type Language, type TranslationKey } from '../i18n';

export function useLanguage(): Language {
  const systemLanguage = useSelector((state: RootState) => state.settings.system.language);
  return normalizeLanguage(systemLanguage);
}

export function useI18n() {
  const lang = useLanguage();
  return {
    lang,
    t: (key: TranslationKey) => t(lang, key),
  };
}
