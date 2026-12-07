import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, Switch, InputNumber, Alert } from 'antd';
import { useReference, useRefOptions, usersApi } from '@/hooks/resources';
import { useCurrentUser } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { BiFields } from '@/components/common/FormFields';
import { applyFormErrors } from '@/utils/formErrors';
import type { AdminUser, UserWrite } from '@/types';

interface UserModalProps {
  /** `'new'` to create, a user to edit, null when closed. */
  target: AdminUser | 'new' | null;
  onClose: () => void;
}

const EDITABLE: (keyof UserWrite)[] = [
  'name_ar', 'name_en', 'phone', 'email', 'status', 'verified', 'is_superuser', 'city', 'title_ar', 'title_en',
  'specialty_ar', 'specialty_en', 'bio_ar', 'bio_en', 'years_experience', 'roles', 'interests', 'language',
];

export const UserModal: React.FC<UserModalProps> = ({ target, onClose }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { data: me } = useCurrentUser();
  const { data: ref } = useReference();
  const cityOptions = useRefOptions(ref?.cities);
  const roleOptions = useRefOptions(ref?.roles);
  const interestOptions = useRefOptions(ref?.interests);
  const isNew = target === 'new';
  const editing = target && target !== 'new' ? target : null;
  const isSelf = !!editing && me?.id === editing.id;
  const create = usersApi.useCreate();
  const update = usersApi.useUpdate();

  useEffect(() => {
    if (!target) return;
    form.resetFields();
    if (isNew) {
      form.setFieldsValue({ status: 'active', verified: false, is_superuser: false, language: 'ar', roles: [], interests: [] });
    } else if (editing) {
      form.setFieldsValue({
        ...Object.fromEntries(EDITABLE.map((f) => [f, editing[f as keyof AdminUser] ?? undefined])),
        phone_verified: !!editing.phone_verified_at,
      });
    }
  }, [target, isNew, editing, form]);

  const handleSave = async () => {
    const values = await form.validateFields();
    const payload: UserWrite = {};
    for (const field of [...EDITABLE, 'phone_verified' as const]) {
      const value = values[field];
      if (isNew) {
        if (value !== undefined && value !== '') Object.assign(payload, { [field]: value });
      } else if (editing) {
        const before = field === 'phone_verified' ? !!editing.phone_verified_at : editing[field as keyof AdminUser];
        if (JSON.stringify(value ?? null) !== JSON.stringify(before ?? null)) Object.assign(payload, { [field]: value ?? '' });
      }
    }
    try {
      if (isNew) {
        await create.mutateAsync({ ...payload, password: values.password });
      } else if (editing && Object.keys(payload).length) {
        await update.mutateAsync({ id: editing.id, payload });
      }
      onClose();
    } catch (error) {
      applyFormErrors(form, error);
    }
  };

  return (
    <Modal
      title={isNew ? t('users.add') : t('users.editTitle', { name: editing?.name ?? '' })}
      open={!!target}
      onCancel={onClose}
      onOk={handleSave}
      okText={isNew ? t('common.create') : t('common.save')}
      cancelText={t('common.cancel')}
      confirmLoading={create.isPending || update.isPending}
      width={760}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" autoComplete="off" className="mt-4">
        <BiFields name="name" label={t('users.fields.name')} required />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item name="phone" label={t('users.fields.phone')} extra={t('users.phoneHint')}>
            <Input dir="ltr" placeholder="01XXXXXXXXX" />
          </Form.Item>
          <Form.Item name="email" label={t('users.fields.email')} rules={[{ type: 'email' }]}>
            <Input dir="ltr" />
          </Form.Item>
        </div>
        {isNew && (
          <Form.Item
            name="password"
            label={t('users.fields.password')}
            extra={t('users.passwordRules')}
            rules={[{ required: true }, { min: 8, message: t('users.passwordMin') }]}
          >
            <Input.Password autoComplete="new-password" dir="ltr" />
          </Form.Item>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <Form.Item name="status" label={t('common.status')}>
            <Select
              disabled={isSelf}
              options={['active', 'pending_verification', 'inactive'].map((v) => ({ value: v, label: t(`enums.status.${v}`) }))}
            />
          </Form.Item>
          <Form.Item name="city" label={t('common.city')}>
            <Select showSearch allowClear optionFilterProp="label" options={cityOptions} />
          </Form.Item>
          <Form.Item name="language" label={t('users.fields.language')}>
            <Select options={[{ value: 'ar', label: 'العربية' }, { value: 'en', label: 'English' }]} />
          </Form.Item>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <Form.Item name="verified" label={t('users.fields.verified')} valuePropName="checked" extra={t('users.verifiedHint')}>
            <Switch />
          </Form.Item>
          {!isNew && (
            <Form.Item name="phone_verified" label={t('users.fields.phoneVerified')} valuePropName="checked" extra={t('users.phoneVerifiedHint')}>
              <Switch />
            </Form.Item>
          )}
          <Form.Item name="is_superuser" label={t('users.fields.superAdmin')} valuePropName="checked" extra={t('users.superAdminHint')}>
            <Switch disabled={isSelf} />
          </Form.Item>
        </div>
        {isSelf && <Alert type="info" showIcon className="mb-4" title={t('users.selfNote')} />}

        <BiFields name="title" label={t('users.fields.title')} />
        <BiFields name="specialty" label={t('users.fields.specialty')} />
        <BiFields name="bio" label={t('users.fields.bio')} textarea />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <Form.Item name="years_experience" label={t('users.fields.years')}>
            <InputNumber min={0} max={80} className="w-full" />
          </Form.Item>
          <Form.Item name="roles" label={t('users.fields.roles')}>
            <Select mode="multiple" allowClear options={roleOptions} />
          </Form.Item>
          <Form.Item name="interests" label={t('users.fields.interests')}>
            <Select mode="multiple" allowClear options={interestOptions} />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
};
