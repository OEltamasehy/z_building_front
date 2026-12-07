import React, { useEffect, useState } from 'react';
import { Table, Button, Input, Space, Popconfirm, Select, Modal, Form, Switch, InputNumber, Tooltip, Alert } from 'antd';
import { FiTrendingUp, FiSearch, FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { pricesApi, useBi, useBiField, useRefOptions, useReference } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { Badge } from '@/components/common/StatusTag';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPills } from '@/components/common/FilterPills';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { BiFields, CompanySelect } from '@/components/common/FormFields';
import { useDebounced } from '@/hooks/useDebounced';
import { applyFormErrors } from '@/utils/formErrors';
import { enumLabel, formatDateTime, formatMoney } from '@/utils/format';
import type { PriceIndex } from '@/types';

const PAGE_SIZE = 25;
const SOURCES = ['official', 'distributor', 'market'];

const Prices: React.FC = () => {
  const { t } = useTranslation();
  const bi = useBi();
  const biField = useBiField();
  const { data: ref } = useReference();
  const groupOptions = useRefOptions(ref?.price_groups);
  const groupName = (id: number) => bi(ref?.price_groups.find((g) => g.id === id)?.name) || String(id);
  const [page, setPage] = useState(1);
  const [active, setActive] = useState('all');
  const [group, setGroup] = useState<number>();
  const [source, setSource] = useState<string>();
  const [searchDraft, setSearchDraft] = useState('');
  const search = useDebounced(searchDraft.trim());
  const [target, setTarget] = useState<PriceIndex | 'new' | null>(null);
  const prices = pricesApi.useList({
    page,
    page_size: PAGE_SIZE,
    group,
    source,
    search,
    active: active === 'all' ? undefined : active === 'active',
  });
  const update = pricesApi.useUpdate();
  const remove = pricesApi.useRemove();

  return (
    <div className="admin-page">
      <PageHeader
        icon={<FiTrendingUp />}
        title={t('prices.title')}
        subtitle={t('prices.subtitle')}
        actions={
          <Button type="primary" icon={<FiPlus />} onClick={() => setTarget('new')}>
            {t('prices.add')}
          </Button>
        }
      />
      <div className="admin-card">
        <div className="admin-toolbar">
          <FilterPills
            options={[
              { key: 'all', label: t('common.all'), count: active === 'all' ? prices.data?.count : undefined },
              { key: 'active', label: t('prices.shown') },
              { key: 'hidden', label: t('prices.hidden') },
            ]}
            active={active}
            onChange={(key) => {
              setActive(key);
              setPage(1);
            }}
          />
          <div className="admin-toolbar__right">
            <Select
              allowClear
              value={group}
              placeholder={t('prices.allGroups')}
              style={{ width: 160 }}
              onChange={(v) => {
                setGroup(v);
                setPage(1);
              }}
              options={groupOptions}
            />
            <Select
              allowClear
              value={source}
              placeholder={t('prices.allSources')}
              style={{ width: 170 }}
              onChange={(v) => {
                setSource(v);
                setPage(1);
              }}
              options={SOURCES.map((v) => ({ value: v, label: t(`enums.priceSource.${v}`) }))}
            />
            <Input
              allowClear
              value={searchDraft}
              placeholder={t('prices.searchPlaceholder')}
              prefix={<FiSearch />}
              style={{ width: 220 }}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <QueryErrorAlert error={prices.error} />

        <Table<PriceIndex>
          rowKey="id"
          loading={prices.isFetching}
          dataSource={prices.data?.results ?? []}
          scroll={{ x: 'max-content' }}
          locale={{ emptyText: t('common.empty') }}
          pagination={{
            current: page,
            total: prices.data?.count ?? 0,
            pageSize: PAGE_SIZE,
            onChange: setPage,
            showSizeChanger: false,
            showTotal: (n) => t('common.total', { count: n }),
          }}
          columns={[
            {
              title: t('prices.columns.product'),
              key: 'product',
              render: (_, p) => (
                <div className="z-cell-text">
                  <div className="font-medium">{biField(p, 'product') || '—'}</div>
                  <div className="text-xs text-muted-foreground">{biField(p, 'spec')}</div>
                </div>
              ),
            },
            { title: t('prices.columns.group'), dataIndex: 'group', render: (v: number) => groupName(v) },
            {
              title: t('prices.columns.price'),
              key: 'price',
              render: (_, p) => (
                <span className="font-semibold">
                  {formatMoney(p.price, p.currency)}
                  {biField(p, 'unit') && <span className="text-muted-foreground font-normal"> / {biField(p, 'unit')}</span>}
                </span>
              ),
            },
            {
              title: t('prices.columns.source'),
              key: 'source',
              render: (_, p) => (
                <div>
                  <Badge tone={p.source === 'official' ? 'green' : p.source === 'distributor' ? 'blue' : 'orange'}>
                    {enumLabel(t, 'enums.priceSource', p.source)}
                  </Badge>
                  <div className="text-xs text-muted-foreground">{p.source_company?.name || biField(p, 'source_name')}</div>
                </div>
              ),
            },
            { title: t('prices.columns.updated'), dataIndex: 'price_updated_at', render: formatDateTime },
            {
              title: t('prices.columns.shown'),
              dataIndex: 'active',
              render: (v: boolean, p) => (
                <Switch
                  size="small"
                  checked={v}
                  loading={update.isPending && update.variables?.id === p.id}
                  onChange={(checked) => update.mutate({ id: p.id, payload: { active: checked } })}
                />
              ),
            },
            {
              title: '',
              key: 'actions',
              fixed: 'right',
              render: (_, p) => (
                <Space>
                  <Tooltip title={t('common.edit')}>
                    <Button size="small" icon={<FiEdit2 />} onClick={() => setTarget(p)} />
                  </Tooltip>
                  <Popconfirm title={t('prices.deleteConfirm')} okButtonProps={{ danger: true }} onConfirm={() => remove.mutate(p.id)}>
                    <Button size="small" danger icon={<FiTrash2 />} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </div>

      <PriceModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
};

const FIELDS = [
  'product_ar', 'product_en', 'spec_ar', 'spec_en', 'group', 'price', 'currency', 'unit_ar', 'unit_en', 'source',
  'source_name_ar', 'source_name_en', 'basis_ar', 'basis_en', 'location_name_ar', 'location_name_en', 'market_category',
  'market_keywords', 'active', 'position',
] as const;

const PriceModal: React.FC<{ target: PriceIndex | 'new' | null; onClose: () => void }> = ({ target, onClose }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { data: ref } = useReference();
  const groupOptions = useRefOptions(ref?.price_groups);
  const categoryOptions = useRefOptions(ref?.market_categories);
  const isNew = target === 'new';
  const editing = target && target !== 'new' ? target : null;
  const create = pricesApi.useCreate();
  const update = pricesApi.useUpdate();
  const source: string = Form.useWatch('source', form) ?? 'official';

  useEffect(() => {
    if (!target) return;
    form.resetFields();
    if (isNew) form.setFieldsValue({ group: 0, currency: 'EGP', source: 'official', active: true, position: 0, market_keywords: [] });
    else if (editing)
      form.setFieldsValue({
        ...Object.fromEntries(FIELDS.map((f) => [f, editing[f]])),
        price: Number(editing.price),
        source_company_id: editing.source_company?.id ?? null,
      });
  }, [target, isNew, editing, form]);

  const handleSave = async () => {
    const values = await form.validateFields();
    const payload: Record<string, unknown> = {};
    for (const f of FIELDS) {
      let v = values[f];
      if (f === 'price') v = Number(v).toFixed(2);
      if (v === undefined) continue;
      const before = editing?.[f];
      if (isNew || JSON.stringify(v ?? null) !== JSON.stringify(f === 'price' ? Number(before).toFixed(2) : before ?? null)) payload[f] = v ?? '';
    }
    if (isNew || (values.source_company_id ?? null) !== (editing?.source_company?.id ?? null)) payload.source_company_id = values.source_company_id ?? null;
    try {
      if (isNew) await create.mutateAsync(payload);
      else if (editing && Object.keys(payload).length) await update.mutateAsync({ id: editing.id, payload });
      onClose();
    } catch (error) {
      applyFormErrors(form, error);
    }
  };

  return (
    <Modal
      title={isNew ? t('prices.add') : t('prices.editTitle')}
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
        <BiFields name="product" label={t('prices.fields.product')} required />
        <BiFields name="spec" label={t('prices.fields.spec')} />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-x-4">
          <Form.Item name="group" label={t('prices.columns.group')}>
            <Select options={groupOptions} />
          </Form.Item>
          <Form.Item name="price" label={t('prices.columns.price')} rules={[{ required: true }]}>
            <InputNumber min={0.01} step={50} className="w-full" />
          </Form.Item>
          <Form.Item name="currency" label={t('prices.fields.currency')}>
            <Input maxLength={3} dir="ltr" />
          </Form.Item>
          <Form.Item name="position" label={t('prices.fields.position')}>
            <InputNumber min={0} className="w-full" />
          </Form.Item>
        </div>
        {!isNew && <Alert type="info" showIcon className="mb-4" title={t('prices.priceChangeNote')} />}
        <BiFields name="unit" label={t('prices.fields.unit')} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item name="source" label={t('prices.columns.source')}>
            <Select options={SOURCES.map((v) => ({ value: v, label: t(`enums.priceSource.${v}`) }))} />
          </Form.Item>
          <Form.Item name="source_company_id" label={t('prices.fields.sourceCompany')}>
            <CompanySelect current={editing?.source_company} />
          </Form.Item>
        </div>
        <BiFields name="source_name" label={t('prices.fields.sourceName')} />
        <BiFields name="basis" label={t('prices.fields.basis')} />
        <BiFields name="location_name" label={t('prices.fields.location')} />
        {source === 'market' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
            <Form.Item name="market_category" label={t('prices.fields.marketCategory')} extra={t('prices.marketHint')}>
              <Select allowClear options={categoryOptions} />
            </Form.Item>
            <Form.Item name="market_keywords" label={t('prices.fields.marketKeywords')}>
              <Select mode="tags" tokenSeparators={[',', '،']} />
            </Form.Item>
          </div>
        )}
        <Form.Item name="active" label={t('prices.columns.shown')} valuePropName="checked">
          <Switch />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default Prices;
