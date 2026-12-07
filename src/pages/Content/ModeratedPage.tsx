import React, { useState } from 'react';
import { Table, Button, Input, Tooltip, Space, Popconfirm, Drawer, Select } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FiSearch, FiEye, FiEyeOff, FiRotateCcw, FiDownload } from 'react-icons/fi';
import { useSearchParams } from 'react-router-dom';
import type { makeAdminResource } from '@/hooks/useResource';
import { fetchAllForExport } from '@/hooks/useAdminList';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPills } from '@/components/common/FilterPills';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { StatusTag } from '@/components/common/StatusTag';
import { useDebounced } from '@/hooks/useDebounced';
import { exportToCsv } from '@/utils/exportCsv';
import { formatDateTime } from '@/utils/format';

const PAGE_SIZE = 20;

type Row = { id: string; status: string; created_at: string };

export interface ModeratedPageProps<T extends Row> {
  api: ReturnType<typeof makeAdminResource<T>>;
  icon: React.ReactNode;
  /** Namespace of the page's strings (title, subtitle, searchPlaceholder). */
  ns: string;
  /** Every status, in pill order; the first is the "visible" one restored to. */
  statuses: string[];
  /** The status DELETE sets (hidden from the app). */
  removedStatus: string;
  columns: ColumnsType<T>;
  /** Query-string filters this page understands (e.g. `seller` on the marketplace). */
  urlFilters?: string[];
  /** Extra toolbar filters: rendered with the current values and a setter. */
  toolbar?: (values: Record<string, unknown>, set: (key: string, value: unknown) => void) => React.ReactNode;
  /** Detail drawer body. */
  renderDetail: (row: T) => React.ReactNode;
  /** Extra writable fields per row (e.g. the marketplace's `featured`) — rendered in the actions column. */
  extraActions?: (row: T, update: (payload: Partial<T>) => void) => React.ReactNode;
  exportRow: (row: T) => Record<string, unknown>;
}

/** List, filter, inspect and moderate one kind of user content (status changes only, DELETE = hide). */
export function ModeratedPage<T extends Row>({
  api,
  icon,
  ns,
  statuses,
  removedStatus,
  columns,
  urlFilters = [],
  toolbar,
  renderDetail,
  extraActions,
  exportRow,
}: ModeratedPageProps<T>) {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [searchDraft, setSearchDraft] = useState('');
  const search = useDebounced(searchDraft.trim());
  const [filters, setFilters] = useState<Record<string, unknown>>(() =>
    Object.fromEntries(urlFilters.map((k) => [k, searchParams.get(k) ?? undefined])),
  );
  const [detail, setDetail] = useState<T | null>(null);

  const params = { page, page_size: PAGE_SIZE, search, status, ...filters };
  const list = api.useList(params);
  const update = api.useUpdate();
  const remove = api.useRemove('toast.removed');
  const visibleStatus = statuses[0];

  const setFilter = (key: string, value: unknown) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const handleExport = async () => {
    const rows = await fetchAllForExport<T>(api.url, { ...params, page: undefined, page_size: undefined });
    exportToCsv(`z-${ns}.csv`, rows.map(exportRow));
  };

  const activeUrlFilters = urlFilters.filter((k) => filters[k]);

  return (
    <div className="admin-page">
      <PageHeader
        icon={icon}
        title={t(`${ns}.title`)}
        subtitle={t(`${ns}.subtitle`)}
        actions={
          <Button icon={<FiDownload />} onClick={handleExport}>
            {t('common.export')}
          </Button>
        }
      />

      <div className="admin-card">
        <div className="admin-toolbar">
          <FilterPills
            options={['all', ...statuses].map((key) => ({
              key,
              label: key === 'all' ? t('common.all') : t(`enums.status.${key}`),
              count: key === status ? list.data?.count : undefined,
            }))}
            active={status}
            onChange={(key) => {
              setStatus(key);
              setPage(1);
            }}
          />
          <div className="admin-toolbar__right">
            {toolbar?.(filters, setFilter)}
            {activeUrlFilters.length > 0 && (
              <Button onClick={() => activeUrlFilters.forEach((k) => setFilter(k, undefined))}>{t('content.clearFilter')}</Button>
            )}
            <Input
              allowClear
              value={searchDraft}
              placeholder={t(`${ns}.searchPlaceholder`)}
              prefix={<FiSearch />}
              style={{ width: 260 }}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <QueryErrorAlert error={list.error} />

        <Table<T>
          rowKey="id"
          loading={list.isFetching}
          dataSource={list.data?.results ?? []}
          scroll={{ x: 'max-content' }}
          locale={{ emptyText: t('common.empty') }}
          pagination={{
            current: page,
            total: list.data?.count ?? 0,
            pageSize: PAGE_SIZE,
            onChange: setPage,
            showSizeChanger: false,
            showTotal: (n) => t('common.total', { count: n }),
          }}
          columns={[
            ...columns,
            { title: t('common.status'), dataIndex: 'status', render: (v: string) => <StatusTag value={v} /> },
            { title: t('common.createdAt'), dataIndex: 'created_at', render: formatDateTime },
            {
              title: '',
              key: 'actions',
              fixed: 'right',
              render: (_, row) => (
                <Space>
                  <Tooltip title={t('common.view')}>
                    <Button size="small" icon={<FiEye />} onClick={() => setDetail(row)} />
                  </Tooltip>
                  {extraActions?.(row, (payload) => update.mutate({ id: row.id, payload }))}
                  <Select
                    size="small"
                    value={row.status}
                    style={{ width: 150 }}
                    popupMatchSelectWidth={false}
                    onChange={(value) => update.mutate({ id: row.id, payload: { status: value } as Partial<T> })}
                    options={statuses.map((s) => ({ value: s, label: t(`enums.status.${s}`) }))}
                  />
                  {row.status === removedStatus ? (
                    <Tooltip title={t('common.restore')}>
                      <Button
                        size="small"
                        icon={<FiRotateCcw />}
                        onClick={() => update.mutate({ id: row.id, payload: { status: visibleStatus } as Partial<T> })}
                      />
                    </Tooltip>
                  ) : (
                    <Popconfirm title={t('common.removeConfirm')} okButtonProps={{ danger: true }} onConfirm={() => remove.mutate(row.id)}>
                      <Tooltip title={t('common.remove')}>
                        <Button size="small" danger icon={<FiEyeOff />} />
                      </Tooltip>
                    </Popconfirm>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </div>

      <Drawer open={!!detail} onClose={() => setDetail(null)} width={640} title={t('common.details')} destroyOnHidden>
        {detail && renderDetail(detail)}
      </Drawer>
    </div>
  );
}
