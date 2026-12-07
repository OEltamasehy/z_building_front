import React from 'react';
import { Descriptions, Image, Space, Switch, Tooltip, Select } from 'antd';
import { FiFileText, FiMessageCircle, FiShoppingBag, FiClipboard, FiAward, FiUserCheck, FiStar } from 'react-icons/fi';
import { commentsApi, jobsApi, listingsApi, postsApi, requestsApi, tendersApi, useBi, useBiField, useReference, useRefOptions } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { Badge } from '@/components/common/StatusTag';
import { CompanyCell, PersonCell } from '@/components/common/EntityCells';
import { enumLabel, formatDate, formatDateTime, formatMoney, formatNumber } from '@/utils/format';
import type { AdminComment, AdminJob, AdminListing, AdminPost, AdminRequest, AdminTender } from '@/types';
import { ModeratedPage } from './ModeratedPage';

/** Key/value rows for a detail drawer (empty values show a dash). */
const Details: React.FC<{ rows: [string, React.ReactNode][] }> = ({ rows }) => (
  <Descriptions column={1} size="small" bordered>
    {rows.map(([label, value]) => (
      <Descriptions.Item key={label} label={label}>
        {value === '' || value == null ? '—' : value}
      </Descriptions.Item>
    ))}
  </Descriptions>
);

const Text: React.FC<{ value: string; lines?: boolean }> = ({ value, lines }) => (
  <div className={lines ? 'whitespace-pre-wrap z-cell-text' : 'z-cell-text'}>{value || '—'}</div>
);

// ── Posts ────────────────────────────────────────────────────────────────────

export const PostsPage: React.FC = () => {
  const { t } = useTranslation();
  return (
    <ModeratedPage<AdminPost>
      api={postsApi}
      icon={<FiFileText />}
      ns="posts"
      statuses={['published', 'removed']}
      removedStatus="removed"
      urlFilters={['author_user', 'author_company']}
      toolbar={(values, set) => (
        <Select
          allowClear
          value={values.kind as string | undefined}
          placeholder={t('posts.allKinds')}
          style={{ width: 170 }}
          onChange={(v) => set('kind', v)}
          options={['general', 'projectUpdate', 'product', 'request', 'offer', 'article', 'tender'].map((k) => ({ value: k, label: t(`enums.postKind.${k}`) }))}
        />
      )}
      columns={[
        { title: t('posts.columns.author'), key: 'author', render: (_, p) => (p.company ? <CompanyCell company={p.company} /> : <PersonCell user={p.author} />) },
        { title: t('posts.columns.kind'), dataIndex: 'kind', render: (v: string) => <Badge tone="gray">{enumLabel(t, 'enums.postKind', v)}</Badge> },
        { title: t('posts.columns.text'), dataIndex: 'text', render: (v: string) => <Text value={v} /> },
        {
          title: t('posts.columns.engagement'),
          key: 'engagement',
          render: (_, p) => t('posts.engagementValue', { likes: p.likes_count, comments: p.comments_count, shares: p.shares_count }),
        },
      ]}
      renderDetail={(p) => (
        <>
          {p.media.length > 0 && (
            <Image.PreviewGroup>
              <Space wrap className="mb-4">
                {p.media.map((src) => (
                  <Image key={src} src={src} width={120} height={120} className="z-thumb" />
                ))}
              </Space>
            </Image.PreviewGroup>
          )}
          <Details
            rows={[
              [t('posts.columns.author'), <PersonCell user={p.author} />],
              [t('posts.columns.company'), p.company ? <CompanyCell company={p.company} /> : ''],
              [t('posts.columns.kind'), enumLabel(t, 'enums.postKind', p.kind)],
              [t('posts.visibility'), enumLabel(t, 'enums.visibility', p.visibility)],
              [`${t('posts.columns.text')} (${t('form.arabic')})`, <Text value={p.text_ar} lines />],
              [`${t('posts.columns.text')} (${t('form.english')})`, <Text value={p.text_en} lines />],
              [t('posts.columns.engagement'), t('posts.engagementValue', { likes: p.likes_count, comments: p.comments_count, shares: p.shares_count })],
              [t('common.createdAt'), formatDateTime(p.created_at)],
              [t('posts.editedAt'), p.edited_at ? formatDateTime(p.edited_at) : ''],
              ['ID', <code className="text-xs">{p.id}</code>],
            ]}
          />
        </>
      )}
      exportRow={(p) => ({ id: p.id, kind: p.kind, author: p.author?.name ?? '', company: p.company?.name ?? '', text: p.text, status: p.status, likes: p.likes_count, comments: p.comments_count, created: p.created_at })}
    />
  );
};

