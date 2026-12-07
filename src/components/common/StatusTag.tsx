import React from 'react';
import { useTranslation } from '@/hooks/useTranslation';
import { enumLabel } from '@/utils/format';

export type BadgeTone = 'green' | 'blue' | 'amber' | 'orange' | 'red' | 'purple' | 'teal' | 'gray';

/** Tinted pill, like the app's “جديد” / “مميز” badges. */
export const Badge: React.FC<{ tone?: BadgeTone; dot?: boolean; children: React.ReactNode }> = ({ tone = 'gray', dot, children }) => (
  <span className={`z-badge z-badge--${tone}`}>
    {dot && <span className="z-badge__dot" />}
    {children}
  </span>
);

/** One tone per status across the dashboard (unknown values render grey). */
const STATUS_TONE: Record<string, BadgeTone> = {
  active: 'green',
  published: 'green',
  open: 'green',
  answered: 'blue',
  awarded: 'blue',
  sold: 'blue',
  actioned: 'purple',
  closed: 'gray',
  archived: 'gray',
  dismissed: 'gray',
  draft: 'gray',
  inactive: 'red',
  suspended: 'red',
  removed: 'red',
  rejected: 'red',
  cancelled: 'red',
  pending: 'amber',
  pending_verification: 'amber',
};

export const StatusTag: React.FC<{ value: string | null | undefined }> = ({ value }) => {
  const { t } = useTranslation();
  if (!value) return <span className="text-muted-foreground">—</span>;
  return (
    <Badge tone={STATUS_TONE[value] ?? 'gray'} dot>
      {enumLabel(t, 'enums.status', value)}
    </Badge>
  );
};
