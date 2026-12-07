import React, { useState } from 'react';
import { Table, Button, Input, Select, Tooltip, Space, Popconfirm, Switch } from 'antd';
import { FiPlus, FiSearch, FiBriefcase, FiEdit2, FiEye, FiSlash, FiDownload } from 'react-icons/fi';
import { companiesApi, useRefOptions, useReference } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPills } from '@/components/common/FilterPills';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { Badge, StatusTag } from '@/components/common/StatusTag';
import { CompanyCell, PersonCell } from '@/components/common/EntityCells';
import { useDebounced } from '@/hooks/useDebounced';
import { fetchAllForExport } from '@/hooks/useAdminList';
import { exportToCsv } from '@/utils/exportCsv';
import { formatDate, formatNumber } from '@/utils/format';
import type { AdminCompany } from '@/types';
import { CompanyModal } from './CompanyModal';
import { CompanyDrawer } from './CompanyDrawer';

const PAGE_SIZE = 20;
type Pill = 'all' | 'unverified' | 'verified' | 'suspended' | 'personal';
const PILL_PARAMS: Record<Pill, Record<string, unknown>> = {
  all: { is_personal: false },
  unverified: { is_personal: false, verified: false, status: 'active' },
  verified: { is_personal: false, verified: true },
  suspended: { status: 'suspended' },
  personal: { is_personal: true },
};

const Companies: React.FC = () => {
  const { t } = useTranslation();
  const { data: ref } = useReference();
  const kindOptions = useRefOptions(ref?.org_kinds);
  const [page, setPage] = useState(1);
  const [pill, setPill] = useState<Pill>('all');
  const [kind, setKind] = useState<string>();
  const [searchDraft, setSearchDraft] = useState('');
  const search = useDebounced(searchDraft.trim());
  const [modalTarget, setModalTarget] = useState<AdminCompany | 'new' | null>(null);
  const [drawerId, setDrawerId] = useState<string | null>(null);

  const params = { page, page_size: PAGE_SIZE, search, kind, ...PILL_PARAMS[pill] };
  const companies = companiesApi.useList(params);
  const update = companiesApi.useUpdate();
  const suspend = companiesApi.useRemove('companies.suspended');

  const handleExport = async () => {
    const rows = await fetchAllForExport<AdminCompany>(companiesApi.url, { ...params, page: undefined, page_size: undefined });
    exportToCsv(
      'z-companies.csv',
      rows.map((c) => ({
        id: c.id, name_ar: c.name_ar, name_en: c.name_en, kind: c.kind, city: c.city, phone: c.phone, email: c.email,
        commercial_register: c.commercial_register, verified: c.verified, status: c.status, owner: c.owner?.name ?? '',
        followers: c.followers_count, created: c.created_at,
      })),
    );
  };

  return (
    <div className="admin-page">
      <PageHeader
        icon={<FiBriefcase />}
        title={t('companies.title')}
        subtitle={t('companies.subtitle')}
        actions={
          <>
            <Button icon={<FiDownload />} onClick={handleExport}>
              {t('common.export')}
            </Button>
            <Button type="primary" icon={<FiPlus />} onClick={() => setModalTarget('new')}>
              {t('companies.add')}
            </Button>
          </>
        }
      />

      <div className="admin-card">
        <div className="admin-toolbar">
          <FilterPills
            options={(['all', 'unverified', 'verified', 'suspended', 'personal'] as Pill[]).map((key) => ({
              key,
              label: t(`companies.pills.${key}`),
              count: key === pill ? companies.data?.count : undefined,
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
              value={kind}
              placeholder={t('companies.allKinds')}
              style={{ width: 190 }}
              onChange={(v) => {
                setKind(v);
                setPage(1);
              }}
              options={kindOptions}
            />
            <Input
              allowClear
              value={searchDraft}
              placeholder={t('companies.searchPlaceholder')}
              prefix={<FiSearch />}
              style={{ width: 260 }}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <QueryErrorAlert error={companies.error} />

        <Table<AdminCompany>
          rowKey="id"
          loading={companies.isFetching}
          dataSource={companies.data?.results ?? []}
          scroll={{ x: 'max-content' }}
          locale={{ emptyText: t('common.empty') }}
          pagination={{
            current: page,
            total: companies.data?.count ?? 0,
            pageSize: PAGE_SIZE,
            onChange: setPage,
            showSizeChanger: false,
            showTotal: (n) => t('common.total', { count: n }),
          }}
          columns={[
            {
              title: t('companies.columns.company'),
              key: 'company',
              render: (_, c) => <CompanyCell company={c} onClick={() => setDrawerId(c.id)} />,
            },
            { title: t('companies.columns.owner'), key: 'owner', render: (_, c) => <PersonCell user={c.owner} /> },
            { title: t('common.city'), dataIndex: 'city', render: (v: string) => v || '—' },
            {
              title: t('companies.columns.verified'),
              dataIndex: 'verified',
              render: (v: boolean, c) => (
                <Switch
                  size="small"
                  checked={v}
                  loading={update.isPending && update.variables?.id === c.id}
                  onChange={(verified) => update.mutate({ id: c.id, payload: { verified } })}
                />
              ),
            },
            {
              title: t('common.status'),
              dataIndex: 'status',
              render: (v: string, c) => (
                <Space size={4}>
                  <StatusTag value={v} />
                  {c.is_personal && <Badge tone="gray">{t('companies.personal')}</Badge>}
                </Space>
              ),
            },
            { title: t('companies.columns.followers'), dataIndex: 'followers_count', render: formatNumber },
            { title: t('common.createdAt'), dataIndex: 'created_at', render: formatDate },
            {
              title: '',
              key: 'actions',
              fixed: 'right',
              render: (_, c) => (
                <Space>
                  <Tooltip title={t('common.view')}>
                    <Button size="small" icon={<FiEye />} onClick={() => setDrawerId(c.id)} />
                  </Tooltip>
                  <Tooltip title={t('common.edit')}>
                    <Button size="small" icon={<FiEdit2 />} onClick={() => setModalTarget(c)} />
                  </Tooltip>
                  {c.status === 'suspended' ? (
                    <Button size="small" onClick={() => update.mutate({ id: c.id, payload: { status: 'active' } })}>
                      {t('companies.reactivate')}
                    </Button>
                  ) : (
                    <Popconfirm
                      title={t('companies.suspendConfirm', { name: c.name })}
                      description={t('companies.suspendHint')}
                      okButtonProps={{ danger: true }}
                      onConfirm={() => suspend.mutate(c.id)}
                    >
                      <Tooltip title={t('companies.suspend')}>
                        <Button size="small" danger icon={<FiSlash />} />
                      </Tooltip>
                    </Popconfirm>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </div>

      <CompanyModal target={modalTarget} onClose={() => setModalTarget(null)} />
      <CompanyDrawer companyId={drawerId} onClose={() => setDrawerId(null)} onEdit={(c) => setModalTarget(c)} />
    </div>
  );
};

export default Companies;