// ── Comments ─────────────────────────────────────────────────────────────────

export const CommentsPage: React.FC = () => {
  const { t } = useTranslation();
  return (
    <ModeratedPage<AdminComment>
      api={commentsApi}
      icon={<FiMessageCircle />}
      ns="comments"
      statuses={['published', 'removed']}
      removedStatus="removed"
      urlFilters={['post', 'author']}
      columns={[
        { title: t('comments.columns.author'), key: 'author', render: (_, c) => <PersonCell user={c.author} /> },
        { title: t('comments.columns.text'), dataIndex: 'text', render: (v: string) => <Text value={v} /> },
        { title: t('comments.columns.post'), dataIndex: 'post_text', render: (v: string) => <span className="text-muted-foreground">{v || '—'}</span> },
        { title: t('comments.columns.likes'), dataIndex: 'likes_count', render: formatNumber },
      ]}
      renderDetail={(c) => (
        <Details
          rows={[
            [t('comments.columns.author'), <PersonCell user={c.author} />],
            [t('comments.columns.text'), <Text value={c.text} lines />],
            [t('comments.columns.post'), <Text value={c.post_text} />],
            [t('comments.columns.likes'), formatNumber(c.likes_count)],
            [t('common.createdAt'), formatDateTime(c.created_at)],
            ['ID', <code className="text-xs">{c.id}</code>],
          ]}
        />
      )}
      exportRow={(c) => ({ id: c.id, author: c.author?.name ?? '', text: c.text, post: c.post, status: c.status, created: c.created_at })}
    />
  );
};

// ── Marketplace ──────────────────────────────────────────────────────────────

export const ListingsPage: React.FC = () => {
  const { t } = useTranslation();
  const bi = useBi();
  const biField = useBiField();
  const { data: ref } = useReference();
  const categoryOptions = useRefOptions(ref?.market_categories);
  const conditionName = (key: string) => bi(ref?.conditions.find((c) => c.id === key)?.name) || key;
  const categoryName = (id: number) => bi(ref?.market_categories.find((c) => c.id === id)?.name) || String(id);
  const price = (l: AdminListing) =>
    l.listing_type === 'rent' ? `${formatMoney(l.rent_per_day, l.currency)} / ${t('listings.day')}` : formatMoney(l.price, l.currency);

  return (
    <ModeratedPage<AdminListing>
      api={listingsApi}
      icon={<FiShoppingBag />}
      ns="listings"
      statuses={['active', 'sold', 'archived', 'removed']}
      removedStatus="removed"
      urlFilters={['seller']}
      toolbar={(values, set) => (
        <>
          <Select
            allowClear
            value={values.category as number | undefined}
            placeholder={t('listings.allCategories')}
            style={{ width: 180 }}
            onChange={(v) => set('category', v)}
            options={categoryOptions}
          />
          <Select
            allowClear
            value={values.featured as string | undefined}
            placeholder={t('listings.featuredFilter')}
            style={{ width: 150 }}
            onChange={(v) => set('featured', v)}
            options={[
              { value: 'true', label: t('listings.featuredOnly') },
              { value: 'false', label: t('listings.notFeatured') },
            ]}
          />
        </>
      )}
      columns={[
        {
          title: t('listings.columns.listing'),
          key: 'listing',
          render: (_, l) => (
            <div className="flex items-center gap-3">
              {l.image ? <Image src={l.image} width={44} height={44} className="z-thumb" preview={false} /> : null}
              <div className="min-w-0">
                <div className="font-medium z-cell-text">{biField(l, 'title') || '—'}</div>
                <div className="text-xs text-muted-foreground">{categoryName(l.category)} · {conditionName(l.condition)}</div>
              </div>
            </div>
          ),
        },
        { title: t('listings.columns.seller'), key: 'seller', render: (_, l) => <CompanyCell company={l.seller} /> },
        { title: t('listings.columns.price'), key: 'price', render: (_, l) => price(l) },
        { title: t('common.city'), dataIndex: 'city', render: (v: string) => v || '—' },
        {
          title: t('listings.columns.activity'),
          key: 'activity',
          render: (_, l) => t('listings.activityValue', { views: l.views_count, offers: l.offers_count, saves: l.saves_count }),
        },
      ]}
      extraActions={(l, update) => (
        <Tooltip title={t('listings.featured')}>
          <Switch
            size="small"
            checked={l.featured}
            checkedChildren={<FiStar />}
            unCheckedChildren={<FiStar />}
            onChange={(featured) => update({ featured })}
          />
        </Tooltip>
      )}
      renderDetail={(l) => (
        <>
          {l.image && <Image src={l.image} width="100%" style={{ maxHeight: 240, objectFit: 'cover' }} className="z-thumb mb-4" />}
          <Details
            rows={[
              [t('listings.columns.listing'), biField(l, 'title')],
              [t('listings.columns.seller'), <CompanyCell company={l.seller} />],
              [t('listings.createdBy'), <PersonCell user={l.created_by} />],
              [t('listings.category'), categoryName(l.category)],
              [t('listings.condition'), conditionName(l.condition)],
              [t('listings.type'), enumLabel(t, 'enums.listingType', l.listing_type)],
              [t('listings.columns.price'), price(l)],
              [t('listings.quantity'), l.quantity ? `${Number(l.quantity).toLocaleString()} ${biField(l, 'unit')}` : ''],
              [t('common.city'), l.city],
              [t('listings.description'), <Text value={biField(l, 'description')} lines />],
              [t('listings.featured'), l.featured ? t('common.yes') : t('common.no')],
              [t('listings.columns.activity'), t('listings.activityValue', { views: l.views_count, offers: l.offers_count, saves: l.saves_count })],
              [t('common.createdAt'), formatDateTime(l.created_at)],
              ['ID', <code className="text-xs">{l.id}</code>],
            ]}
          />
        </>
      )}
      exportRow={(l) => ({ id: l.id, title_ar: l.title_ar, title_en: l.title_en, seller: l.seller?.name ?? '', category: l.category, condition: l.condition, price: l.price ?? '', rent_per_day: l.rent_per_day ?? '', currency: l.currency, city: l.city, status: l.status, featured: l.featured, views: l.views_count, offers: l.offers_count, created: l.created_at })}
    />
  );
};

