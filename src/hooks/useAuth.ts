import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api, { ACCESS_KEY, LOGIN_URL, REFRESH_KEY, clearSession, getApiErrorMessage } from '@/config/api';
import { useTranslation } from '@/hooks/useTranslation';
import type { AdminUser } from '@/types';

interface LoginResponse {
  access: string;
  refresh: string;
}

/** The signed-in super admin (`GET /api/v1/admin/me/`, refused to anyone else). */
export function useCurrentUser() {
  const hasToken = typeof window !== 'undefined' && !!localStorage.getItem(ACCESS_KEY);
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const { data } = await api.get<AdminUser>('/api/v1/admin/me/');
      return data;
    },
    enabled: hasToken,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
}

export function useLogin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (payload: { identifier: string; password: string }) => {
      const { data } = await api.post<LoginResponse>(LOGIN_URL, payload);
      return data;
    },
    onSuccess: (data) => {
      localStorage.setItem(ACCESS_KEY, data.access);
      localStorage.setItem(REFRESH_KEY, data.refresh);
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      navigate('/', { replace: true });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, t('login.failed')));
    },
  });
}

export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return () => {
    const refresh = localStorage.getItem(REFRESH_KEY);
    // Revoke the refresh token server-side; leaving works even if the call fails.
    if (refresh) api.post('/api/v1/auth/logout/', { refresh }).catch(() => undefined);
    clearSession();
    queryClient.clear();
    navigate('/login', { replace: true });
  };
}
