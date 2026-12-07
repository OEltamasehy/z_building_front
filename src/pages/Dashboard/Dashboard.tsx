import React, { useMemo } from 'react';
import dayjs from 'dayjs';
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
  FiList,
} from 'react-icons/fi';
import { useDashboard } from '@/hooks/resources';
import { useTranslation } from '@/hooks/useTranslation';
import { useDisplayName } from '@/hooks/useDisplayName';
import { QueryErrorAlert } from '@/components/common/QueryErrorAlert';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { formatNumber } from '@/utils/format';

const KPI_COLORS = { users: '#0C6B3E', companies: '#0d9488', listings: '#F08A1C', requests: '#4a74b8' };

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useTranslation();
  const { displayName } = useDisplayName();
  const { data, isLoading, error } = useDashboard();

  const todayLabel = new Date().toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const value = (n: number | undefined) => (isLoading || n == null ? '—' : formatNumber(n));
  const totals = data?.totals;
  const attention = data?.attention;

  const kpiCards = [
    { key: 'users', label: t('dashboard.users'), value: value(totals?.users), sub: t('dashboard.activeUsers', { count: totals?.active_users ?? 0 }), icon: <FiUsers />, color: KPI_COLORS.users, to: '/users' },
    { key: 'companies', label: t('dashboard.companies'), value: value(totals?.companies), sub: t('dashboard.verifiedCompanies', { count: totals?.verified_companies ?? 0 }), icon: <FiBriefcase />, color: KPI_COLORS.companies, to: '/companies' },
    { key: 'listings', label: t('dashboard.listings'), value: value(totals?.listings), sub: t('dashboard.activeListings'), icon: <FiShoppingBag />, color: KPI_COLORS.listings, to: '/listings' },
    { key: 'requests', label: t('dashboard.requests'), value: value(totals?.requests), sub: t('dashboard.openRequests'), icon: <FiClipboard />, color: KPI_COLORS.requests, to: '/requests' },
  ];

  const attentionCards = [
    { key: 'reports', label: t('dashboard.openReports'), value: attention?.open_reports, icon: <FiFlag />, color: '#D7262F', to: '/reports' },
    { key: 'tickets', label: t('dashboard.openTickets'), value: attention?.open_tickets, icon: <FiLifeBuoy />, color: '#F08A1C', to: '/tickets' },
    { key: 'library', label: t('dashboard.pendingLibrary'), value: attention?.pending_library, icon: <FiBookOpen />, color: '#4a74b8', to: '/library' },
    { key: 'companies', label: t('dashboard.unverifiedCompanies'), value: attention?.unverified_companies, icon: <FiCheckCircle />, color: '#0d9488', to: '/companies' },
  ];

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

  const secondary = [
    { label: t('dashboard.onlineNow'), value: value(totals?.online_now), to: '/users' },
    { label: t('dashboard.posts'), value: value(totals?.posts), to: '/posts' },
    { label: t('dashboard.tenders'), value: value(totals?.tenders), to: '/tenders' },
    { label: t('dashboard.jobs'), value: value(totals?.jobs), to: '/jobs' },
    { label: t('dashboard.events'), value: value(totals?.events), to: '/events' },
  ];

  return (
    <div className="admin-page">
      {/* ── Greeting header ── */}
      <div className="admin-dash-header">
        <div>
          <h1 className="admin-dash-header__greeting">{t('dashboard.greeting', { name: displayName })}</h1>
          <p className="admin-dash-header__subtitle">{t('dashboard.subtitle')}</p>
        </div>
        <div className="admin-dash-header__meta">
          <div className="admin-dash-header__pill">
            <FiCalendar />
            {todayLabel}
          </div>
        </div>
      </div>

      <QueryErrorAlert error={error} />

      {/* ── KPI cards ── */}
      <div className="admin-kpi-grid">
        {kpiCards.map((card) => (
          <div className="admin-kpi-card z-attention-link" key={card.key} onClick={() => navigate(card.to)}>
            <div className="admin-kpi-card__accent" style={{ background: card.color }} />
            <div className="admin-kpi-card__glow" style={{ background: card.color }} />
            <div className="admin-kpi-card__header">
              <div className="admin-kpi-card__icon" style={{ background: `${card.color}1a`, color: card.color }}>
                {card.icon}
              </div>
            </div>
            <div className="admin-kpi-card__value">{card.value}</div>
            <div className="admin-kpi-card__label">{card.label}</div>
            <div className="text-xs text-muted-foreground mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Needs attention ── */}
      <div className="admin-section-card">
        <div className="admin-section-header">
          <h3>
            <span className="admin-section-header__dot" />
            {t('dashboard.attention')}
          </h3>
        </div>
        <div className="admin-kpi-grid" style={{ padding: 16, marginBottom: 0 }}>
          {attentionCards.map((card) => (
            <div className="admin-kpi-card z-attention-link" key={card.key} onClick={() => navigate(card.to)}>
              <div className="admin-kpi-card__accent" style={{ background: card.color }} />
              <div className="admin-kpi-card__header">
                <div className="admin-kpi-card__icon" style={{ background: `${card.color}1a`, color: card.color }}>
                  {card.icon}
                </div>
              </div>
              <div className="admin-kpi-card__value" style={{ color: card.value ? card.color : undefined }}>
                {value(card.value)}
              </div>
              <div className="admin-kpi-card__label">{card.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Last 30 days ── */}
      <div className="admin-section-card">
        <div className="admin-section-header">
          <h3>
            <FiActivity size={14} />
            {t('dashboard.last30Days')}
          </h3>
        </div>
        <div className="z-chart-body">
          {chartData.length > 0 && (
            <TimeSeriesChart
              type="bar"
              series={series}
              data={chartData}
              formatValue={(v) => formatNumber(v)}
              formatAxis={(v) => formatNumber(v)}
              height={260}
              ariaLabel={t('dashboard.last30Days')}
            />
          )}
        </div>
      </div>

      {/* ── Other totals ── */}
      <div className="admin-section-card">
        <div className="admin-section-header">
          <h3>
            <FiList size={14} />
            {t('dashboard.moreTotals')}
          </h3>
        </div>
        <div className="admin-page-header__stats" style={{ '--stat-count': secondary.length } as React.CSSProperties}>
          {secondary.map((s) => (
            <div className="admin-page-header__stat z-attention-link" key={s.label} onClick={() => navigate(s.to)}>
              <div className="admin-page-header__stat-value">{s.value}</div>
              <div className="admin-page-header__stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
