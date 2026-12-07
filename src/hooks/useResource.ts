import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import api, { getApiErrorMessage } from '@/config/api';
import { useAdminList } from '@/hooks/useAdminList';
import { useTranslation } from '@/hooks/useTranslation';

type Payload<W> = W | FormData;

/**
 * Hooks for one /api/v1/admin/<resource>/ endpoint: a server-paginated list, a detail,
 * create / update (JSON, or FormData when a file is attached) / delete, and the
 * resource's extra POST actions (`/<id>/<action>/`). Every write refreshes the resource's
 * queries and the dashboard, and toasts in the dashboard's language.
 */
export function makeAdminResource<T extends { id: string | number }, W = Partial<T>>(key: string, url: string) {
  const refresh = (queryClient: ReturnType<typeof useQueryClient>) => {
    queryClient.invalidateQueries({ queryKey: [key] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  function useList(params: Record<string, unknown>, options?: { enabled?: boolean }) {
    return useAdminList<T>(key, url, params, options);
  }

  function useDetail(id: T['id'] | null | undefined) {
    return useQuery({
      queryKey: [key, 'detail', id],
      queryFn: async () => {
        const { data } = await api.get<T>(`${url}${id}/`);
        return data;
      },
      enabled: id != null,
    });
  }

  function useCreate() {
    const queryClient = useQueryClient();
    const { t } = useTranslation();
    return useMutation({
      mutationFn: async (payload: Payload<W>) => {
        const { data } = await api.post<T>(url, payload);
        return data;
      },
      onSuccess: () => {
        refresh(queryClient);
        toast.success(t('toast.created'));
      },
      onError: (error) => toast.error(getApiErrorMessage(error, t('toast.createFailed'))),
    });
  }

  function useUpdate({ silent = false }: { silent?: boolean } = {}) {
    const queryClient = useQueryClient();
    const { t } = useTranslation();
    return useMutation({
      mutationFn: async ({ id, payload }: { id: T['id']; payload: Payload<W> }) => {
        const { data } = await api.patch<T>(`${url}${id}/`, payload);
        return data;
      },
      onSuccess: () => {
        refresh(queryClient);
        if (!silent) toast.success(t('toast.saved'));
      },
      onError: (error) => toast.error(getApiErrorMessage(error, t('toast.saveFailed'))),
    });
  }

  function useRemove(successKey = 'toast.deleted') {
    const queryClient = useQueryClient();
    const { t } = useTranslation();
    return useMutation({
      mutationFn: async (id: T['id']) => {
        await api.delete(`${url}${id}/`);
      },
      onSuccess: () => {
        refresh(queryClient);
        toast.success(t(successKey));
      },
      onError: (error) => toast.error(getApiErrorMessage(error, t('toast.deleteFailed'))),
    });
  }

  /** POST `/<id>/<action>/` — e.g. users' `set-password`, reports' `remove-content`. */
  function useAction<B = unknown, R = unknown>(action: string, successKey = 'toast.done') {
    const queryClient = useQueryClient();
    const { t } = useTranslation();
    return useMutation({
      mutationFn: async ({ id, body }: { id: T['id']; body?: B }) => {
        const { data } = await api.post<R>(`${url}${id}/${action}/`, body ?? {});
        return data;
      },
      onSuccess: () => {
        refresh(queryClient);
        toast.success(t(successKey));
      },
      onError: (error) => toast.error(getApiErrorMessage(error, t('toast.actionFailed'))),
    });
  }

  return { key, url, useList, useDetail, useCreate, useUpdate, useRemove, useAction };
}

/** JSON body, or FormData when one of `files` holds a File (lists/objects are sent as JSON text). */
export function toPayload(values: Record<string, unknown>, files: Record<string, File | undefined> = {}) {
  const attached = Object.entries(files).filter(([, f]) => f instanceof File);
  if (!attached.length) return values;
  const form = new FormData();
  for (const [k, v] of Object.entries(values)) {
    if (v === undefined) continue;
    if (v === null) form.append(k, '');
    else if (typeof v === 'object') form.append(k, JSON.stringify(v));
    else form.append(k, String(v));
  }
  for (const [k, f] of attached) form.append(k, f as File);
  return form;
}
