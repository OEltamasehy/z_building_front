import type { FormInstance } from 'antd';
import { toast } from 'sonner';
import { apiErrorBody, getApiErrorMessage } from '@/config/api';

/**
 * Puts the backend's field errors (`field_errors: { field: ["msg"] }`) onto the matching
 * form fields; anything that doesn't map to a field on this form is toasted with the
 * `fallback` message (pass none when the mutation hook already toasts).
 */
export function applyFormErrors(form: FormInstance, error: unknown, fallback?: string) {
  const fieldErrors = apiErrorBody(error)?.field_errors;
  if (fieldErrors && typeof fieldErrors === 'object') {
    const known = new Set(Object.keys(form.getFieldsValue(true)));
    const fields = Object.entries(fieldErrors)
      .filter(([name, value]) => known.has(name) && Array.isArray(value))
      .map(([name, value]) => ({ name, errors: (value as unknown[]).map(String) }));
    if (fields.length) {
      form.setFields(fields);
      if (fields.length === Object.keys(fieldErrors).length) return;
    }
  }
  if (fallback) toast.error(getApiErrorMessage(error, fallback));
}
