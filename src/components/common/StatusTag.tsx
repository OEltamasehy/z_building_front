import React from 'react';
import { Tag } from 'antd';
import { useTranslation } from '@/hooks/useTranslation';
import { enumLabel } from '@/utils/format';

/** Colours shared by every status in the dashboard (unknown values render grey). */
const STATUS_COLOR: Record<string, string> = {
  active: 'green',
  published: 'green',
  open: 'green',
  answered: 'blue',
  awarded: 'blue',
  sold: 'blue',
  actioned: 'red',
  closed: 'default',
  archived: 'default',
  dismissed: 'default',
  draft: 'default',
  inactive: 'red',
  suspended: 'red',
  removed: 'red',
  rejected: 'red',
  cancelled: 'red',
  pending: 'gold',
  pending_verification: 'gold',
};

export const StatusTag: React.FC<{ value: string | null | undefined }> = ({ value }) => {
  const { t } = useTranslation();
  if (!value) return <span className="text-muted-foreground">—</span>;
  return <Tag color={STATUS_COLOR[value] ?? 'default'}>{enumLabel(t, 'enums.status', value)}</Tag>;
};
