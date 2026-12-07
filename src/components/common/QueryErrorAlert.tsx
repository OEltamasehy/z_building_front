import React from 'react';
import { Alert } from 'antd';
import { getApiErrorMessage, isForbiddenError } from '@/config/api';
import { useTranslation } from '@/hooks/useTranslation';

/** A failed list/detail load: 403 means the account lost super-admin rights meanwhile. */
export const QueryErrorAlert: React.FC<{ error: unknown }> = ({ error }) => {
  const { t } = useTranslation();
  if (!error) return null;

  return (
    <Alert
      type={isForbiddenError(error) ? 'warning' : 'error'}
      showIcon
      style={{ margin: 16 }}
      title={isForbiddenError(error) ? t('errors.forbiddenTitle') : t('errors.loadFailed')}
      description={isForbiddenError(error) ? t('errors.forbiddenDescription') : getApiErrorMessage(error)}
    />
  );
};
