import React, { useEffect, useState } from 'react';
import { Form, Input, Select, Upload, Button, Image } from 'antd';
import type { Rule } from 'antd/es/form';
import { FiUpload } from 'react-icons/fi';
import { useQuery } from '@tanstack/react-query';
import api from '@/config/api';
import { useTranslation } from '@/hooks/useTranslation';
import { useDebounced } from '@/hooks/useDebounced';
import type { AdminCompany, AdminUser, PaginatedResponse } from '@/types';

/**
 * The Arabic and English versions of one text (`<name>_ar` / `<name>_en`), side by side.
 * At least one of them is required when `required` is set.
 */
export const BiFields: React.FC<{ name: string; label: string; textarea?: boolean; rows?: number; required?: boolean }> = ({
  name,
  label,
  textarea,
  rows = 3,
  required,
}) => {
  const { t } = useTranslation();
  const Field = textarea ? Input.TextArea : Input;
  const oneOf: Rule[] = required
    ? [
        ({ getFieldValue }) => ({
          validator: () =>
            getFieldValue(`${name}_ar`) || getFieldValue(`${name}_en`)
              ? Promise.resolve()
              : Promise.reject(new Error(t('form.oneLanguageRequired'))),
        }),
      ]
    : [];
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
      <Form.Item name={`${name}_ar`} label={`${label} (${t('form.arabic')})`} rules={oneOf} dependencies={[`${name}_en`]}>
        <Field dir="rtl" {...(textarea ? { rows } : {})} />
      </Form.Item>
      <Form.Item name={`${name}_en`} label={`${label} (${t('form.english')})`} rules={oneOf} dependencies={[`${name}_ar`]}>
        <Field dir="ltr" {...(textarea ? { rows } : {})} />
      </Form.Item>
    </div>
  );
};

/** Picks one image; keeps the File for the multipart request and previews the current one. */
export const ImagePicker: React.FC<{ current?: string | null; file?: File; onChange: (file: File | undefined) => void }> = ({
  current,
  file,
  onChange,
}) => {
  const { t } = useTranslation();
  const [preview, setPreview] = useState<string>();
  useEffect(() => {
    if (!file) return setPreview(undefined);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const shown = preview || current || undefined;
  return (
    <div className="flex items-center gap-3">
      {shown && <Image src={shown} width={72} height={72} className="z-thumb" />}
      <Upload
        accept="image/png,image/jpeg,image/webp"
        showUploadList={false}
        beforeUpload={(f) => {
          onChange(f);
          return false;
        }}
      >
        <Button icon={<FiUpload />}>{shown ? t('form.replaceImage') : t('form.chooseImage')}</Button>
      </Upload>
      {file && (
        <Button type="link" onClick={() => onChange(undefined)}>
          {t('common.cancel')}
        </Button>
      )}
    </div>
  );
};

/** Searchable company-page picker (`value` is the company id); `current` labels the saved value. */
export const CompanySelect: React.FC<{
  value?: string | null;
  onChange?: (id: string | null) => void;
  current?: { id: string; name: string } | null;
  placeholder?: string;
}> = ({ value, onChange, current, placeholder }) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const q = useDebounced(search);
  const { data, isFetching } = useQuery({
    queryKey: ['admin-companies', 'picker', q],
    queryFn: async () =>
      (await api.get<PaginatedResponse<AdminCompany>>('/api/v1/admin/companies/', { params: { search: q || undefined, page_size: 20 } })).data,
  });
  const options = (data?.results ?? []).map((c) => ({ value: c.id, label: c.name || '—' }));
  if (current && !options.some((o) => o.value === current.id)) options.unshift({ value: current.id, label: current.name });
  return (
    <Select
      showSearch
      allowClear
      value={value ?? undefined}
      onChange={(v) => onChange?.(v ?? null)}
      filterOption={false}
      onSearch={setSearch}
      loading={isFetching}
      placeholder={placeholder ?? t('form.searchCompany')}
      options={options}
    />
  );
};

/** Searchable account picker (`value` is the user id). */
export const UserSelect: React.FC<{ value?: string; onChange?: (id: string | undefined) => void; placeholder?: string }> = ({
  value,
  onChange,
  placeholder,
}) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const q = useDebounced(search);
  const { data, isFetching } = useQuery({
    queryKey: ['admin-users', 'picker', q],
    queryFn: async () =>
      (await api.get<PaginatedResponse<AdminUser>>('/api/v1/admin/users/', { params: { search: q || undefined, page_size: 20, deleted: false } }))
        .data,
  });
  return (
    <Select
      showSearch
      allowClear
      value={value}
      onChange={onChange}
      filterOption={false}
      onSearch={setSearch}
      loading={isFetching}
      placeholder={placeholder ?? t('form.searchPerson')}
      options={(data?.results ?? []).map((u) => ({ value: u.id, label: `${u.name || '—'} · ${u.phone || u.email || ''}` }))}
    />
  );
};
