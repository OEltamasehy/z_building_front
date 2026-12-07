import React from 'react';
import { Tooltip } from 'antd';
import { FiCheckCircle, FiShield } from 'react-icons/fi';
import { useTranslation } from '@/hooks/useTranslation';
import { initialsOf } from '@/utils/initials';
import type { CompanyRef, UserRef } from '@/types';

/** The app's ZAvatar: the entity's own colour with its initials (or the photo); companies are rounded squares. */
export const ZAvatar: React.FC<{
  name?: string;
  initials?: string;
  color?: string;
  src?: string | null;
  size?: number;
  square?: boolean;
}> = ({ name = '', initials, color = '#0B9444', src, size = 40, square = false }) => (
  <span
    className={`z-av${square ? ' z-av--square' : ''}`}
    style={{
      width: size,
      height: size,
      fontSize: size * 0.36,
      background: src ? 'var(--z-surface-alt)' : `linear-gradient(135deg, ${color}d9, ${color})`,
    }}
  >
    {src ? <img src={src} alt="" loading="lazy" /> : initials || initialsOf(name, 'Z')}
  </span>
);

/** Avatar + name + contact for a person in a table cell. */
export const PersonCell: React.FC<{ user: UserRef | null | undefined; onClick?: () => void; size?: number }> = ({ user, onClick, size = 40 }) => {
  const { t } = useTranslation();
  if (!user) return <span className="text-muted-foreground">—</span>;
  return (
    <div className={`z-cell${onClick ? ' z-cell--link' : ''}`} onClick={onClick}>
      <ZAvatar name={user.name} initials={user.initials} color={user.color} src={user.avatar} size={size} />
      <div className="z-cell__text">
        <div className="z-cell__name">
          <span>{user.name || '—'}</span>
          {user.is_superuser && (
            <Tooltip title={t('users.superAdmin')}>
              <FiShield style={{ color: 'var(--z-purple)' }} size={13} />
            </Tooltip>
          )}
        </div>
        <div className="z-cell__sub" dir="ltr" style={{ textAlign: 'start' }}>
          {user.phone || user.email || ''}
        </div>
      </div>
    </div>
  );
};

/** Logo + name (+ blue tick) for a company page in a table cell. */
export const CompanyCell: React.FC<{ company: CompanyRef | null | undefined; onClick?: () => void; size?: number }> = ({
  company,
  onClick,
  size = 40,
}) => {
  const { t } = useTranslation();
  if (!company) return <span className="text-muted-foreground">—</span>;
  return (
    <div className={`z-cell${onClick ? ' z-cell--link' : ''}`} onClick={onClick}>
      <ZAvatar name={company.name} initials={company.initials} color={company.color} src={company.logo} size={size} square />
      <div className="z-cell__text">
        <div className="z-cell__name">
          <span>{company.name || '—'}</span>
          {company.verified && (
            <Tooltip title={t('companies.verified')}>
              <FiCheckCircle style={{ color: 'var(--z-verified)' }} size={13} />
            </Tooltip>
          )}
        </div>
        <div className="z-cell__sub">{t(`enums.orgKind.${company.kind}`)}</div>
      </div>
    </div>
  );
};
