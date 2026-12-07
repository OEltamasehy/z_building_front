import { keepPreviousData, useQuery } from '@tanstack/react-query';
import api from '@/config/api';
import { cleanParams } from '@/utils/format';
import type { PaginatedResponse } from '@/types';

/** The backend's hard cap on `page_size` — used for CSV exports and small catalogues. */
export const MAX_PAGE_SIZE = 1000;

/**
 * Some v2 endpoints are documented as "paginated or a bare array depending on
 * implementation" — normalise both into the paginated shape.
 */
function normalise<T>(data: PaginatedResponse<T> | T[]): PaginatedResponse<T> {
  return Array.isArray(data) ? { count: data.length, next: null, previous: null, results: data } : data;
}

export async function fetchAdminList<T>(url: string, params: Record<string, unknown>) {
  const { data } = await api.get<PaginatedResponse<T> | T[]>(url, { params: cleanParams(params) });
  return normalise(data);
}

/** Every row matching the current filters (up to the page_size cap), for the Export buttons. */
export async function fetchAllForExport<T>(url: string, params: Record<string, unknown>) {
  const { results } = await fetchAdminList<T>(url, { ...params, page: 1, page_size: MAX_PAGE_SIZE });
  return results;
}

/** Server-paginated, filterable list for the cross-tenant (`manage_all_brands`) admin endpoints. */
export function useAdminList<T>(
  resourceKey: string,
  url: string,
  params: Record<string, unknown>,
  { enabled = true }: { enabled?: boolean } = {},
) {
  const cleaned = cleanParams(params);
  return useQuery({
    queryKey: [resourceKey, cleaned],
    queryFn: () => fetchAdminList<T>(url, cleaned),
    placeholderData: keepPreviousData,
    enabled,
  });
}
