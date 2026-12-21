import { useQuery } from '@tanstack/react-query';
import api, { isNotFoundError } from '@/config/api';
import { makeAdminResource } from '@/hooks/useResource';
import { useTranslation } from '@/hooks/useTranslation';
import type {
  AdminComment,
  AdminCompany,
  AdminEvent,
  AdminJob,
  AdminLibraryItem,
  AdminListing,
  AdminPost,
  AdminReport,
  AdminRequest,
  AdminTender,
  AdminUser,
  AuditEvent,
  Bi,
  ContentPage,
  DashboardData,
  FaqItem,
  PriceIndex,
  PublicPage,
  ReferenceData,
  SupportTicket,
  UserWrite,
} from '@/types';

const A = '/api/v1/admin';

export const usersApi = makeAdminResource<AdminUser, UserWrite>('admin-users', `${A}/users/`);
export const companiesApi = makeAdminResource<AdminCompany, Record<string, unknown>>('admin-companies', `${A}/companies/`);
export const postsApi = makeAdminResource<AdminPost>('admin-posts', `${A}/posts/`);
export const commentsApi = makeAdminResource<AdminComment>('admin-comments', `${A}/comments/`);
export const listingsApi = makeAdminResource<AdminListing>('admin-listings', `${A}/listings/`);
export const requestsApi = makeAdminResource<AdminRequest>('admin-requests', `${A}/requests/`);
export const tendersApi = makeAdminResource<AdminTender>('admin-tenders', `${A}/tenders/`);
export const jobsApi = makeAdminResource<AdminJob>('admin-jobs', `${A}/jobs/`);
export const libraryApi = makeAdminResource<AdminLibraryItem>('admin-library', `${A}/library/`);
export const eventsApi = makeAdminResource<AdminEvent, Record<string, unknown>>('admin-events', `${A}/events/`);
export const faqApi = makeAdminResource<FaqItem>('admin-faq', `${A}/faq/`);
export const pagesApi = makeAdminResource<ContentPage>('admin-pages', `${A}/pages/`);
export const pricesApi = makeAdminResource<PriceIndex, Record<string, unknown>>('admin-prices', `${A}/prices/`);
export const reportsApi = makeAdminResource<AdminReport>('admin-reports', `${A}/reports/`);
export const ticketsApi = makeAdminResource<SupportTicket>('admin-tickets', `${A}/tickets/`);
export const auditApi = makeAdminResource<AuditEvent>('admin-audit', `${A}/audit/`);

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await api.get<DashboardData>(`${A}/dashboard/`)).data,
    refetchInterval: 60_000,
  });
}

/** The app's fixed taxonomies (cities, company kinds, categories…), public and cached for an hour. */
export function useReference() {
  return useQuery({
    queryKey: ['reference'],
    queryFn: async () => (await api.get<ReferenceData>('/api/v1/reference/')).data,
    staleTime: 1000 * 60 * 60,
  });
}

/**
 * A page as the app reads it (`/api/v1/pages/<slug>/`, public, both languages): what the public /terms and
 * /privacy screens show. A 404 means the page doesn't exist yet: not worth a retry.
 */
export function usePublicPage(slug: string) {
  return useQuery({
    queryKey: ['public-page', slug],
    queryFn: async () => (await api.get<PublicPage>(`/api/v1/pages/${slug}/`)).data,
    retry: (failures, error) => !isNotFoundError(error) && failures < 1,
  });
}

/** Picks the active language's text from `{ar, en}` (or a pair of strings), falling back to the other. */
export function useBi() {
  const { language } = useTranslation();
  return (value: Bi | string | null | undefined, en?: string) => {
    if (!value) return '';
    if (typeof value === 'string') return language === 'en' ? en || value : value || en || '';
    return language === 'en' ? value.en || value.ar : value.ar || value.en;
  };
}

/** `{ar, en}` from an object's `<field>_ar` / `<field>_en` columns, in the active language. */
export function useBiField() {
  const { language } = useTranslation();
  return (obj: object | null | undefined, field: string) => {
    if (!obj) return '';
    const row = obj as Record<string, unknown>;
    const ar = (row[`${field}_ar`] as string) || '';
    const en = (row[`${field}_en`] as string) || '';
    return language === 'en' ? en || ar : ar || en;
  };
}

/** Dropdown options from a reference list, labelled in the active language. */
export function useRefOptions<K extends string | number>(items: { id: K; name: Bi }[] | undefined) {
  const bi = useBi();
  return (items ?? []).map((item) => ({ value: item.id, label: bi(item.name) }));
}
