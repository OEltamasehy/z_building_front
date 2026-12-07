import React from 'react';
import { Navigate } from 'react-router-dom';
import { Result, Spin } from 'antd';
import { ACCESS_KEY } from '@/config/api';
import { useCurrentUser } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';

/**
 * Gates the whole dashboard behind a valid super-admin session. The backend refuses every
 * /api/v1/admin/ call to anyone else anyway; this only keeps the UI from rendering for them.
 */
export const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const hasToken = !!localStorage.getItem(ACCESS_KEY);
  const { data: currentUser, isLoading } = useCurrentUser();
  const { t } = useTranslation();

  if (!hasToken) return <Navigate to="/login" replace />;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spin size="large" />
      </div>
    );
  }

  if (!currentUser?.is_superuser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Result status="403" title={t('access.title')} subTitle={t('access.subtitle')} />
      </div>
    );
  }

  return <>{children}</>;
};
