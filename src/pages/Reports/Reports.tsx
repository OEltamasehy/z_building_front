import React, { useState } from 'react';
import { Table, Button, Tooltip, Space, Popconfirm, Select, Typography } from 'antd';
import { FiFlag, FiEyeOff, FiCheck } from 'react-icons/fi';
import { reportsApi } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPills } from '@/components/common/FilterPills';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { Badge, StatusTag } from '@/components/common/StatusTag';
import { PersonCell } from '@/components/common/EntityCells';
import { enumLabel, formatDateTime } from '@/utils/format';
import type { AdminReport } from '@/types';

const PAGE_SIZE = 20;
const TARGET_TYPES = ['post', 'comment', 'person', 'company', 'listing', 'request', 'tender', 'job', 'message', 'library'];

const Reports: React.FC = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('open');
  const [targetType, setTargetType] = useState<string>();
  const [reason, setReason] = useState<string>();
  const reports = reportsApi.useList({ page, page_size: PAGE_SIZE, status, target_type: targetType, reason });
  const removeContent = reportsApi.useAction<never, { reports_closed: number }>('remove-content', 'reports.contentRemoved');
  const dismiss = reportsApi.useAction<never, { reports_closed: number }>('dismiss', 'reports.dismissed');

  return (
    <div className="admin-page">
      <PageHeader icon={<FiFlag />} title={t('reports.title')} subtitle={t('reports.subtitle')} />
      <div className="admin-card">
        <div className="admin-toolbar">
          <FilterPills
            options={['open', 'actioned', 'dismissed', 'all'].map((key) => ({
              key,
              label: key === 'all' ? t('common.all') : t(`enums.status.${key}`),
              count: key === status ? reports.data?.count : undefined,
            }))}
            active={status}
            onChange={(key) => {
              setStatus(key);
              setPage(1);
            }}
          />
          <div className="admin-toolbar__right">
            <Select
              allowClear
              value={targetType}
              placeholder={t('reports.allTypes')}
              style={{ width: 170 }}
              onChange={(v) => {
                setTargetType(v);
                setPage(1);
              }}
              options={TARGET_TYPES.map((v) => ({ value: v, label: t(`enums.targetType.${v}`) }))}
            />
            <Select
              allowClear
              value={reason}
              placeholder={t('reports.allReasons')}
              style={{ width: 190 }}
              onChange={(v) => {
                setReason(v);
                setPage(1);
              }}
              options={['spam', 'misleading', 'offensive', 'other'].map((v) => ({ value: v, label: t(`enums.reason.${v}`) }))}
            />
          </div>
        </div>

        <QueryErrorAlert error={reports.error} />

        <Table<AdminReport>
          rowKey="id"
          loading={reports.isFetching}
          dataSource={reports.data?.results ?? []}
          scroll={{ x: 'max-content' }}
          locale={{ emptyText: t('reports.empty') }}
          pagination={{
            current: page,
            total: reports.data?.count ?? 0,
            pageSize: PAGE_SIZE,
            onChange: setPage,
            showSizeChanger: false,
            showTotal: (n) => t('common.total', { count: n }),
          }}
          columns={[
            {
              title: t('reports.columns.target'),
              key: 'target',
              render: (_, r) => (
                <div className="z-cell-text">
                  <Space size={4} className="mb-1">
                    <Badge tone="blue">{enumLabel(t, 'enums.targetType', r.target_type)}</Badge>
                    {r.target && !r.target.exists && <Badge tone="gray">{t('reports.targetGone')}</Badge>}
                    {r.target?.status && <StatusTag value={r.target.status} />}
                  </Space>
                  <div>{r.target?.label || <span className="text-muted-foreground">—</span>}</div>
                  <Typography.Text type="secondary" copyable={{ text: r.target_id }} className="text-xs">
                    {r.target_id.slice(0, 8)}…
                  </Typography.Text>
                </div>
              ),
            },
            {
              title: t('reports.columns.reason'),
              key: 'reason',
              render: (_, r) => (
                <div className="z-cell-text">
                  <Badge tone="red">{enumLabel(t, 'enums.reason', r.reason)}</Badge>
                  {r.note && <div className="text-xs text-muted-foreground mt-1">{r.note}</div>}
                </div>
              ),
            },
            {
              title: t('reports.columns.count'),
              dataIndex: 'reports_on_target',
              render: (n: number) => <Badge tone={n > 2 ? 'red' : n > 1 ? 'orange' : 'gray'}>{n}</Badge>,
            },
            { title: t('reports.columns.reporter'), key: 'reporter', render: (_, r) => <PersonCell user={r.reporter} /> },
            { title: t('common.status'), dataIndex: 'status', render: (v: string) => <StatusTag value={v} /> },
            {
              title: t('reports.columns.reviewed'),
              key: 'reviewed',
              render: (_, r) => (r.reviewed_by ? `${r.reviewed_by.name} · ${formatDateTime(r.reviewed_at)}` : '—'),
            },
            { title: t('common.createdAt'), dataIndex: 'created_at', render: formatDateTime },
            {
              title: '',
              key: 'actions',
              fixed: 'right',
              render: (_, r) =>
                r.status === 'open' ? (
                  <Space>
                    <Popconfirm
                      title={t('reports.removeConfirm')}
                      description={['person', 'message'].includes(r.target_type) ? t('reports.removeNoTarget') : t('reports.removeHint')}
                      okButtonProps={{ danger: true }}
                      onConfirm={() => removeContent.mutate({ id: r.id })}
                    >
                      <Tooltip title={t('reports.removeContent')}>
                        <Button size="small" danger icon={<FiEyeOff />}>
                          {t('reports.removeContent')}
                        </Button>
                      </Tooltip>
                    </Popconfirm>
                    <Button size="small" icon={<FiCheck />} onClick={() => dismiss.mutate({ id: r.id })}>
                      {t('reports.dismiss')}
                    </Button>
                  </Space>
                ) : null,
            },
          ]}
        />
      </div>
    </div>
  );
};

export default Reports;