// ── Supply requests ──────────────────────────────────────────────────────────

export const RequestsPage: React.FC = () => {
  const { t } = useTranslation();
  const bi = useBi();
  const biField = useBiField();
  const { data: ref } = useReference();
  const categoryName = (id: number) => bi(ref?.market_categories.find((c) => c.id === id)?.name) || String(id);
  const owner = (r: AdminRequest) => (r.company ? <CompanyCell company={r.company} /> : <PersonCell user={r.author} />);
  return (
    <ModeratedPage<AdminRequest>
      api={requestsApi}
      icon={<FiClipboard />}
      ns="requests"
      statuses={['open', 'closed', 'awarded', 'removed']}
      removedStatus="removed"
      urlFilters={['author_company']}
      columns={[
        {
          title: t('requests.columns.request'),
          key: 'request',
          render: (_, r) => (
            <div>
              <div className="font-medium z-cell-text">{biField(r, 'title') || '—'}</div>
              <div className="text-xs text-muted-foreground">{categoryName(r.category)}</div>
            </div>
          ),
        },
        { title: t('requests.columns.requester'), key: 'owner', render: (_, r) => owner(r) },
        { title: t('requests.columns.quantity'), key: 'qty', render: (_, r) => (r.quantity ? `${Number(r.quantity).toLocaleString()} ${biField(r, 'unit')}` : '—') },
        { title: t('requests.columns.closes'), dataIndex: 'closes_at', render: formatDate },
        { title: t('requests.columns.offers'), dataIndex: 'offers_count', render: formatNumber },
      ]}
      renderDetail={(r) => (
        <Details
          rows={[
            [t('requests.columns.request'), biField(r, 'title')],
            [t('requests.columns.requester'), owner(r)],
            [t('requests.postedBy'), <PersonCell user={r.author} />],
            [t('listings.category'), categoryName(r.category)],
            [t('requests.columns.quantity'), r.quantity ? `${Number(r.quantity).toLocaleString()} ${biField(r, 'unit')}` : ''],
            [t('common.city'), r.city],
            [t('requests.needBy'), formatDate(r.need_by)],
            [t('requests.columns.closes'), formatDateTime(r.closes_at)],
            [t('listings.description'), <Text value={biField(r, 'description')} lines />],
            [t('requests.columns.offers'), formatNumber(r.offers_count)],
            [t('common.createdAt'), formatDateTime(r.created_at)],
            ['ID', <code className="text-xs">{r.id}</code>],
          ]}
        />
      )}
      exportRow={(r) => ({ id: r.id, title_ar: r.title_ar, title_en: r.title_en, requester: r.company?.name ?? r.author?.name ?? '', category: r.category, quantity: r.quantity ?? '', city: r.city, closes: r.closes_at, status: r.status, offers: r.offers_count, created: r.created_at })}
    />
  );
};

