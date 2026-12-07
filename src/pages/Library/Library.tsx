import React, { useState } from 'react';
import { Table, Button, Input, Space, Select, Modal, Form, Upload, InputNumber, Radio, Tooltip } from 'antd';
import { FiBookOpen, FiSearch, FiCheck, FiX, FiUpload, FiExternalLink, FiPlus } from 'react-icons/fi';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import api, { getApiErrorMessage } from '@/config/api';
import { libraryApi, useBi } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPills } from '@/components/common/FilterPills';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { Badge, StatusTag } from '@/components/common/StatusTag';
import { CompanyCell, PersonCell } from '@/components/common/EntityCells';
import { useDebounced } from '@/hooks/useDebounced';
import { applyFormErrors } from '@/utils/formErrors';
import { enumLabel, formatBytes, formatDateTime, formatNumber } from '@/utils/format';
import type { AdminLibraryItem, Bi } from '@/types';

const PAGE_SIZE = 20;

/** The section's categories, as the app's library endpoint lists them (index 0 is "All"). */
function useLibraryCategories(section: string) {
  return useQuery({
    queryKey: ['library-categories', section],
    queryFn: async () =>
      (await api.get<{ categories: { id: number; name: Bi }[] }>('/api/v1/library/', { params: { section, page_size: 1 } })).data.categories,
    staleTime: 1000 * 60 * 60,
  });
}

