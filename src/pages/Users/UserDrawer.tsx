import React from 'react';
import { Drawer, Descriptions, Tag, Button, Space, Spin, Avatar } from 'antd';
import { FiEdit2, FiKey, FiLogOut, FiShield } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { usersApi, useBi, useReference } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { StatusTag } from '@/components/common/StatusTag';
import { CompanyCell } from '@/components/common/EntityCells';
import { formatDateTime } from '@/utils/format';
import { initialsOf } from '@/utils/initials';
import type { AdminUser } from '@/types';

interface Props {
  userId: string | null;
  onClose: () => void;
  onEdit: (user: AdminUser) => void;
  onSetPassword: (user: AdminUser) => void;
}

export const UserDrawer: React.FC<Props> = ({ userId, onClose, onEdit, onSetPassword }) => {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const bi = useBi();
  const { data: ref } = useReference();
  const { data: user, isLoading } = usersApi.useDetail(userId);
  const signOut = usersApi.useAction('sign-out', 'users.signedOut');
  const roleName = (key: string) => bi(ref?.roles.find((r) => r.id === key)?.name) || key;
  const interestName = (key: string) => bi(ref?.interests.find((r) => r.id === key)?.name) || key;
  const pick = (ar: string, en: string) => (language === 'en' ? en || ar : ar || en) || '—';

  return (
    <Drawer open={!!userId} onClose={onClose} width={620} title={t('users.details')} destroyOnHidden>
      {isLoading || !user ? (
        <div className="flex justify-center py-12">
          <Spin />
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4 mb-6">
            <Avatar size={64} src={user.avatar || undefined} className="z-avatar">
              {initialsOf(user.name || '?')}
            </Avatar>
            <div>
              <div className="text-lg font-semibold flex items-center gap-2">
                {user.name || '—'}
                {user.is_superuser && <FiShield className="text-primary" />}
              </div>
              <div className="text-sm text-muted-foreground">{pick(user.title_ar, user.title_en)}</div>
              <Space size={4} className="mt-2" wrap>
                <StatusTag value={user.deleted_at ? 'removed' : user.status} />
                {user.is_superuser && <Tag color="purple">{t('users.superAdmin')}</Tag>}
                {user.verified && <Tag color="green">{t('users.verifiedBadge')}</Tag>}
              </Space>
            </div>
          </div>

          {!user.deleted_at && (
            <Space className="mb-6" wrap>
              <Button icon={<FiEdit2 />} onClick={() => onEdit(user)}>
                {t('common.edit')}
              </Button>
              <Button icon={<FiKey />} onClick={() => onSetPassword(user)}>
                {t('users.setPassword')}
              </Button>
              <Button icon={<FiLogOut />} loading={signOut.isPending} onClick={() => signOut.mutate({ id: user.id })}>
                {t('users.signOutEverywhere')}
              </Button>
              <Button onClick={() => navigate(`/audit?target_id=${user.id}`)}>{t('users.viewAudit')}</Button>
            </Space>
          )}

          <Descriptions column={1} size="small" bordered>
            <Descriptions.Item label={t('users.fields.phone')}>
              <span dir="ltr">{user.phone || '—'}</span>{' '}
              {user.phone && (user.phone_verified_at ? <Tag color="green">{t('users.phoneVerified')}</Tag> : <Tag color="gold">{t('users.phoneUnverified')}</Tag>)}
            </Descriptions.Item>
            <Descriptions.Item label={t('users.fields.email')}>
              <span dir="ltr">{user.email || '—'}</span>
            </Descriptions.Item>
            <Descriptions.Item label={t('users.columns.type')}>{t(`enums.accountType.${user.account_type}`)}</Descriptions.Item>
            <Descriptions.Item label={t('users.columns.company')}>
              <CompanyCell company={user.company} />
            </Descriptions.Item>
            <Descriptions.Item label={t('common.city')}>{user.city || '—'}</Descriptions.Item>
            <Descriptions.Item label={t('users.fields.specialty')}>{pick(user.specialty_ar, user.specialty_en)}</Descriptions.Item>
            <Descriptions.Item label={t('users.fields.years')}>{user.years_experience}</Descriptions.Item>
            <Descriptions.Item label={t('users.fields.roles')}>{user.roles.map(roleName).join('، ') || '—'}</Descriptions.Item>
            <Descriptions.Item label={t('users.fields.interests')}>{user.interests.map(interestName).join('، ') || '—'}</Descriptions.Item>
            <Descriptions.Item label={t('users.fields.bio')}>
              <div className="whitespace-pre-wrap">{pick(user.bio_ar, user.bio_en)}</div>
            </Descriptions.Item>
            <Descriptions.Item label={t('users.network')}>
              {t('users.networkCounts', { connections: user.connections_count, followers: user.followers_count })}
            </Descriptions.Item>
            <Descriptions.Item label={t('users.inviteCode')}>
              <code>{user.invite_code || '—'}</code>
            </Descriptions.Item>
            <Descriptions.Item label={t('users.columns.joined')}>{formatDateTime(user.date_joined)}</Descriptions.Item>
            <Descriptions.Item label={t('users.lastLogin')}>{user.last_login ? formatDateTime(user.last_login) : t('common.never')}</Descriptions.Item>
            <Descriptions.Item label={t('users.columns.lastSeen')}>{user.last_seen_at ? formatDateTime(user.last_seen_at) : t('common.never')}</Descriptions.Item>
            {user.deleted_at && <Descriptions.Item label={t('users.deletedAt')}>{formatDateTime(user.deleted_at)}</Descriptions.Item>}
            <Descriptions.Item label="ID">
              <code className="text-xs">{user.id}</code>
            </Descriptions.Item>
          </Descriptions>
        </>
      )}
    </Drawer>
  );
};