// ── Tenders ──────────────────────────────────────────────────────────────────

export const TendersPage: React.FC = () => {
  const { t } = useTranslation();
  const biField = useBiField();
  return (
    <ModeratedPage<AdminTender>
      api={tendersApi}
      icon={<FiAward />}
      ns="tenders"
      statuses={['published', 'closed', 'cancelled', 'removed']}
      removedStatus="removed"
      urlFilters={['owner']}
      columns={[
        {
          title: t('tenders.columns.tender'),
          key: 'tender',
          render: (_, x) => (
            <div>
              <div className="font-medium z-cell-text">{biField(x, 'title') || '—'}</div>
              <div className="text-xs text-muted-foreground">{biField(x, 'package')}</div>
            </div>
          ),
        },
        { title: t('tenders.columns.owner'), key: 'owner', render: (_, x) => <CompanyCell company={x.owner} /> },
        { title: t('tenders.columns.deadline'), dataIndex: 'deadline', render: formatDate },
        { title: t('common.city'), dataIndex: 'city', render: (v: string) => v || '—' },
        { title: t('tenders.columns.interest'), dataIndex: 'interests_count', render: formatNumber },
      ]}
      renderDetail={(x) => (
        <Details
          rows={[
            [t('tenders.columns.tender'), biField(x, 'title')],
            [t('tenders.columns.owner'), <CompanyCell company={x.owner} />],
            [t('requests.postedBy'), <PersonCell user={x.created_by} />],
            [t('tenders.package'), biField(x, 'package')],
            [t('tenders.scope'), <Text value={biField(x, 'scope')} lines />],
            [t('tenders.estimatedValue'), biField(x, 'estimated_value')],
            [t('common.city'), x.city],
            [t('tenders.columns.deadline'), formatDate(x.deadline)],
            [t('tenders.siteVisit'), x.site_visit_at ? formatDateTime(x.site_visit_at) : ''],
            [t('tenders.columns.interest'), formatNumber(x.interests_count)],
            [t('common.createdAt'), formatDateTime(x.created_at)],
            ['ID', <code className="text-xs">{x.id}</code>],
          ]}
        />
      )}
      exportRow={(x) => ({ id: x.id, title_ar: x.title_ar, title_en: x.title_en, owner: x.owner?.name ?? '', deadline: x.deadline, city: x.city, status: x.status, interests: x.interests_count, created: x.created_at })}
    />
  );
};

// ── Jobs ─────────────────────────────────────────────────────────────────────

export const JobsPage: React.FC = () => {
  const { t } = useTranslation();
  const biField = useBiField();
  return (
    <ModeratedPage<AdminJob>
      api={jobsApi}
      icon={<FiUserCheck />}
      ns="jobs"
      statuses={['open', 'closed', 'removed']}
      removedStatus="removed"
      urlFilters={['company']}
      columns={[
        { title: t('jobs.columns.job'), key: 'job', render: (_, j) => <div className="font-medium z-cell-text">{biField(j, 'title') || '—'}</div> },
        { title: t('jobs.columns.company'), key: 'company', render: (_, j) => <CompanyCell company={j.company} /> },
        { title: t('jobs.columns.type'), dataIndex: 'employment_type', render: (v: string) => enumLabel(t, 'enums.employmentType', v) },
        { title: t('common.city'), dataIndex: 'city', render: (v: string) => v || '—' },
        { title: t('jobs.columns.applicants'), dataIndex: 'applicants_count', render: formatNumber },
      ]}
      renderDetail={(j) => (
        <Details
          rows={[
            [t('jobs.columns.job'), biField(j, 'title')],
            [t('jobs.columns.company'), <CompanyCell company={j.company} />],
            [t('jobs.columns.type'), enumLabel(t, 'enums.employmentType', j.employment_type)],
            [t('common.city'), j.city],
            [t('jobs.experience'), biField(j, 'experience')],
            [t('jobs.salary'), biField(j, 'salary')],
            [t('listings.description'), <Text value={biField(j, 'description')} lines />],
            [t('jobs.columns.applicants'), formatNumber(j.applicants_count)],
            [t('common.createdAt'), formatDateTime(j.created_at)],
            ['ID', <code className="text-xs">{j.id}</code>],
          ]}
        />
      )}
      exportRow={(j) => ({ id: j.id, title_ar: j.title_ar, title_en: j.title_en, company: j.company?.name ?? '', type: j.employment_type, city: j.city, status: j.status, applicants: j.applicants_count, created: j.created_at })}
    />
  );
};
