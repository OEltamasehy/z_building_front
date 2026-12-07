/**
 * UI strings: one JSON file per namespace in ./en and ./ar (same file names, same keys).
 * `t('users.title')` reads `users.json` → "title". Arabic falls back to English, then the key.
 */
export type Language = 'en' | 'ar';

type Dict = Record<string, unknown>;

function merge(modules: Record<string, unknown>): Dict {
  const out: Dict = {};
  for (const [path, mod] of Object.entries(modules)) {
    const name = path.split('/').pop()!.replace(/\.json$/, '');
    out[name] = (mod as { default?: Dict }).default ?? (mod as Dict);
  }
  return out;
}

export const translations: Record<Language, Dict> = {
  en: merge(import.meta.glob('./en/*.json', { eager: true })),
  ar: merge(import.meta.glob('./ar/*.json', { eager: true })),
};

export const LANGUAGE_OPTIONS: { value: Language; label: string; flag: string }[] = [
  { value: 'ar', label: 'العربية', flag: '🇪🇬' },
  { value: 'en', label: 'EN', flag: '🇺🇸' },
];
