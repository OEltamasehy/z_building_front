import React, { useMemo } from 'react';
import dayjs from 'dayjs';
import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import {
  FiUsers,
  FiBriefcase,
  FiShoppingBag,
  FiClipboard,
  FiCalendar,
  FiFlag,
  FiLifeBuoy,
  FiBookOpen,
  FiCheckCircle,
  FiActivity,
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiUserPlus,
  FiBell,
  FiWifi,
  FiFileText,
  FiAward,
  FiUserCheck,
  FiGrid,
} from 'react-icons/fi';
import { useDashboard } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { useRTL } from '@/hooks/useRTL';
import { useDisplayName } from '@/hooks/useDisplayName';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { formatNumber } from '@/utils/format';

type Tone = 'green' | 'teal' | 'orange' | 'blue' | 'red' | 'purple' | 'amber';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useTranslation();
  const { isRTL } = useRTL();
  const { displayName } = useDisplayName();
  const { data, isLoading, error } = useDashboard();
  const Arrow = isRTL ? FiChevronLeft : FiChevronRight;

  const todayLabel = new Date().toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const value = (n: number | undefined) => (isLoading || n == null ? '—' : formatNumber(n));
  const totals = data?.totals;
  const attention = data?.attention;

  const kpis: { key: string; label: string; value: string; sub: string; icon: React.ReactNode; tone: Tone; to: string }[] = [
    { key: 'users', label: t('dashboard.users'), value: value(totals?.users), sub: t('dashboard.activeUsers', { count: formatNumber(totals?.active_users ?? 0) }), icon: <FiUsers />, tone: 'green', to: '/users' },
    { key: 'companies', label: t('dashboard.companies'), value: value(totals?.companies), sub: t('dashboard.verifiedCompanies', { count: formatNumber(totals?.verified_companies ?? 0) }), icon: <FiBriefcase />, tone: 'teal', to: '/companies' },
    { key: 'listings', label: t('dashboard.listings'), value: value(totals?.listings), sub: t('dashboard.activeListings'), icon: <FiShoppingBag />, tone: 'orange', to: '/listings' },
    { key: 'requests', label: t('dashboard.requests'), value: value(totals?.requests), sub: t('dashboard.openRequests'), icon: <FiClipboard />, tone: 'blue', to: '/requests' },
  ];

  const attentionRows: { key: string; label: string; hint: string; count: number; icon: React.ReactNode; tone: Tone; to: string }[] = [
    { key: 'reports', label: t('dashboard.openReports'), hint: t('dashboard.hints.reports'), count: attention?.open_reports ?? 0, icon: <FiFlag />, tone: 'red', to: '/reports' },
    { key: 'tickets', label: t('dashboard.openTickets'), hint: t('dashboard.hints.tickets'), count: attention?.open_tickets ?? 0, icon: <FiLifeBuoy />, tone: 'orange', to: '/tickets' },
    { key: 'library', label: t('dashboard.pendingLibrary'), hint: t('dashboard.hints.library'), count: attention?.pending_library ?? 0, icon: <FiBookOpen />, tone: 'blue', to: '/library' },
    { key: 'companies', label: t('dashboard.unverifiedCompanies'), hint: t('dashboard.hints.companies'), count: attention?.unverified_companies ?? 0, icon: <FiCheckCircle />, tone: 'teal', to: '/companies' },
  ];
  const pending = attentionRows.filter((r) => r.count > 0);

  const series = useMemo(
    () => [
      { key: 'signups', label: t('dashboard.series.signups'), color: 'var(--z-chart-1)' },
      { key: 'posts', label: t('dashboard.series.posts'), color: 'var(--z-chart-2)' },
      { key: 'listings', label: t('dashboard.series.listings'), color: 'var(--z-chart-3)' },
      { key: 'requests', label: t('dashboard.series.requests'), color: 'var(--z-chart-4)' },
    ],
    [t],
  );
  const chartData = useMemo(
    () =>
      (data?.series ?? []).map((row) => ({
        label: dayjs(row.date).format('D/M'),
        title: new Date(row.date).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'short', day: 'numeric', month: 'long' }),
        values: { signups: row.signups, posts: row.posts, listings: row.listings, requests: row.requests },
      })),
    [data, language],
  );
  const monthTotals = useMemo(
    () =>
      (data?.series ?? []).reduce(
        (acc, r) => ({ signups: acc.signups + r.signups, posts: acc.posts + r.posts, listings: acc.listings + r.listings, requests: acc.requests + r.requests }),
        { signups: 0, posts: 0, listings: 0, requests: 0 },
      ),
    [data],
  );

  const minis: { label: string; value: string; icon: React.ReactNode; tone: Tone; to: string }[] = [
    { label: t('dashboard.onlineNow'), value: value(totals?.online_now), icon: <FiWifi />, tone: 'green', to: '/users' },
    { label: t('dashboard.posts'), value: value(totals?.posts), icon: <FiFileText />, tone: 'purple', to: '/posts' },
    { label: t('dashboard.tenders'), value: value(totals?.tenders), icon: <FiAward />, tone: 'amber', to: '/tenders' },
    { label: t('dashboard.jobs'), value: value(totals?.jobs), icon: <FiUserCheck />, tone: 'blue', to: '/jobs' },
    { label: t('dashboard.events'), value: value(totals?.events), icon: <FiCalendar />, tone: 'orange', to: '/events' },
  ];

  return (
    <div className="admin-page">
      {/* ── Banner ── */}
      <section className="z-hero">
        <div className="z-hero__media" aria-hidden="true" />
        <div className="z-hero__body">
          <span className="z-hero__eyebrow">
            <FiCalendar size={13} /> {todayLabel}
          </span>
          <h1 className="z-hero__title">{t('dashboard.greeting', { name: displayName })}</h1>
          <p className="z-hero__subtitle">{t('dashboard.subtitle')}</p>
          <div className="z-hero__actions">
            <Button type="primary" size="large" icon={<FiUserPlus />} onClick={() => navigate('/users')}>
              {t('dashboard.quick.users')}
            </Button>
            <Button size="large" icon={<FiBell />} onClick={() => navigate('/broadcasts')}>
              {t('dashboard.quick.announce')}
            </Button>
          </div>
        </div>
      </section>

      <QueryErrorAlert error={error} />

      {/* ── Main numbers ── */}
      <div className="z-kpi-grid">
        {kpis.map((k) => (
          <div className="z-kpi" key={k.key} onClick={() => navigate(k.to)}>
            <div className="z-kpi__head">
              <span className={`z-tile z-tile--${k.tone}`}>{k.icon}</span>
              <Arrow className="z-kpi__arrow" size={18} />
            </div>
            <div className="z-kpi__value">{k.value}</div>
            <div className="z-kpi__label">{k.label}</div>
            <div className="z-kpi__sub">{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="z-dash-grid">
        {/* ── Last 30 days ── */}
        <div className="admin-section-card">
          <div className="admin-section-header">
            <h3>
              <FiActivity size={16} />
              {t('dashboard.last30Days')}
            </h3>
            <span className="z-badge z-badge--green">{t('dashboard.monthSignups', { count: formatNumber(monthTotals.signups) })}</span>
          </div>
          <div className="z-chart-body">
            {chartData.length > 0 && (
              <TimeSeriesChart
                type="bar"
                series={series}
                data={chartData}
                formatValue={(v) => formatNumber(v)}
                formatAxis={(v) => formatNumber(v)}
                height={270}
                ariaLabel={t('dashboard.last30Days')}
              />
            )}
          </div>
        </div>

        {/* ── Needs attention ── */}
        <div className="admin-section-card">
          <div className="admin-section-header">
            <h3>
              <span className="admin-section-header__dot" />
              {t('dashboard.attention')}
            </h3>
            {pending.length > 0 && <span className="z-badge z-badge--red">{pending.reduce((n, r) => n + r.count, 0)}</span>}
          </div>
          <div className="z-attention">
            {!isLoading && pending.length === 0 && (
              <div className="z-attention__ok">
                <span className="z-tile z-tile--green">
                  <FiCheckCircle />
                </span>
                <strong style={{ color: 'var(--z-text)' }}>{t('dashboard.allClear')}</strong>
                <span>{t('dashboard.allClearHint')}</span>
              </div>
            )}
            {(isLoading ? attentionRows : pending).map((r) => (
              <div className="z-attention__row" key={r.key} onClick={() => navigate(r.to)}>
                <span className={`z-tile z-tile--${r.tone}`} style={{ width: 42, height: 42, fontSize: 18 }}>
                  {r.icon}
                </span>
                <div className="z-attention__text">
                  <div className="z-attention__label">{r.label}</div>
                  <div className="z-attention__hint">{r.hint}</div>
                </div>
                <span className="z-attention__count" style={{ color: `var(--z-${r.tone === 'orange' ? 'accent' : r.tone === 'green' ? 'primary' : r.tone})` }}>
                  {isLoading ? '—' : formatNumber(r.count)}
                </span>
              </div>
            ))}
            {!isLoading && pending.length > 0 && (
              <div className="z-attention__row" onClick={() => navigate('/audit')} style={{ color: 'var(--z-muted)' }}>
                <span className="z-tile z-tile--purple" style={{ width: 42, height: 42, fontSize: 18 }}>
                  <FiAlertCircle />
                </span>
                <div className="z-attention__text">
                  <div className="z-attention__label">{t('dashboard.auditLink')}</div>
                  <div className="z-attention__hint">{t('dashboard.hints.audit')}</div>
                </div>
                <Arrow />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Platform totals ── */}
      <div className="admin-section-card">
        <div className="admin-section-header">
          <h3>
            <FiGrid size={16} />
            {t('dashboard.moreTotals')}
          </h3>
          <span className="z-badge z-badge--gray">
            {t('dashboard.monthActivity', {
              posts: formatNumber(monthTotals.posts),
              listings: formatNumber(monthTotals.listings),
              requests: formatNumber(monthTotals.requests),
            })}
          </span>
        </div>
        <div className="z-mini-grid">
          {minis.map((m) => (
            <div className="z-mini" key={m.label} onClick={() => navigate(m.to)}>
              <span className={`z-tile z-tile--${m.tone}`} style={{ width: 40, height: 40, fontSize: 17 }}>
                {m.icon}
              </span>
              <div>
                <div className="z-mini__value">{m.value}</div>
                <div className="z-mini__label">{m.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
