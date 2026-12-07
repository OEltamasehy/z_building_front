import React from 'react';
import { Button, Form, Input, Select, Table, Alert, Modal } from 'antd';
import { FiBell, FiSend } from 'react-icons/fi';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/config/api';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader } from '@/components/common/PageHeader';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { PersonCell } from '@/components/common/EntityCells';
import { enumLabel, formatDateTime, formatNumber } from '@/utils/format';
import type { AuditEvent } from '@/types';

const URL = '/api/v1/admin/broadcasts/';

interface BroadcastForm {
  text_ar?: string;
  text_en?: string;
  audience: 'all' | 'individuals' | 'companies';
  target?: string;
}

/** In-app announcements to every active account (or one audience); history comes from the audit trail. */
const Broadcasts: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm<BroadcastForm>();
  const queryClient = useQueryClient();
  const history = useQuery({
    queryKey: ['broadcasts'],
    queryFn: async () => (await api.get<AuditEvent[]>(URL)).data,
  });
  const send = useApiMutation<BroadcastForm, { recipients: number }>(async (body) => (await api.post(URL, body)).data, {
    invalidate: ['broadcasts', 'admin-audit'],
    success: (r) => t('broadcasts.sent', { count: r.recipients }),
    failure: t('toast.actionFailed'),
  });

  const submit = async () => {
    const values = await form.validateFields();
    Modal.confirm({
      title: t('broadcasts.confirmTitle'),
      content: t('broadcasts.confirmBody', { audience: t(`enums.audience.${values.audience}`) }),
      okText: t('broadcasts.send'),
      cancelText: t('common.cancel'),
      onOk: async () => {
        await send.mutateAsync({ ...values, target: values.target || '' });
        form.resetFields();
        queryClient.invalidateQueries({ queryKey: ['broadcasts'] });
      },
    });
  };

  return (
    <div className="admin-page">
      <PageHeader icon={<FiBell />} title={t('broadcasts.title')} subtitle={t('broadcasts.subtitle')} />

      <div className="admin-section-card">
        <div className="admin-section-header">
          <h3>
            <FiSend size={14} />
            {t('broadcasts.new')}
          </h3>
        </div>
        <div style={{ padding: 20 }}>
          <Alert type="info" showIcon className="mb-4" title={t('broadcasts.note')} />
          <Form form={form} layout="vertical" initialValues={{ audience: 'all' }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
              <Form.Item
                name="text_ar"
                label={`${t('broadcasts.text')} (${t('form.arabic')})`}
                dependencies={['text_en']}
                rules={[
                  ({ getFieldValue }) => ({
                    validator: (_, v) => (v || getFieldValue('text_en') ? Promise.resolve() : Promise.reject(new Error(t('form.oneLanguageRequired')))),
                  }),
                ]}
              >
                <Input.TextArea dir="rtl" rows={3} maxLength={300} showCount />
              </Form.Item>
              <Form.Item name="text_en" label={`${t('broadcasts.text')} (${t('form.english')})`}>
                <Input.TextArea dir="ltr" rows={3} maxLength={300} showCount />
              </Form.Item>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
              <Form.Item name="audience" label={t('broadcasts.audience')}>
                <Select options={['all', 'individuals', 'companies'].map((v) => ({ value: v, label: t(`enums.audience.${v}`) }))} />
              </Form.Item>
              <Form.Item
                name="target"
                label={t('broadcasts.target')}
                extra={t('broadcasts.targetHint')}
                rules={[{ pattern: /^\/[A-Za-z0-9/_\-?=&.%]*$/, message: t('broadcasts.targetRule') }]}
              >
                <Input dir="ltr" placeholder="/events" />
              </Form.Item>
            </div>
            <Button type="primary" icon={<FiSend />} loading={send.isPending} onClick={submit}>
              {t('broadcasts.send')}
            </Button>
          </Form>
        </div>
      </div>

      <div className="admin-section-card admin-card">
        <div className="admin-section-header">
          <h3>
            <FiBell size={14} />
            {t('broadcasts.history')}
          </h3>
        </div>
        <QueryErrorAlert error={history.error} />
        <Table<AuditEvent>
          rowKey="id"
          loading={history.isFetching}
          dataSource={history.data ?? []}
          pagination={false}
          locale={{ emptyText: t('broadcasts.none') }}
          columns={[
            { title: t('broadcasts.text'), key: 'text', render: (_, e) => <div className="z-cell-text">{String(e.meta.text ?? '')}</div> },
            { title: t('broadcasts.audience'), key: 'audience', render: (_, e) => enumLabel(t, 'enums.audience', String(e.meta.audience ?? '')) },
            { title: t('broadcasts.recipients'), key: 'recipients', render: (_, e) => formatNumber(Number(e.meta.recipients ?? 0)) },
            { title: t('broadcasts.sentBy'), key: 'actor', render: (_, e) => (e.actor ? <PersonCell user={e.actor} /> : e.actor_label) },
            { title: t('broadcasts.sentAt'), dataIndex: 'created_at', render: formatDateTime },
          ]}
        />
      </div>
    </div>
  );
};

export default Broadcasts;
