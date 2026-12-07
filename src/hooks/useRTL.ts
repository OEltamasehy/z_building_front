import { useTranslation } from './useTranslation';

/** Derives text direction from the active language — Arabic renders RTL. */
export function useRTL() {
  const { language } = useTranslation();
  const isRTL = language === 'ar';
  return { isRTL, dir: isRTL ? 'rtl' : 'ltr' } as const;
}
