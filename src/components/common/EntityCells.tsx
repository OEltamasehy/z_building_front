import React from 'react';
import { Avatar, Tooltip } from 'antd';
import { FiCheckCircle, FiShield } from 'react-icons/fi';
import { useTranslation } from '@/hooks/useTranslation';
import { initialsOf } from '@/utils/initials';
import type { CompanyRef, UserRef } from '@/types';

/** Avatar + name + contact for a person in a table cell. */
export const PersonCell: React.FC<{ user: UserRef | null | undefined; onClick?: () => void }> = ({ user, onClick }) => {
  const { t } = useTranslation();
  if (!user) return <span className="text-muted-foreground">—</span>;
  return (
    <div className={`flex items-center gap-3${onClick ? ' cursor-pointer' : ''}`} onClick={onClick}>
      <Avatar src={user.avatar || undefined} className="z-avatar">
        {initialsOf(user.name || '?')}
      </Avatar>
      <div className="min-w-0">
        <div className="font-medium flex items-center gap-1">
          <span className="truncate">{user.name || '—'}</span>
          {user.is_superuser && (
            <Tooltip title={t('users.superAdmin')}>
              <FiShield className="text-primary" size={13} />
            </Tooltip>
          )}
        </div>
        <div className="text-xs text-muted-foreground" dir="ltr">
          {user.phone || user.email || ''}
        </div>
      </div>
    </div>
  );
};

/** Logo + name (+ blue tick) for a company page in a table cell. */
export const CompanyCell: React.FC<{ company: CompanyRef | null | undefined; onClick?: () => void }> = ({ company, onClick }) => {
  const { t } = useTranslation();
  if (!company) return <span className="text-muted-foreground">—</span>;
  return (
    <div className={`flex items-center gap-3${onClick ? ' cursor-pointer' : ''}`} onClick={onClick}>
      <Avatar shape="square" src={company.logo || undefined} className="z-avatar">
        {initialsOf(company.name || '?')}
      </Avatar>
      <div className="min-w-0">
        <div className="font-medium flex items-center gap-1">
          <span className="truncate">{company.name || '—'}</span>
          {company.verified && (
            <Tooltip title={t('companies.verified')}>
              <FiCheckCircle className="text-primary" size={13} />
            </Tooltip>
          )}
        </div>
        <div className="text-xs text-muted-foreground">{t(`enums.orgKind.${company.kind}`)}</div>
      </div>
    </div>
  );
};
