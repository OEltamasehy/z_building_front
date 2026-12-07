import { useCurrentUser } from './useAuth';
import { useTranslation } from './useTranslation';

/** The signed-in admin's name in the active language, falling back through the other language and email. */
export function useDisplayName() {
  const { data: currentUser } = useCurrentUser();
  const { t, language } = useTranslation();
  const name = currentUser ? (language === 'en' ? currentUser.name_en || currentUser.name_ar : currentUser.name_ar || currentUser.name_en) : '';
  const displayName = name || currentUser?.email || t('common.adminBadge');
  return { currentUser, displayName };
}
