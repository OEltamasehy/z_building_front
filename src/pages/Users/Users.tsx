import React, { useState } from 'react';
import { Table, Button, Input, Select, Tooltip, Space, Popconfirm, Dropdown, Form } from 'antd';
import { FiPlus, FiSearch, FiUsers, FiEdit2, FiEye, FiMoreHorizontal, FiKey, FiLogOut, FiTrash2, FiDownload } from 'react-icons/fi';
import { usersApi } from '@/hooks/resources';
import { useCurrentUser } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPills } from '@/components/common/FilterPills';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { Badge, StatusTag } from '@/components/common/StatusTag';
import { CompanyCell, PersonCell } from '@/components/common/EntityCells';
import { ActionModal } from '@/components/common/ActionModal';
import { useDebounced } from '@/hooks/useDebounced';
import { fetchAllForExport } from '@/hooks/useAdminList';
import { exportToCsv } from '@/utils/exportCsv';
import { formatDateTime } from '@/utils/format';
import type { AdminUser } from '@/types';
import { UserModal } from './UserModal';
import { UserDrawer } from './UserDrawer';

const PAGE_SIZE = 20;
type Pill = 'all' | 'active' | 'pending' | 'inactive' | 'admins' | 'deleted';

const PILL_PARAMS: Record<Pill, Record<string, unknown>> = {
  all: { deleted: false },
  active: { status: 'active', deleted: false },
  pending: { status: 'pending_verification', deleted: false },
  inactive: { status: 'inactive', deleted: false },
  admins: { is_superuser: true, deleted: false },
  deleted: { deleted: true },
};

