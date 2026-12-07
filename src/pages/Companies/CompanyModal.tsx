import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Select, Switch, InputNumber } from 'antd';
import { companiesApi, useRefOptions, useReference } from '@/hooks/resources';
import { toPayload } from '@/hooks/useResource';
import { useTranslation } from '@/hooks/useTranslation';
import { BiFields, ImagePicker, UserSelect } from '@/components/common/FormFields';
import { applyFormErrors } from '@/utils/formErrors';
import type { AdminCompany } from '@/types';

interface Props {
  target: AdminCompany | 'new' | null;
  onClose: () => void;
}

const TEXT_FIELDS = [
  'name_ar', 'name_en', 'tagline_ar', 'tagline_en', 'about_ar', 'about_en', 'address_ar', 'address_en', 'kind', 'city',
  'phone', 'email', 'website', 'commercial_register', 'employees_count', 'founded_year', 'verified', 'status',
] as const;
const LIST_FIELDS = ['specialties', 'certificates', 'branches'] as const;

const toList = (v: unknown) =>
  String(v ?? '')
    .split(/[,،\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

export const CompanyModal: React.FC<Props> = ({ target, onClose }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { data: ref } = useReference();
  const kindOptions = useRefOptions(ref?.org_kinds);
  const cityOptions = useRefOptions(ref?.cities);
  const isNew = target === 'new';
  const editing = target && target !== 'new' ? target : null;
  const create = companiesApi.useCreate();
  const update = companiesApi.useUpdate();
  const [logo, setLogo] = useState<File>();
  const [cover, setCover] = useState<File>();

  useEffect(() => {
    if (!target) return;
    form.resetFields();
    setLogo(undefined);
    setCover(undefined);
    if (isNew) {
      form.setFieldsValue({ kind: 'supplier', verified: false, status: 'active' });
    } else if (editing) {
      form.setFieldsValue({
        ...Object.fromEntries(TEXT_FIELDS.map((f) => [f, editing[f] ?? undefined])),
        ...Object.fromEntries(LIST_FIELDS.map((f) => [f, (editing[f] ?? []).join('، ')])),
      });
    }
  }, [target, isNew, editing, form]);

  const handleSave = async () => {
    const values = await form.validateFields();
    const payload: Record<string, unknown> = {};
    for (const f of TEXT_FIELDS) {
      const v = values[f];
      if (isNew ? v !== undefined && v !== '' : JSON.stringify(v ?? null) !== JSON.stringify(editing?.[f] ?? null)) payload[f] = v ?? '';
    }
    for (const f of LIST_FIELDS) {
      const list = toList(values[f]);
      if (isNew ? list.length : JSON.stringify(list) !== JSON.stringify(editing?.[f] ?? [])) payload[f] = list;
    }
    if (isNew) payload.owner_id = values.owner_id;
    try {
      const body = toPayload(payload, { logo, cover });
      if (isNew) await create.mutateAsync(body);
      else if (editing && (Object.keys(payload).length || logo || cover)) await update.mutateAsync({ id: editing.id, payload: body });
      onClose();
    } catch (error) {
      applyFormErrors(form, error);
    }
  };

  return (
    <Modal
      title={isNew ? t('companies.add') : t('companies.editTitle', { name: editing?.name ?? '' })}
      open={!!target}
      onCancel={onClose}
      onOk={handleSave}
      okText={isNew ? t('common.create') : t('common.save')}
      cancelText={t('common.cancel')}
      confirmLoading={create.isPending || update.isPending}
      width={780}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" autoComplete="off" className="mt-4">
        {isNew && (
          <Form.Item name="owner_id" label={t('companies.fields.owner')} extra={t('companies.ownerHint')} rules={[{ required: true }]}>
            <UserSelect />
          </Form.Item>
        )}
        <BiFields name="name" label={t('companies.fields.name')} required />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <Form.Item name="kind" label={t('companies.fields.kind')} rules={[{ required: true }]}>
            <Select options={kindOptions} />
          </Form.Item>
          <Form.Item name="city" label={t('common.city')}>
            <Select showSearch allowClear optionFilterProp="label" options={cityOptions} />
          </Form.Item>
          <Form.Item name="commercial_register" label={t('companies.fields.cr')}>
            <Input dir="ltr" />
          </Form.Item>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <Form.Item name="phone" label={t('companies.fields.phone')}>
            <Input dir="ltr" />
          </Form.Item>
          <Form.Item name="email" label={t('companies.fields.email')} rules={[{ type: 'email' }]}>
            <Input dir="ltr" />
          </Form.Item>
          <Form.Item name="website" label={t('companies.fields.website')} rules={[{ type: 'url' }]}>
            <Input dir="ltr" placeholder="https://" />
          </Form.Item>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-x-4">
          <Form.Item name="verified" label={t('companies.fields.verified')} valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="status" label={t('common.status')}>
            <Select options={['active', 'suspended'].map((v) => ({ value: v, label: t(`enums.status.${v}`) }))} />
          </Form.Item>
          <Form.Item name="employees_count" label={t('companies.fields.employees')}>
            <InputNumber min={0} className="w-full" />
          </Form.Item>
          <Form.Item name="founded_year" label={t('companies.fields.founded')}>
            <InputNumber min={1800} max={2100} className="w-full" />
          </Form.Item>
        </div>
        <BiFields name="tagline" label={t('companies.fields.tagline')} />
        <BiFields name="about" label={t('companies.fields.about')} textarea />
        <BiFields name="address" label={t('companies.fields.address')} />
        {LIST_FIELDS.map((f) => (
          <Form.Item key={f} name={f} label={t(`companies.fields.${f}`)} extra={t('form.commaList')}>
            <Input />
          </Form.Item>
        ))}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item label={t('companies.fields.logo')}>
            <ImagePicker current={editing?.logo} file={logo} onChange={setLogo} />
          </Form.Item>
          <Form.Item label={t('companies.fields.cover')}>
            <ImagePicker current={editing?.cover} file={cover} onChange={setCover} />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
};
