import React, { useEffect, useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { Table, Button, Input, Space, Popconfirm, Select, Modal, Form, Switch, DatePicker, Image, Tooltip } from 'antd';
import { FiCalendar, FiSearch, FiPlus, FiEdit2, FiTrash2, FiMonitor } from 'react-icons/fi';
import { eventsApi, useBiField, useRefOptions, useReference } from '@/hooks/resources';
import { toPayload } from '@/hooks/useResource';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPills } from '@/components/common/FilterPills';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { Badge, StatusTag } from '@/components/common/StatusTag';
import { BiFields, CompanySelect, ImagePicker } from '@/components/common/FormFields';
import { useDebounced } from '@/hooks/useDebounced';
import { applyFormErrors } from '@/utils/formErrors';
import { enumLabel, formatDateTime, formatNumber } from '@/utils/format';
import type { AdminEvent } from '@/types';

const PAGE_SIZE = 20;
const KINDS = ['expo', 'conference', 'workshop', 'webinar', 'site_tour'];

const Events: React.FC = () => {
  const { t } = useTranslation();
  const biField = useBiField();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [kind, setKind] = useState<string>();
  const [searchDraft, setSearchDraft] = useState('');
  const search = useDebounced(searchDraft.trim());
  const [target, setTarget] = useState<AdminEvent | 'new' | null>(null);
  const events = eventsApi.useList({ page, page_size: PAGE_SIZE, status, kind, search });
  const remove = eventsApi.useRemove();

  return (
    <div className="admin-page">
      <PageHeader
        icon={<FiCalendar />}
        title={t('events.title')}
        subtitle={t('events.subtitle')}
        actions={
          <Button type="primary" icon={<FiPlus />} onClick={() => setTarget('new')}>
            {t('events.add')}
          </Button>
        }
      />
      <div className="admin-card">
        <div className="admin-toolbar">
          <FilterPills
            options={['all', 'published', 'draft', 'cancelled'].map((key) => ({
              key,
              label: key === 'all' ? t('common.all') : t(`enums.status.${key}`),
              count: key === status ? events.data?.count : undefined,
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
              placeholder={t('events.allKinds')}
              style={{ width: 170 }}
              onChange={(v) => {
                setKind(v);
                setPage(1);
              }}
              options={KINDS.map((v) => ({ value: v, label: t(`enums.eventKind.${v}`) }))}
            />
            <Input
              allowClear
              value={searchDraft}
              placeholder={t('events.searchPlaceholder')}
              prefix={<FiSearch />}
              style={{ width: 240 }}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <QueryErrorAlert error={events.error} />

        <Table<AdminEvent>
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
            {
              title: t('events.columns.event'),
              key: 'event',
              render: (_, e) => (
                <div className="flex items-center gap-3">
                  {e.image && <Image src={e.image} width={52} height={52} className="z-thumb" preview={false} />}
                  <div className="z-cell-text">
                    <div className="font-medium">{biField(e, 'title') || '—'}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      {e.online && <FiMonitor size={11} />}
                      {e.online ? t('events.online') : biField(e, 'venue') || e.city}
                    </div>
                  </div>
                </div>
              ),
            },
            { title: t('events.columns.kind'), dataIndex: 'kind', render: (v: string) => <Badge tone="gray">{enumLabel(t, 'enums.eventKind', v)}</Badge> },
            { title: t('events.columns.starts'), dataIndex: 'starts_at', render: formatDateTime },
            { title: t('events.columns.ends'), dataIndex: 'ends_at', render: formatDateTime },
            { title: t('events.columns.attendees'), dataIndex: 'attendees_count', render: formatNumber },
            { title: t('common.status'), dataIndex: 'status', render: (v: string) => <StatusTag value={v} /> },
            {
              title: '',
              key: 'actions',
              fixed: 'right',
              render: (_, e) => (
                <Space>
                  <Tooltip title={t('common.edit')}>
                    <Button size="small" icon={<FiEdit2 />} onClick={() => setTarget(e)} />
                  </Tooltip>
                  <Popconfirm title={t('common.deleteConfirm')} okButtonProps={{ danger: true }} onConfirm={() => remove.mutate(e.id)}>
                    <Button size="small" danger icon={<FiTrash2 />} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </div>

      <EventModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
};

const TEXT = ['title_ar', 'title_en', 'description_ar', 'description_en', 'venue_ar', 'venue_en', 'organizer_ar', 'organizer_en', 'kind', 'status', 'city', 'url', 'online'] as const;

const EventModal: React.FC<{ target: AdminEvent | 'new' | null; onClose: () => void }> = ({ target, onClose }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { data: ref } = useReference();
  const cityOptions = useRefOptions(ref?.cities);
  const isNew = target === 'new';
  const editing = target && target !== 'new' ? target : null;
  const create = eventsApi.useCreate();
  const update = eventsApi.useUpdate();
  const [image, setImage] = useState<File>();

  useEffect(() => {
    if (!target) return;
    form.resetFields();
    setImage(undefined);
    if (isNew) form.setFieldsValue({ kind: 'expo', status: 'published', online: false, tags: [] });
    else if (editing)
      form.setFieldsValue({
        ...Object.fromEntries(TEXT.map((f) => [f, editing[f]])),
        when: [dayjs(editing.starts_at), dayjs(editing.ends_at)],
        tags: editing.tags,
        organizer_company_id: editing.organizer_company?.id ?? null,
      });
  }, [target, isNew, editing, form]);

  const handleSave = async () => {
    const values = await form.validateFields();
    const [start, end] = values.when as [Dayjs, Dayjs];
    const payload: Record<string, unknown> = {
      ...Object.fromEntries(TEXT.map((f) => [f, values[f] ?? (f === 'online' ? false : '')])),
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
      tags: values.tags ?? [],
      organizer_company_id: values.organizer_company_id ?? null,
    };
    try {
      const body = toPayload(payload, { image });
      if (isNew) await create.mutateAsync(body);
      else if (editing) await update.mutateAsync({ id: editing.id, payload: body });
      onClose();
    } catch (error) {
      applyFormErrors(form, error);
    }
  };

  return (
    <Modal
      title={isNew ? t('events.add') : t('events.editTitle')}
      open={!!target}
      onCancel={onClose}
      onOk={handleSave}
      okText={isNew ? t('common.create') : t('common.save')}
      cancelText={t('common.cancel')}
      confirmLoading={create.isPending || update.isPending}
      width={780}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" className="mt-4">
        <BiFields name="title" label={t('events.fields.title')} required />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <Form.Item name="kind" label={t('events.columns.kind')}>
            <Select options={KINDS.map((v) => ({ value: v, label: t(`enums.eventKind.${v}`) }))} />
          </Form.Item>
          <Form.Item name="status" label={t('common.status')}>
            <Select options={['published', 'draft', 'cancelled'].map((v) => ({ value: v, label: t(`enums.status.${v}`) }))} />
          </Form.Item>
          <Form.Item name="online" label={t('events.online')} valuePropName="checked">
            <Switch />
          </Form.Item>
        </div>
        <Form.Item name="when" label={t('events.fields.when')} rules={[{ required: true }]}>
          <DatePicker.RangePicker showTime={{ format: 'HH:mm' }} format="YYYY-MM-DD HH:mm" className="w-full" />
        </Form.Item>
        <BiFields name="venue" label={t('events.fields.venue')} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item name="city" label={t('common.city')}>
            <Select showSearch allowClear optionFilterProp="label" options={cityOptions} />
          </Form.Item>
          <Form.Item name="url" label={t('events.fields.url')} rules={[{ type: 'url' }]}>
            <Input dir="ltr" placeholder="https://" />
          </Form.Item>
        </div>
        <BiFields name="organizer" label={t('events.fields.organizer')} />
        <Form.Item name="organizer_company_id" label={t('events.fields.organizerCompany')} extra={t('events.organizerCompanyHint')}>
          <CompanySelect current={editing?.organizer_company} />
        </Form.Item>
        <BiFields name="description" label={t('events.fields.description')} textarea rows={4} />
        <Form.Item name="tags" label={t('events.fields.tags')}>
          <Select mode="tags" tokenSeparators={[',', '،']} />
        </Form.Item>
        <Form.Item label={t('events.fields.image')}>
          <ImagePicker current={editing?.image} file={image} onChange={setImage} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default Events;
