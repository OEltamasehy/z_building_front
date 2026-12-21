import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Popconfirm, Modal, Form, Input, Tooltip, Alert } from 'antd';
import { FiFile, FiPlus, FiEdit2, FiTrash2, FiExternalLink } from 'react-icons/fi';
import { pagesApi, useBiField } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader } from '@/components/common/PageHeader';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { applyFormErrors } from '@/utils/formErrors';
import { formatDateTime } from '@/utils/format';
import type { ContentPage } from '@/types';
import { isLegalSlug } from '@/pages/Legal/slugs';

const FIELDS = ['slug', 'title_ar', 'title_en', 'body_ar', 'body_en'] as const;

/** Legal and help pages the app opens by slug (terms, privacy…). */
const Pages: React.FC = () => {
  const { t } = useTranslation();
  const biField = useBiField();
  const [target, setTarget] = useState<ContentPage | 'new' | null>(null);
  const pages = pagesApi.useList({ page: 1, page_size: 100 });
  const remove = pagesApi.useRemove();

  return (
    <div className="admin-page">
      <PageHeader
        icon={<FiFile />}
        title={t('pages.title')}
        subtitle={t('pages.subtitle')}
        actions={
          <Button type="primary" icon={<FiPlus />} onClick={() => setTarget('new')}>
            {t('pages.add')}
          </Button>
        }
      />
      <div className="admin-card">
        <QueryErrorAlert error={pages.error} />
        <Table<ContentPage>
          rowKey="id"
          loading={pages.isFetching}
          dataSource={pages.data?.results ?? []}
          pagination={false}
          locale={{ emptyText: t('common.empty') }}
          columns={[
            { title: t('pages.columns.slug'), dataIndex: 'slug', render: (v: string) => <code>{v}</code> },
            { title: t('pages.columns.title'), key: 'title', render: (_, p) => biField(p, 'title') },
            { title: t('pages.columns.updated'), dataIndex: 'updated_at', render: formatDateTime },
            {
              title: '',
              key: 'actions',
              render: (_, p) => (
                <Space>
                  {isLegalSlug(p.slug) && (
                    <Tooltip title={t('pages.openPublic')}>
                      <Button size="small" icon={<FiExternalLink />} href={`/${p.slug}`} target="_blank" rel="noopener noreferrer" />
                    </Tooltip>
                  )}
                  <Tooltip title={t('common.edit')}>
                    <Button size="small" icon={<FiEdit2 />} onClick={() => setTarget(p)} />
                  </Tooltip>
                  <Popconfirm title={t('pages.deleteConfirm')} okButtonProps={{ danger: true }} onConfirm={() => remove.mutate(p.id)}>
                    <Button size="small" danger icon={<FiTrash2 />} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </div>
      <PageModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
};

const PageModal: React.FC<{ target: ContentPage | 'new' | null; onClose: () => void }> = ({ target, onClose }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const isNew = target === 'new';
  const editing = target && target !== 'new' ? target : null;
  const create = pagesApi.useCreate();
  const update = pagesApi.useUpdate();

  useEffect(() => {
    if (!target) return;
    form.resetFields();
    if (editing) form.setFieldsValue(Object.fromEntries(FIELDS.map((f) => [f, editing[f]])));
  }, [target, editing, form]);

  const handleSave = async () => {
    const values = await form.validateFields();
    const payload = Object.fromEntries(FIELDS.map((f) => [f, values[f] ?? '']));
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
      title={isNew ? t('pages.add') : t('pages.editTitle', { slug: editing?.slug ?? '' })}
      open={!!target}
      onCancel={onClose}
      onOk={handleSave}
      okText={isNew ? t('common.create') : t('common.save')}
      cancelText={t('common.cancel')}
      confirmLoading={create.isPending || update.isPending}
      width={900}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" className="mt-4">
        <Form.Item
          name="slug"
          label={t('pages.columns.slug')}
          extra={t('pages.slugHint')}
          rules={[{ required: true }, { pattern: /^[a-z0-9-]+$/, message: t('pages.slugRule') }]}
        >
          <Input dir="ltr" placeholder="terms" />
        </Form.Item>
        {!isNew && <Alert type="warning" showIcon className="mb-4" title={t('pages.slugWarning')} />}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item name="title_ar" label={`${t('pages.columns.title')} (${t('form.arabic')})`} rules={[{ required: true, whitespace: true }]}>
            <Input dir="rtl" />
          </Form.Item>
          <Form.Item name="title_en" label={`${t('pages.columns.title')} (${t('form.english')})`} rules={[{ required: true, whitespace: true }]}>
            <Input dir="ltr" />
          </Form.Item>
          <Form.Item name="body_ar" label={`${t('pages.body')} (${t('form.arabic')})`} rules={[{ required: true, whitespace: true }]}>
            <Input.TextArea dir="rtl" rows={16} />
          </Form.Item>
          <Form.Item name="body_en" label={`${t('pages.body')} (${t('form.english')})`} rules={[{ required: true, whitespace: true }]}>
            <Input.TextArea dir="ltr" rows={16} />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
};

export default Pages;
