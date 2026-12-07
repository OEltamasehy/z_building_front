import React, { useEffect, useState } from 'react';
import { Table, Button, Input, Space, Drawer, Descriptions, Select, Form } from 'antd';
import { FiLifeBuoy, FiSearch, FiEye, FiSend, FiPaperclip } from 'react-icons/fi';
import { ticketsApi } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPills } from '@/components/common/FilterPills';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { Badge, StatusTag } from '@/components/common/StatusTag';
import { PersonCell } from '@/components/common/EntityCells';
import { useDebounced } from '@/hooks/useDebounced';
import { enumLabel, formatDateTime } from '@/utils/format';
import type { SupportTicket } from '@/types';

const PAGE_SIZE = 20;

const Tickets: React.FC = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('open');
  const [kind, setKind] = useState<string>();
  const [searchDraft, setSearchDraft] = useState('');
  const search = useDebounced(searchDraft.trim());
  const [openId, setOpenId] = useState<string | null>(null);
  const tickets = ticketsApi.useList({ page, page_size: PAGE_SIZE, status, kind, search });

  return (
    <div className="admin-page">
      <PageHeader icon={<FiLifeBuoy />} title={t('tickets.title')} subtitle={t('tickets.subtitle')} />
      <div className="admin-card">
        <div className="admin-toolbar">
          <FilterPills
            options={['open', 'answered', 'closed', 'all'].map((key) => ({
              key,
              label: key === 'all' ? t('common.all') : t(`enums.status.${key}`),
              count: key === status ? tickets.data?.count : undefined,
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
              value={kind}
              placeholder={t('tickets.allKinds')}
              style={{ width: 180 }}
              onChange={(v) => {
                setKind(v);
                setPage(1);
              }}
              options={['contact', 'problem', 'feedback', 'account'].map((v) => ({ value: v, label: t(`enums.ticketKind.${v}`) }))}
            />
            <Input
              allowClear
              value={searchDraft}
              placeholder={t('tickets.searchPlaceholder')}
              prefix={<FiSearch />}
              style={{ width: 260 }}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <QueryErrorAlert error={tickets.error} />

        <Table<SupportTicket>
          rowKey="id"
          loading={tickets.isFetching}
          dataSource={tickets.data?.results ?? []}
          scroll={{ x: 'max-content' }}
          locale={{ emptyText: t('common.empty') }}
          onRow={(row) => ({ onDoubleClick: () => setOpenId(row.id) })}
          pagination={{
            current: page,
            total: tickets.data?.count ?? 0,
            pageSize: PAGE_SIZE,
            onChange: setPage,
            showSizeChanger: false,
            showTotal: (n) => t('common.total', { count: n }),
          }}
          columns={[
            {
              title: t('tickets.columns.subject'),
              key: 'subject',
              render: (_, x) => (
                <div className="z-cell-text">
                  <div className="font-medium flex items-center gap-1">
                    {x.attachment && <FiPaperclip size={12} />}
                    {x.subject}
                  </div>
                  <div className="text-xs text-muted-foreground">{x.message.slice(0, 120)}</div>
                </div>
              ),
            },
            { title: t('tickets.columns.kind'), dataIndex: 'kind', render: (v: string) => <Badge tone="gray">{enumLabel(t, 'enums.ticketKind', v)}</Badge> },
            { title: t('tickets.columns.user'), key: 'user', render: (_, x) => <PersonCell user={x.user} /> },
            { title: t('common.status'), dataIndex: 'status', render: (v: string) => <StatusTag value={v} /> },
            { title: t('common.createdAt'), dataIndex: 'created_at', render: formatDateTime },
            {
              title: '',
              key: 'actions',
              fixed: 'right',
              render: (_, x) => (
                <Button size="small" type={x.status === 'open' ? 'primary' : 'default'} icon={<FiEye />} onClick={() => setOpenId(x.id)}>
                  {x.status === 'open' ? t('tickets.reply') : t('common.view')}
                </Button>
              ),
            },
          ]}
        />
      </div>

      <TicketDrawer ticketId={openId} onClose={() => setOpenId(null)} />
    </div>
  );
};

const TicketDrawer: React.FC<{ ticketId: string | null; onClose: () => void }> = ({ ticketId, onClose }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { data: ticket } = ticketsApi.useDetail(ticketId);
  const reply = ticketsApi.useAction<{ reply: string }>('reply', 'tickets.replied');
  const update = ticketsApi.useUpdate();

  useEffect(() => {
    if (ticket) form.setFieldsValue({ reply: ticket.reply || '' });
  }, [ticket, form]);

  return (
    <Drawer open={!!ticketId} onClose={onClose} width={620} title={ticket?.subject ?? t('tickets.title')} destroyOnHidden>
      {ticket && (
        <>
          <Space className="mb-4" wrap>
            <StatusTag value={ticket.status} />
            <Badge tone="gray">{enumLabel(t, 'enums.ticketKind', ticket.kind)}</Badge>
            {ticket.status !== 'closed' ? (
              <Button size="small" onClick={() => update.mutate({ id: ticket.id, payload: { status: 'closed' } })}>
                {t('tickets.close')}
              </Button>
            ) : (
              <Button size="small" onClick={() => update.mutate({ id: ticket.id, payload: { status: 'open' } })}>
                {t('tickets.reopen')}
              </Button>
            )}
          </Space>
          <Descriptions column={1} size="small" bordered className="mb-4">
            <Descriptions.Item label={t('tickets.columns.user')}>
              <PersonCell user={ticket.user} />
            </Descriptions.Item>
            <Descriptions.Item label={t('common.createdAt')}>{formatDateTime(ticket.created_at)}</Descriptions.Item>
            <Descriptions.Item label={t('tickets.device')}>
              <span dir="ltr">{[ticket.device, ticket.app_version && `v${ticket.app_version}`].filter(Boolean).join(' · ') || '—'}</span>
            </Descriptions.Item>
            {ticket.attachment && (
              <Descriptions.Item label={t('tickets.attachment')}>
                <a href={ticket.attachment} target="_blank" rel="noreferrer noopener">
                  <FiPaperclip /> {t('tickets.openAttachment')}
                </a>
              </Descriptions.Item>
            )}
          </Descriptions>
          <h4 className="font-semibold mb-2">{t('tickets.message')}</h4>
          <div className="z-muted-box mb-6">{ticket.message}</div>
          {ticket.replied_at && (
            <p className="text-xs text-muted-foreground mb-2">{t('tickets.repliedAt', { date: formatDateTime(ticket.replied_at) })}</p>
          )}
          <Form form={form} layout="vertical" onFinish={(values) => reply.mutate({ id: ticket.id, body: { reply: values.reply } })}>
            <Form.Item name="reply" label={t('tickets.yourReply')} extra={t('tickets.replyHint')} rules={[{ required: true, whitespace: true }]}>
              <Input.TextArea rows={6} />
            </Form.Item>
            <Button type="primary" htmlType="submit" icon={<FiSend />} loading={reply.isPending}>
              {ticket.reply ? t('tickets.updateReply') : t('tickets.sendReply')}
            </Button>
          </Form>
        </>
      )}
    </Drawer>
  );
};

export default Tickets;
