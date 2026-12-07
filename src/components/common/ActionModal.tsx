import React, { useEffect } from 'react';
import { Modal, Form, Input, type FormInstance } from 'antd';
import { useTranslation } from '@/hooks/useTranslation';

interface ActionModalProps<V> {
  open: boolean;
  title: React.ReactNode;
  onClose: () => void;
  /** Resolve to close the modal; throw (e.g. a rejected mutateAsync) to keep it open. */
  onSubmit: (values: V & { reason: string }) => Promise<unknown>;
  loading?: boolean;
  danger?: boolean;
  okText?: string;
  initialValues?: Partial<V>;
  /** Ask for a free-text reason (off by default: the backend audits every action itself). */
  withReason?: boolean;
  width?: number;
  children?: React.ReactNode | ((form: FormInstance) => React.ReactNode);
}

/** Small form-in-a-modal for one admin action (set a password, reply, send…). */
export function ActionModal<V extends object>({
  open,
  title,
  onClose,
  onSubmit,
  loading,
  danger,
  okText,
  initialValues,
  withReason = false,
  width = 480,
  children,
}: ActionModalProps<V>) {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (initialValues) form.setFieldsValue(initialValues);
    // initialValues is read once per open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, form]);

  const handleOk = async () => {
    const values = await form.validateFields();
    try {
      await onSubmit(values);
      onClose();
    } catch {
      // The mutation already toasted the error; keep the modal open for a retry.
    }
  };

  return (
    <Modal
      open={open}
      title={title}
      onCancel={onClose}
      onOk={handleOk}
      confirmLoading={loading}
      okText={okText ?? t('common.save')}
      okButtonProps={{ danger }}
      cancelText={t('common.cancel')}
      width={width}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" className="mt-4">
        {typeof children === 'function' ? children(form) : children}
        {withReason && (
          <Form.Item name="reason" label={t('actions.reason')} rules={[{ required: true, whitespace: true }]}>
            <Input.TextArea rows={2} placeholder={t('actions.reasonPlaceholder')} />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}
