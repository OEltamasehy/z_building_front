import React from 'react';
import { Drawer, Descriptions, Tag, Button, Space, Spin, Avatar, Table, Image, Rate } from 'antd';
import { FiEdit2, FiCheckCircle } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { companiesApi } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { StatusTag } from '@/components/common/StatusTag';
import { PersonCell } from '@/components/common/EntityCells';
import { formatDate, formatDateTime, formatNumber } from '@/utils/format';
import { initialsOf } from '@/utils/initials';
import type { AdminCompany, CompanyMemberRow } from '@/types';

interface Props {
  companyId: string | null;
  onClose: () => void;
  onEdit: (company: AdminCompany) => void;
}

export const CompanyDrawer: React.FC<Props> = ({ companyId, onClose, onEdit }) => {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { data: c, isLoading } = companiesApi.useDetail(companyId);
  const pick = (ar: string, en: string) => (language === 'en' ? en || ar : ar || en) || '—';

  return (
    <Drawer open={!!companyId} onClose={onClose} width={680} title={t('companies.details')} destroyOnHidden>
      {isLoading || !c ? (
        <div className="flex justify-center py-12">
          <Spin />
        </div>
      ) : (
        <>
          {c.cover && <Image src={c.cover} className="z-thumb mb-4" style={{ width: '100%', maxHeight: 160, objectFit: 'cover' }} />}
          <div className="flex items-center gap-4 mb-6">
            <Avatar size={64} shape="square" src={c.logo || undefined} className="z-avatar">
              {initialsOf(c.name || '?')}
            </Avatar>
            <div>
              <div className="text-lg font-semibold flex items-center gap-2">
                {c.name}
                {c.verified && <FiCheckCircle className="text-primary" />}
              </div>
              <div className="text-sm text-muted-foreground">{pick(c.tagline_ar, c.tagline_en)}</div>
              <Space size={4} className="mt-2" wrap>
                <StatusTag value={c.status} />
                <Tag>{t(`enums.orgKind.${c.kind}`)}</Tag>
                {c.is_personal && <Tag>{t('companies.personal')}</Tag>}
              </Space>
            </div>
          </div>
          <Space className="mb-6" wrap>
            <Button icon={<FiEdit2 />} onClick={() => onEdit(c)}>
              {t('common.edit')}
            </Button>
            <Button onClick={() => navigate(`/listings?seller=${c.id}`)}>{t('companies.viewListings')}</Button>
            <Button onClick={() => navigate(`/audit?target_id=${c.id}`)}>{t('users.viewAudit')}</Button>
          </Space>

          <Descriptions column={1} size="small" bordered className="mb-6">
            <Descriptions.Item label={t('companies.columns.owner')}>
              <PersonCell user={c.owner} />
            </Descriptions.Item>
            <Descriptions.Item label={t('companies.fields.cr')}>{c.commercial_register || '—'}</Descriptions.Item>
            <Descriptions.Item label={t('companies.fields.phone')}>
              <span dir="ltr">{c.phone || '—'}</span>
            </Descriptions.Item>
            <Descriptions.Item label={t('companies.fields.email')}>
              <span dir="ltr">{c.email || '—'}</span>
            </Descriptions.Item>
            <Descriptions.Item label={t('companies.fields.website')}>
              {c.website ? (
                <a href={c.website} target="_blank" rel="noreferrer noopener" dir="ltr">
                  {c.website}
                </a>
              ) : (
                '—'
              )}
            </Descriptions.Item>
            <Descriptions.Item label={t('common.city')}>{c.city || '—'}</Descriptions.Item>
            <Descriptions.Item label={t('companies.fields.address')}>{pick(c.address_ar, c.address_en)}</Descriptions.Item>
            <Descriptions.Item label={t('companies.fields.about')}>
              <div className="whitespace-pre-wrap">{pick(c.about_ar, c.about_en)}</div>
            </Descriptions.Item>
            <Descriptions.Item label={t('companies.fields.specialties')}>{c.specialties.join('، ') || '—'}</Descriptions.Item>
            <Descriptions.Item label={t('companies.rating')}>
              <Rate disabled allowHalf value={c.rating} style={{ fontSize: 14 }} /> ({formatNumber(c.reviews_count)})
            </Descriptions.Item>
            <Descriptions.Item label={t('companies.columns.followers')}>{formatNumber(c.followers_count)}</Descriptions.Item>
            <Descriptions.Item label={t('companies.verifiedAt')}>{c.verified_at ? formatDateTime(c.verified_at) : '—'}</Descriptions.Item>
            <Descriptions.Item label={t('common.createdAt')}>{formatDate(c.created_at)}</Descriptions.Item>
          </Descriptions>

          <h4 className="font-semibold mb-2">{t('companies.members')}</h4>
          <Table<CompanyMemberRow>
            rowKey={(m) => m.user?.id ?? m.since}
            size="small"
            pagination={false}
            dataSource={c.members ?? []}
            columns={[
              { title: t('companies.columns.member'), key: 'user', render: (_, m) => <PersonCell user={m.user} /> },
              { title: t('companies.columns.role'), dataIndex: 'role', render: (v: string) => <Tag>{t(`enums.role.${v}`)}</Tag> },
              { title: t('companies.columns.since'), dataIndex: 'since', render: formatDate },
            ]}
          />
        </>
      )}
    </Drawer>
  );
};