const Library: React.FC = () => {
  const { t } = useTranslation();
  const bi = useBi();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('pending');
  const [section, setSection] = useState<string>();
  const [searchDraft, setSearchDraft] = useState('');
  const search = useDebounced(searchDraft.trim());
  const [rejecting, setRejecting] = useState<AdminLibraryItem | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const { data: libCats } = useLibraryCategories('library');
  const { data: bimCats } = useLibraryCategories('bim');
  const categoryName = (item: AdminLibraryItem) =>
    bi((item.section === 'bim' ? bimCats : libCats)?.find((c) => c.id === item.category)?.name) || String(item.category);

  const items = libraryApi.useList({ page, page_size: PAGE_SIZE, status, section, search });
  const update = libraryApi.useUpdate();
  const [rejectForm] = Form.useForm();

  return (
    <div className="admin-page">
      <PageHeader
        icon={<FiBookOpen />}
        title={t('library.title')}
        subtitle={t('library.subtitle')}
        actions={
          <Button type="primary" icon={<FiPlus />} onClick={() => setUploadOpen(true)}>
            {t('library.add')}
          </Button>
        }
      />
      <div className="admin-card">
        <div className="admin-toolbar">
          <FilterPills
            options={['pending', 'published', 'rejected', 'all'].map((key) => ({
              key,
              label: key === 'all' ? t('common.all') : t(`enums.status.${key}`),
              count: key === status ? items.data?.count : undefined,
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
              value={section}
              placeholder={t('library.allSections')}
              style={{ width: 190 }}
              onChange={(v) => {
                setSection(v);
                setPage(1);
              }}
              options={['library', 'bim'].map((v) => ({ value: v, label: t(`enums.section.${v}`) }))}
            />
            <Input
              allowClear
              value={searchDraft}
              placeholder={t('library.searchPlaceholder')}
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

        <Table<AdminLibraryItem>
          rowKey="id"
          loading={items.isFetching}
          dataSource={items.data?.results ?? []}
          scroll={{ x: 'max-content' }}
          locale={{ emptyText: t('common.empty') }}
          pagination={{
            current: page,
            total: items.data?.count ?? 0,
            pageSize: PAGE_SIZE,
            onChange: setPage,
            showSizeChanger: false,
            showTotal: (n) => t('common.total', { count: n }),
          }}
          columns={[
            {
              title: t('library.columns.item'),
              key: 'item',
              render: (_, x) => (
                <div className="z-cell-text">
                  <div className="font-medium">{x.title || '—'}</div>
                  <div className="text-xs text-muted-foreground">
                    {enumLabel(t, 'enums.section', x.section)} · {categoryName(x)}
                  </div>
                  {x.review_note && <div className="text-xs text-destructive mt-1">{x.review_note}</div>}
                </div>
              ),
            },
            {
              title: t('library.columns.file'),
              key: 'file',
              render: (_, x) => (
                <Space size={4}>
                  <Badge tone="gray">{x.file_type}</Badge>
                  {x.file ? (
                    <a href={x.file} target="_blank" rel="noreferrer noopener">
                      {formatBytes(x.size_bytes)} <FiExternalLink size={11} />
                    </a>
                  ) : x.url ? (
                    <a href={x.url} target="_blank" rel="noreferrer noopener">
                      {t('library.link')} <FiExternalLink size={11} />
                    </a>
                  ) : null}
                </Space>
              ),
            },
            {
              title: t('library.columns.source'),
              key: 'source',
              render: (_, x) => (x.source_company ? <CompanyCell company={x.source_company} /> : <PersonCell user={x.uploaded_by} />),
            },
            { title: t('library.columns.downloads'), dataIndex: 'downloads_count', render: formatNumber },
            { title: t('common.status'), dataIndex: 'status', render: (v: string) => <StatusTag value={v} /> },
            { title: t('common.createdAt'), dataIndex: 'created_at', render: formatDateTime },
            {
              title: '',
              key: 'actions',
              fixed: 'right',
              render: (_, x) => (
                <Space>
                  {x.status !== 'published' && (
                    <Button size="small" type="primary" icon={<FiCheck />} onClick={() => update.mutate({ id: x.id, payload: { status: 'published', review_note: '' } })}>
                      {t('library.publish')}
                    </Button>
                  )}
                  {x.status !== 'rejected' && (
                    <Tooltip title={t('library.reject')}>
                      <Button
                        size="small"
                        danger
                        icon={<FiX />}
                        onClick={() => {
                          rejectForm.resetFields();
                          setRejecting(x);
                        }}
                      />
                    </Tooltip>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </div>

      <Modal
        open={!!rejecting}
        title={t('library.rejectTitle', { title: rejecting?.title ?? '' })}
        onCancel={() => setRejecting(null)}
        okText={t('library.reject')}
        okButtonProps={{ danger: true }}
        confirmLoading={update.isPending}
        destroyOnHidden
        onOk={async () => {
          const values = await rejectForm.validateFields();
          await update.mutateAsync({ id: rejecting!.id, payload: { status: 'rejected', review_note: values.review_note || '' } });
          setRejecting(null);
        }}
      >
        <Form form={rejectForm} layout="vertical" className="mt-4">
          <Form.Item name="review_note" label={t('library.reviewNote')} extra={t('library.reviewNoteHint')}>
            <Input.TextArea rows={3} maxLength={255} showCount />
          </Form.Item>
        </Form>
      </Modal>

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} categories={{ library: libCats ?? [], bim: bimCats ?? [] }} />
    </div>
  );
};

/** New item through the app's own upload endpoint: a super admin's upload is published at once. */
const UploadModal: React.FC<{ open: boolean; onClose: () => void; categories: Record<string, { id: number; name: Bi }[]> }> = ({
  open,
  onClose,
  categories,
}) => {
  const { t } = useTranslation();
  const bi = useBi();
  const queryClient = useQueryClient();
  const [form] = Form.useForm();
  const [file, setFile] = useState<File>();
  const section: string = Form.useWatch('section', form) ?? 'library';
  const kind: string = Form.useWatch('kind', form) ?? 'file';

  const upload = useMutation({
    mutationFn: async (body: FormData) => (await api.post('/api/v1/library/', body)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [libraryApi.key] });
      toast.success(t('library.uploaded'));
    },
    onError: (error) => toast.error(getApiErrorMessage(error, t('toast.createFailed'))),
  });

  const submit = async () => {
    const values = await form.validateFields();
    if (values.kind === 'file' && !file) {
      form.setFields([{ name: 'kind', errors: [t('library.fileRequired')] }]);
      return;
    }
    const body = new FormData();
    body.append('section', values.section);
    body.append('category', String(values.category));
    body.append('title', values.title);
    body.append('description', values.description || '');
    if (values.kind === 'file' && file) body.append('file', file);
    else {
      body.append('url', values.url);
      if (values.read_minutes) body.append('read_minutes', String(values.read_minutes));
    }
    try {
      await upload.mutateAsync(body);
      onClose();
    } catch (error) {
      applyFormErrors(form, error);
    }
  };

  return (
    <Modal
      open={open}
      title={t('library.add')}
      onCancel={onClose}
      onOk={submit}
      okText={t('library.upload')}
      confirmLoading={upload.isPending}
      width={620}
      destroyOnHidden
      afterOpenChange={(visible) => {
        if (visible) {
          form.setFieldsValue({ section: 'library', category: 1, kind: 'file' });
          setFile(undefined);
        }
      }}
    >
      <Form form={form} layout="vertical" className="mt-4" preserve={false}>
        <div className="grid grid-cols-2 gap-x-4">
          <Form.Item name="section" label={t('library.section')}>
            <Select options={['library', 'bim'].map((v) => ({ value: v, label: t(`enums.section.${v}`) }))} onChange={() => form.setFieldValue('category', 1)} />
          </Form.Item>
          <Form.Item name="category" label={t('library.category')}>
            <Select options={(categories[section] ?? []).filter((c) => c.id > 0).map((c) => ({ value: c.id, label: bi(c.name) }))} />
          </Form.Item>
        </div>
        <Form.Item name="title" label={t('library.itemTitle')} extra={t('library.titleHint')} rules={[{ required: true, whitespace: true }]}>
          <Input maxLength={250} />
        </Form.Item>
        <Form.Item name="description" label={t('library.description')}>
          <Input.TextArea rows={3} maxLength={3000} />
        </Form.Item>
        <Form.Item name="kind" label={t('library.contentType')}>
          <Radio.Group
            options={[
              { value: 'file', label: t('library.uploadFile') },
              { value: 'url', label: t('library.webArticle') },
            ]}
          />
        </Form.Item>
        {kind === 'file' ? (
          <Form.Item extra={t('library.fileHint')}>
            <Upload
              maxCount={1}
              accept=".pdf,.xlsx,.docx,.pptx,.csv,.txt,.dwg,.ifc,.zip,.rvt"
              beforeUpload={(f) => {
                setFile(f);
                return false;
              }}
              onRemove={() => setFile(undefined)}
            >
              <Button icon={<FiUpload />}>{t('library.chooseFile')}</Button>
            </Upload>
          </Form.Item>
        ) : (
          <div className="grid grid-cols-3 gap-x-4">
            <Form.Item name="url" label={t('library.url')} className="col-span-2" rules={[{ required: true }, { type: 'url' }]}>
              <Input dir="ltr" placeholder="https://" />
            </Form.Item>
            <Form.Item name="read_minutes" label={t('library.readMinutes')}>
              <InputNumber min={1} max={120} className="w-full" />
            </Form.Item>
          </div>
        )}
      </Form>
    </Modal>
  );
};

export default Library;
