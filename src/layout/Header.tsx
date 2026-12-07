import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AutoComplete, Dropdown, Input, Popover, Tooltip, type InputRef } from 'antd';
import { FiMenu, FiSun, FiMoon, FiLogOut, FiSearch, FiBell, FiGlobe, FiFlag, FiLifeBuoy, FiBookOpen, FiCheckCircle, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLogout } from '@/hooks/useAuth';
import { useDisplayName } from '@/hooks/useDisplayName';
import { useThemeMode } from '@/hooks/useThemeMode';
import { useTranslation } from '@/hooks/useTranslation';
import { useRTL } from '@/hooks/useRTL';
import { useDashboard } from '@/hooks/resources';
import { ZAvatar } from '@/components/common/EntityCells';
import { NAV_ITEMS, NAV_SECTIONS } from './navItems';

interface HeaderProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
}

/** What is waiting for the admin, from the dashboard counters. */
const Alerts: React.FC<{ onGo: (path: string) => void }> = ({ onGo }) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const { data } = useDashboard();
  const a = data?.attention;
  const rows = [
    { key: 'reports', to: '/reports', count: a?.open_reports ?? 0, label: t('dashboard.openReports'), icon: <FiFlag />, tone: 'red' },
    { key: 'tickets', to: '/tickets', count: a?.open_tickets ?? 0, label: t('dashboard.openTickets'), icon: <FiLifeBuoy />, tone: 'orange' },
    { key: 'library', to: '/library', count: a?.pending_library ?? 0, label: t('dashboard.pendingLibrary'), icon: <FiBookOpen />, tone: 'blue' },
    { key: 'companies', to: '/companies', count: a?.unverified_companies ?? 0, label: t('dashboard.unverifiedCompanies'), icon: <FiCheckCircle />, tone: 'teal' },
  ].filter((r) => r.count > 0);
  const Chevron = isRTL ? FiChevronLeft : FiChevronRight;
  return (
    <div className="z-alerts">
      <div className="z-alerts__title">{t('header.needsAttention')}</div>
      {rows.length === 0 && <div className="z-alerts__empty">{t('header.allClear')}</div>}
      {rows.map((r) => (
        <div key={r.key} className="z-alerts__row" onClick={() => onGo(r.to)}>
          <span className={`z-tile z-tile--${r.tone}`} style={{ width: 36, height: 36, fontSize: 16 }}>
            {r.icon}
          </span>
          <span className="z-alerts__label">{r.label}</span>
          <span className={`z-badge z-badge--${r.tone === 'orange' ? 'orange' : r.tone}`}>{r.count}</span>
          <Chevron style={{ color: 'var(--z-faint)' }} />
        </div>
      ))}
    </div>
  );
};

export const Header: React.FC<HeaderProps> = ({ collapsed, setCollapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useLogout();
  const { currentUser, displayName } = useDisplayName();
  const { isDark, toggle: toggleTheme } = useThemeMode();
  const { t, language, setLanguage } = useTranslation();
  const { data } = useDashboard();
  const [search, setSearch] = useState('');
  const [alertsOpen, setAlertsOpen] = useState(false);
  const searchRef = useRef<InputRef>(null);

  const nav = useMemo(() => NAV_ITEMS.map((item) => ({ ...item, label: t(item.labelKey) })), [t]);
  const current = nav.find((item) => (item.key === '/' ? location.pathname === '/' : location.pathname.startsWith(item.key))) ?? nav[0];
  const sectionKey = NAV_SECTIONS.find((s) => s.key === current.section)?.labelKey;
  const a = data?.attention;
  const alertCount = (a?.open_reports ?? 0) + (a?.open_tickets ?? 0) + (a?.pending_library ?? 0);

  // Ctrl/⌘ + K focuses the page search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (path: string) => {
    setSearch('');
    setAlertsOpen(false);
    navigate(path);
  };

  return (
    <header className="z-header">
      <div className="z-header__start">
        <Tooltip title={collapsed ? t('header.expandSidebar') : t('header.collapseSidebar')}>
          <button type="button" className="z-round-btn" onClick={() => setCollapsed(!collapsed)} aria-label={t('header.collapseSidebar')}>
            <FiMenu size={18} />
          </button>
        </Tooltip>
        <div className="z-header__titles">
          <span className="z-header__section">{sectionKey ? t(sectionKey) : ''}</span>
          <span className="z-header__title">{current.label}</span>
        </div>
      </div>

      <div className="z-header__end">
        <div className="z-search">
          <AutoComplete
            value={search}
            options={nav.map((item) => ({ value: item.key, label: item.label }))}
            onChange={setSearch}
            onSelect={(value) => go(value)}
            filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
            style={{ width: '100%' }}
          >
            <Input ref={searchRef} placeholder={t('header.quickSearchPlaceholder')} prefix={<FiSearch color="var(--z-muted)" />} suffix={<kbd className="z-kbd">Ctrl K</kbd>} />
          </AutoComplete>
        </div>

        <button type="button" className="z-lang-pill" onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}>
          <FiGlobe size={16} />
          <span>{language === 'ar' ? 'English' : 'العربية'}</span>
        </button>

        <Popover
          open={alertsOpen}
          onOpenChange={setAlertsOpen}
          trigger="click"
          placement="bottomRight"
          arrow={false}
          content={<Alerts onGo={go} />}
        >
          <button type="button" className="z-round-btn" aria-label={t('header.needsAttention')}>
            <FiBell size={18} />
            {alertCount > 0 && <span className="z-round-btn__badge">{alertCount > 99 ? '99+' : alertCount}</span>}
          </button>
        </Popover>

        <Tooltip title={isDark ? t('header.lightMode') : t('header.darkMode')}>
          <button type="button" className="z-round-btn" onClick={toggleTheme} aria-label={t('header.darkMode')}>
            {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>
        </Tooltip>

        <Dropdown
          trigger={['click']}
          placement="bottomRight"
          menu={{
            items: [
              {
                key: 'info',
                type: 'group',
                label: (
                  <div className="z-menu-head">
                    <div className="z-menu-head__name">{displayName}</div>
                    {currentUser?.email && <div className="z-menu-head__email" dir="ltr">{currentUser.email}</div>}
                  </div>
                ),
              },
              { type: 'divider' },
              { key: 'logout', label: t('header.logout'), icon: <FiLogOut />, danger: true },
            ],
            onClick: ({ key }) => key === 'logout' && logout(),
          }}
        >
          <button type="button" className="z-header__user">
            <ZAvatar name={displayName} initials={currentUser?.initials} color={currentUser?.color} src={currentUser?.avatar} size={42} />
            <span className="z-header__user-info">
              <span className="z-header__user-name">{displayName}</span>
              <span className="z-header__user-role">{t('header.superAdmin')}</span>
            </span>
          </button>
        </Dropdown>
      </div>
    </header>
  );
};
