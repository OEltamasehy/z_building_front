import React, { useEffect, useState } from 'react';
import { Table, Button, Input, Space, Popconfirm, Modal, Form, Switch, InputNumber, Tooltip } from 'antd';
import { FiHelpCircle, FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { faqApi, useBiField } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader } from '@/components/common/PageHeader';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { BiFields } from '@/components/common/FormFields';
import { useDebounced } from '@/hooks/useDebounced';
import { applyFormErrors } from '@/utils/formErrors';
import type { FaqItem } from '@/types';

const FIELDS = ['category_ar', 'category_en', 'question_ar', 'question_en', 'answer_ar', 'answer_en', 'position', 'active'] as const;

const Faq: React.FC = () => {
  const { t } = useTranslation();
  const biField = useBiField();
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState('');
  const search = useDebounced(searchDraft.trim());
  const [target, setTarget] = useState<FaqItem | 'new' | null>(null);
  const items = faqApi.useList({ page, page_size: 50, search });
  const update = faqApi.useUpdate();
  const remove = faqApi.useRemove();

  return (
    <div className="admin-page">
      <PageHeader
        icon={<FiHelpCircle />}
        title={t('faq.title')}
        subtitle={t('faq.subtitle')}
        actions={
          <Button type="primary" icon={<FiPlus />} onClick={() => setTarget('new')}>
            {t('faq.add')}
          </Button>
        }
      />
      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-toolbar__left" />
          <div className="admin-toolbar__right">
            <Input
              allowClear
              value={searchDraft}
              placeholder={t('common.searchPlaceholder')}
              prefix={<FiSearch />}
              style={{ width: 240 }}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
        <QueryErrorAlert error={items.error} />
        <Table<FaqItem>
          rowKey="id"
          loading={items.isFetching}
          dataSource={items.data?.results ?? []}
          locale={{ emptyText: t('common.empty') }}
          pagination={{ current: page, total: items.data?.count ?? 0, pageSize: 50, onChange: setPage, showSizeChanger: false }}
          columns={[
            { title: '#', dataIndex: 'position', width: 60 },
            {
              title: t('faq.columns.question'),
              key: 'question',
              render: (_, f) => (
                <div className="z-cell-text">
                  <div className="font-medium">{biField(f, 'question')}</div>
                  <div className="text-xs text-muted-foreground">{biField(f, 'answer').slice(0, 160)}</div>
                </div>
              ),
            },
            { title: t('faq.columns.category'), key: 'category', render: (_, f) => biField(f, 'category') || '—' },
            {
              title: t('faq.columns.shown'),
              dataIndex: 'active',
              render: (v: boolean, f) => <Switch size="small" checked={v} onChange={(active) => update.mutate({ id: f.id, payload: { active } })} />,
            },
            {
              title: '',
              key: 'actions',
              render: (_, f) => (
                <Space>
                  <Tooltip title={t('common.edit')}>
                    <Button size="small" icon={<FiEdit2 />} onClick={() => setTarget(f)} />
                  </Tooltip>
                  <Popconfirm title={t('common.deleteConfirm')} okButtonProps={{ danger: true }} onConfirm={() => remove.mutate(f.id)}>
                    <Button size="small" danger icon={<FiTrash2 />} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </div>
      <FaqModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
};

const FaqModal: React.FC<{ target: FaqItem | 'new' | null; onClose: () => void }> = ({ target, onClose }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const isNew = target === 'new';
  const editing = target && target !== 'new' ? target : null;
  const create = faqApi.useCreate();
  const update = faqApi.useUpdate();

  useEffect(() => {
    if (!target) return;
    form.resetFields();
    form.setFieldsValue(editing ? Object.fromEntries(FIELDS.map((f) => [f, editing[f]])) : { position: 0, active: true });
  }, [target, editing, form]);

  const handleSave = async () => {
    const values = await form.validateFields();
    const payload = Object.fromEntries(FIELDS.map((f) => [f, values[f] ?? (f === 'position' ? 0 : f === 'active' ? false : '')]));
    try {
      if (isNew) await create.mutateAsync(payload);
      else if (editing) await update.mutateAsync({ id: editing.id, payload });
      onClose();
    } catch (error) {
      applyFormErrors(form, error);
    }
  };

  return (
    <Modal
      title={isNew ? t('faq.add') : t('faq.editTitle')}
      open={!!target}
      onCancel={onClose}
      onOk={handleSave}
      okText={isNew ? t('common.create') : t('common.save')}
      cancelText={t('common.cancel')}
      confirmLoading={create.isPending || update.isPending}
      width={760}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" className="mt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item name="question_ar" label={`${t('faq.columns.question')} (${t('form.arabic')})`} rules={[{ required: true, whitespace: true }]}>
            <Input dir="rtl" />
          </Form.Item>
          <Form.Item name="question_en" label={`${t('faq.columns.question')} (${t('form.english')})`} rules={[{ required: true, whitespace: true }]}>
            <Input dir="ltr" />
          </Form.Item>
          <Form.Item name="answer_ar" label={`${t('faq.answer')} (${t('form.arabic')})`} rules={[{ required: true, whitespace: true }]}>
            <Input.TextArea dir="rtl" rows={5} />
          </Form.Item>
          <Form.Item name="answer_en" label={`${t('faq.answer')} (${t('form.english')})`} rules={[{ required: true, whitespace: true }]}>
            <Input.TextArea dir="ltr" rows={5} />
          </Form.Item>
        </div>
        <BiFields name="category" label={t('faq.columns.category')} />
        <div className="grid grid-cols-2 gap-x-4">
          <Form.Item name="position" label={t('faq.position')}>
            <InputNumber min={0} className="w-full" />
          </Form.Item>
          <Form.Item name="active" label={t('faq.columns.shown')} valuePropName="checked">
            <Switch />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
};

export default Faq;
