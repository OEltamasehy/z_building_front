import React, { useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { Table, Input, Select, DatePicker, Drawer, Descriptions, Button, Typography } from 'antd';
import { FiShield, FiSearch, FiEye } from 'react-icons/fi';
import { useSearchParams } from 'react-router-dom';
import { auditApi } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { Badge } from '@/components/common/StatusTag';
import { PageHeader } from '@/components/common/PageHeader';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { PersonCell } from '@/components/common/EntityCells';
import { useDebounced } from '@/hooks/useDebounced';
import { formatDateTime } from '@/utils/format';
import type { AuditEvent } from '@/types';

const PAGE_SIZE = 30;
const ACTIONS = [
  'admin_sign_in', 'admin_action', 'sign_in', 'sign_in_failed', 'account_created', 'signed_out_everywhere', 'password_changed',
  'password_change_failed', 'password_reset', 'phone_changed', 'account_deleted', 'company_created', 'company_updated',
  'member_added', 'member_role', 'member_removed', 'offer_accepted', 'offer_declined', 'request_closed', 'tender_closed',
  'report_filed', 'blocked',
];
const DANGER = new Set(['sign_in_failed', 'password_change_failed', 'account_deleted', 'blocked']);

/** The security trail, read-only: who did what, when, from where (IPs are cleared after 180 days). */
const AuditLog: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [action, setAction] = useState<string>();
  const [range, setRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [searchDraft, setSearchDraft] = useState(searchParams.get('target_id') ?? '');
  const search = useDebounced(searchDraft.trim());
  const [detail, setDetail] = useState<AuditEvent | null>(null);
  const events = auditApi.useList({
    page,
    page_size: PAGE_SIZE,
    action,
    search,
    created_after: range?.[0]?.format('YYYY-MM-DD'),
    created_before: range?.[1]?.format('YYYY-MM-DD'),
  });

  const actionLabel = (e: AuditEvent) => {
    const op = typeof e.meta.op === 'string' ? e.meta.op : '';
    return (
      <span>
        <Badge tone={DANGER.has(e.action) ? 'red' : e.action.startsWith('admin') ? 'purple' : 'gray'}>{t(`audit.actions.${e.action}`) || e.action_label}</Badge>
        {op && <code className="text-xs">{op}</code>}
      </span>
    );
  };

  return (
    <div className="admin-page">
      <PageHeader icon={<FiShield />} title={t('audit.title')} subtitle={t('audit.subtitle')} />
      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-toolbar__left">
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              value={action}
              placeholder={t('audit.allActions')}
              style={{ width: 240 }}
              onChange={(v) => {
                setAction(v);
                setPage(1);
              }}
              options={ACTIONS.map((a) => ({ value: a, label: t(`audit.actions.${a}`) }))}
            />
            <DatePicker.RangePicker
              value={range}
              onChange={(v) => {
                setRange(v);
                setPage(1);
              }}
              disabledDate={(d) => d.isAfter(dayjs(), 'day')}
            />
          </div>
          <div className="admin-toolbar__right">
            <Input
              allowClear
              value={searchDraft}
              placeholder={t('audit.searchPlaceholder')}
              prefix={<FiSearch />}
              style={{ width: 280 }}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <QueryErrorAlert error={events.error} />

        <Table<AuditEvent>
          rowKey="id"
          loading={events.isFetching}
          dataSource={events.data?.results ?? []}
          scroll={{ x: 'max-content' }}
          locale={{ emptyText: t('common.empty') }}
          pagination={{
            current: page,
            total: events.data?.count ?? 0,
            pageSize: PAGE_SIZE,
            onChange: setPage,
            showSizeChanger: false,
            showTotal: (n) => t('common.total', { count: n }),
          }}
          columns={[
            { title: t('audit.columns.when'), dataIndex: 'created_at', render: formatDateTime },
            { title: t('audit.columns.action'), key: 'action', render: (_, e) => actionLabel(e) },
            { title: t('audit.columns.actor'), key: 'actor', render: (_, e) => (e.actor ? <PersonCell user={e.actor} /> : <span className="text-muted-foreground">{e.actor_label || '—'}</span>) },
            {
              title: t('audit.columns.target'),
              key: 'target',
              render: (_, e) =>
                e.target_type ? (
                  <span>
                    {t(`enums.targetType.${e.target_type}`) === `enums.targetType.${e.target_type}` ? e.target_type : t(`enums.targetType.${e.target_type}`)}{' '}
                    <Typography.Text type="secondary" copyable={{ text: e.target_id }} className="text-xs">
                      {e.target_id.slice(0, 8)}
                    </Typography.Text>
                  </span>
                ) : (
                  '—'
                ),
            },
            { title: t('audit.columns.ip'), dataIndex: 'ip', render: (v: string | null) => <span dir="ltr">{v || '—'}</span> },
            {
              title: '',
              key: 'actions',
              render: (_, e) => <Button size="small" icon={<FiEye />} onClick={() => setDetail(e)} />,
            },
          ]}
        />
      </div>

      <Drawer open={!!detail} onClose={() => setDetail(null)} width={560} title={t('audit.details')} destroyOnHidden>
        {detail && (
          <Descriptions column={1} size="small" bordered>
            <Descriptions.Item label={t('audit.columns.when')}>{formatDateTime(detail.created_at)}</Descriptions.Item>
            <Descriptions.Item label={t('audit.columns.action')}>{actionLabel(detail)}</Descriptions.Item>
            <Descriptions.Item label={t('audit.columns.actor')}>{detail.actor ? <PersonCell user={detail.actor} /> : detail.actor_label || '—'}</Descriptions.Item>
            <Descriptions.Item label={t('audit.columns.target')}>
              {detail.target_type || '—'} <code className="text-xs">{detail.target_id}</code>
            </Descriptions.Item>
            <Descriptions.Item label={t('audit.columns.ip')}>
              <span dir="ltr">{detail.ip || '—'}</span>
            </Descriptions.Item>
            <Descriptions.Item label={t('audit.userAgent')}>
              <span className="text-xs" dir="ltr">{detail.user_agent || '—'}</span>
            </Descriptions.Item>
            <Descriptions.Item label={t('audit.requestId')}>
              <code className="text-xs">{detail.request_id || '—'}</code>
            </Descriptions.Item>
            <Descriptions.Item label={t('audit.meta')}>
              <pre className="z-json z-muted-box">{JSON.stringify(detail.meta, null, 2)}</pre>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default AuditLog;
