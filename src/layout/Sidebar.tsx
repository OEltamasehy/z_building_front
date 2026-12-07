import React from 'react';
import { Dropdown, Menu, Tooltip, type MenuProps } from 'antd';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiLogOut } from 'react-icons/fi';
import { useTranslation } from '@/hooks/useTranslation';
import { useLogout } from '@/hooks/useAuth';
import { useDisplayName } from '@/hooks/useDisplayName';
import { useDashboard } from '@/hooks/resources';
import { ZLogo, ZMark } from '@/components/brand/ZMark';
import { ZAvatar } from '@/components/common/EntityCells';
import { NAV_ITEMS, NAV_SECTIONS } from './navItems';

/** Work waiting on a page, shown as a count next to it (red: people waiting; orange: review queues). */
function useNavCounts(): Record<string, { count: number; tone: 'red' | 'amber' }> {
  const { data } = useDashboard();
  const a = data?.attention;
  return {
    '/reports': { count: a?.open_reports ?? 0, tone: 'red' },
    '/tickets': { count: a?.open_tickets ?? 0, tone: 'red' },
    '/library': { count: a?.pending_library ?? 0, tone: 'amber' },
  };
}

export const Sidebar: React.FC<{ collapsed: boolean }> = ({ collapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const logout = useLogout();
  const { currentUser, displayName } = useDisplayName();
  const counts = useNavCounts();

  const selectedKey =
    NAV_ITEMS.find((item) => (item.key === '/' ? location.pathname === '/' : location.pathname.startsWith(item.key)))?.key ?? '/';

  const label = (key: string, text: string) => {
    const badge = counts[key];
    if (!badge?.count) return text;
    return (
      <span className="z-nav-label">
        <span>{text}</span>
        <span className={`z-nav-badge${badge.tone === 'amber' ? ' z-nav-badge--amber' : ''}`}>{badge.count > 99 ? '99+' : badge.count}</span>
      </span>
    );
  };

  const items = NAV_SECTIONS.flatMap<NonNullable<MenuProps['items']>[number]>((section, i) => {
    const children = NAV_ITEMS.filter((item) => item.section === section.key).map((item) => ({
      key: item.key,
      icon: item.icon,
      label: label(item.key, t(item.labelKey)),
    }));
    if (collapsed) return i === 0 ? children : [{ type: 'divider' as const }, ...children];
    return [{ key: section.key, type: 'group' as const, label: t(section.labelKey), children }];
  });

  return (
    <div className={`z-sidebar${collapsed ? ' z-sidebar--collapsed' : ''}`} style={{ display: 'contents' }}>
      <div className={`z-sidebar__brand${collapsed ? ' z-sidebar__brand--collapsed' : ''}`}>
        <Link to="/" aria-label={t('common.appName')}>
          {collapsed ? <ZMark size={36} /> : <ZLogo size={44} caption={t('common.adminCaption')} />}
        </Link>
      </div>

      <div className="z-sidebar__nav">
        <Menu className="z-menu" mode="inline" inlineCollapsed={collapsed} selectedKeys={[selectedKey]} items={items} onClick={({ key }) => navigate(key)} />
      </div>

      <div className="z-sidebar__footer">
        <Dropdown
          trigger={['click']}
          placement="topLeft"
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
          <Tooltip title={collapsed ? displayName : undefined} placement="right">
            <button type="button" className="z-user-card">
              <ZAvatar name={displayName} initials={currentUser?.initials} color={currentUser?.color} src={currentUser?.avatar} size={38} />
              {!collapsed && (
                <span className="z-user-card__info">
                  <span className="z-user-card__name">{displayName}</span>
                  <span className="z-user-card__role">{t('header.superAdmin')}</span>
                </span>
              )}
            </button>
          </Tooltip>
        </Dropdown>
      </div>
    </div>
  );
};