const Users: React.FC = () => {
  const { t } = useTranslation();
  const { data: me } = useCurrentUser();
  const [page, setPage] = useState(1);
  const [pill, setPill] = useState<Pill>('all');
  const [accountType, setAccountType] = useState<string>();
  const [searchDraft, setSearchDraft] = useState('');
  const search = useDebounced(searchDraft.trim());
  const [modalTarget, setModalTarget] = useState<AdminUser | 'new' | null>(null);
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [passwordFor, setPasswordFor] = useState<AdminUser | null>(null);

  const params = { page, page_size: PAGE_SIZE, search, account_type: accountType, ...PILL_PARAMS[pill] };
  const users = usersApi.useList(params);
  const setPassword = usersApi.useAction<{ password: string }>('set-password', 'users.passwordSet');
  const signOut = usersApi.useAction('sign-out', 'users.signedOut');
  const erase = usersApi.useRemove('users.erased');

  const handleExport = async () => {
    const rows = await fetchAllForExport<AdminUser>(usersApi.url, { ...params, page: undefined, page_size: undefined });
    exportToCsv(
      'z-users.csv',
      rows.map((u) => ({
        id: u.id, name_ar: u.name_ar, name_en: u.name_en, phone: u.phone, email: u.email ?? '', account_type: u.account_type,
        status: u.status, verified: u.verified, super_admin: u.is_superuser, city: u.city, company: u.company?.name ?? '',
        joined: u.date_joined, last_seen: u.last_seen_at ?? '',
      })),
    );
  };

  return (
    <div className="admin-page">
      <PageHeader
        icon={<FiUsers />}
        title={t('users.title')}
        subtitle={t('users.subtitle')}
        actions={
          <>
            <Button icon={<FiDownload />} onClick={handleExport}>
              {t('common.export')}
            </Button>
            <Button type="primary" icon={<FiPlus />} onClick={() => setModalTarget('new')}>
              {t('users.add')}
            </Button>
          </>
        }
      />

      <div className="admin-card">
        <div className="admin-toolbar">
          <FilterPills
            options={(['all', 'active', 'pending', 'inactive', 'admins', 'deleted'] as Pill[]).map((key) => ({
              key,
              label: t(`users.pills.${key}`),
              count: key === pill ? users.data?.count : undefined,
            }))}
            active={pill}
            onChange={(key) => {
              setPill(key as Pill);
              setPage(1);
            }}
          />
          <div className="admin-toolbar__right">
            <Select
              allowClear
              value={accountType}
              placeholder={t('users.allAccountTypes')}
              style={{ width: 170 }}
              onChange={(v) => {
                setAccountType(v);
                setPage(1);
              }}
              options={['individual', 'company'].map((v) => ({ value: v, label: t(`enums.accountType.${v}`) }))}
            />
            <Input
              allowClear
              value={searchDraft}
              placeholder={t('users.searchPlaceholder')}
              prefix={<FiSearch />}
              style={{ width: 260 }}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <QueryErrorAlert error={users.error} />

        <Table<AdminUser>
          rowKey="id"
          loading={users.isFetching}
          dataSource={users.data?.results ?? []}
          scroll={{ x: 'max-content' }}
          locale={{ emptyText: t('common.empty') }}
          pagination={{
            current: page,
            total: users.data?.count ?? 0,
            pageSize: PAGE_SIZE,
            onChange: setPage,
            showSizeChanger: false,
            showTotal: (n) => t('common.total', { count: n }),
          }}
          columns={[
            {
              title: t('users.columns.user'),
              key: 'user',
              render: (_, u) => <PersonCell user={u} onClick={() => setDrawerId(u.id)} />,
            },
            {
              title: t('users.columns.type'),
              dataIndex: 'account_type',
              render: (v: string) => t(`enums.accountType.${v}`),
            },
            { title: t('common.status'), dataIndex: 'status', render: (v: string, u) => <StatusTag value={u.deleted_at ? 'removed' : v} /> },
            {
              title: t('users.columns.flags'),
              key: 'flags',
              render: (_, u) => (
                <Space size={4} wrap>
                  {u.is_superuser && <Badge tone="purple">{t('users.superAdmin')}</Badge>}
                  {u.verified && <Badge tone="green">{t('users.verifiedBadge')}</Badge>}
                  {u.demo && <Badge tone="gray">{t('users.demo')}</Badge>}
                  {!u.phone_verified_at && u.phone && <Badge tone="amber">{t('users.phoneUnverified')}</Badge>}
                </Space>
              ),
            },
            { title: t('users.columns.company'), key: 'company', render: (_, u) => <CompanyCell company={u.company} /> },
            { title: t('common.city'), dataIndex: 'city', render: (v: string) => v || '—' },
            { title: t('users.columns.joined'), dataIndex: 'date_joined', render: formatDateTime },
            { title: t('users.columns.lastSeen'), dataIndex: 'last_seen_at', render: (v: string | null) => (v ? formatDateTime(v) : t('common.never')) },
            {
              title: '',
              key: 'actions',
              fixed: 'right',
              render: (_, u) => {
                const isSelf = me?.id === u.id;
                const deleted = !!u.deleted_at;
                return (
                  <Space>
                    <Tooltip title={t('common.view')}>
                      <Button size="small" icon={<FiEye />} onClick={() => setDrawerId(u.id)} />
                    </Tooltip>
                    <Tooltip title={t('common.edit')}>
                      <Button size="small" icon={<FiEdit2 />} disabled={deleted} onClick={() => setModalTarget(u)} />
                    </Tooltip>
                    <Dropdown
                      trigger={['click']}
                      disabled={deleted}
                      menu={{
                        items: [
                          { key: 'password', icon: <FiKey />, label: t('users.setPassword') },
                          { key: 'signout', icon: <FiLogOut />, label: t('users.signOutEverywhere') },
                        ],
                        onClick: ({ key }) => {
                          if (key === 'password') setPasswordFor(u);
                          if (key === 'signout') signOut.mutate({ id: u.id });
                        },
                      }}
                    >
                      <Button size="small" icon={<FiMoreHorizontal />} />
                    </Dropdown>
                    <Popconfirm
                      title={t('users.eraseConfirm', { name: u.name })}
                      description={t('users.eraseHint')}
                      okButtonProps={{ danger: true }}
                      disabled={isSelf || deleted}
                      onConfirm={() => erase.mutate(u.id)}
                    >
                      <Tooltip title={isSelf ? t('users.cannotEraseSelf') : t('common.delete')}>
                        <Button size="small" danger icon={<FiTrash2 />} disabled={isSelf || deleted} />
                      </Tooltip>
                    </Popconfirm>
                  </Space>
                );
              },
            },
          ]}
        />
      </div>

      <UserModal target={modalTarget} onClose={() => setModalTarget(null)} />
      <UserDrawer
        userId={drawerId}
        onClose={() => setDrawerId(null)}
        onEdit={(u) => setModalTarget(u)}
        onSetPassword={(u) => setPasswordFor(u)}
      />
      <ActionModal<{ password: string }>
        open={!!passwordFor}
        title={t('users.setPasswordFor', { name: passwordFor?.name ?? '' })}
        onClose={() => setPasswordFor(null)}
        loading={setPassword.isPending}
        okText={t('users.setPassword')}
        onSubmit={(values) => setPassword.mutateAsync({ id: passwordFor!.id, body: { password: values.password } })}
      >
        <p className="text-sm text-muted-foreground mb-4">{t('users.setPasswordHint')}</p>
        <Form.Item name="password" label={t('users.fields.newPassword')} rules={[{ required: true }, { min: 8, message: t('users.passwordMin') }]}>
          <Input.Password autoComplete="new-password" dir="ltr" />
        </Form.Item>
      </ActionModal>
    </div>
  );
};

export default Users;
