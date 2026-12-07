import React from 'react';
import { Dropdown, Menu, type MenuProps } from 'antd';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiLogOut, FiMoreVertical, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useTranslation } from '@/hooks/useTranslation';
import { useRTL } from '@/hooks/useRTL';
import { useLogout } from '@/hooks/useAuth';
import { useDisplayName } from '@/hooks/useDisplayName';
import { initialsOf } from '@/utils/initials';
import { NAV_ITEMS, NAV_SECTIONS } from './navItems';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const logout = useLogout();
  const { currentUser, displayName } = useDisplayName();

  const selectedKey =
    NAV_ITEMS.find((item) =>
      item.key === '/' ? location.pathname === '/' : location.pathname.startsWith(item.key),
    )?.key ?? '/';

  const CollapseIcon = collapsed ? (isRTL ? FiChevronLeft : FiChevronRight) : isRTL ? FiChevronRight : FiChevronLeft;

  return (
    <div className="sidebar-root">
      <Link to="/" className={`sidebar-logo${collapsed ? ' sidebar-logo--collapsed' : ''}`}>
        {collapsed ? (
          <img src="/logo.svg" alt={t('common.appName')} className="sidebar-logo__icon" />
        ) : (
          <>
            <span className="z-logo">
              <img src="/logo.svg" alt="" className="z-logo__mark" />
              <span className="z-logo__text">
                <span className="z-logo__name">{t('common.appName')}</span>
                <span className="z-logo__tagline">{t('common.tagline')}</span>
              </span>
            </span>
            <span className="sidebar-logo__badge">{t('common.adminBadge')}</span>
          </>
        )}
      </Link>

      <div className="sidebar-nav">
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={NAV_SECTIONS.flatMap<NonNullable<MenuProps['items']>[number]>((section, i) => {
            const children = NAV_ITEMS.filter((item) => item.section === section.key).map((item) => ({
              key: item.key,
              icon: item.icon,
              label: t(item.labelKey),
            }));
            // Group titles don't fit the collapsed rail — separate sections with dividers there instead.
            if (collapsed) return i === 0 ? children : [{ type: 'divider' }, ...children];
            return [
              {
                key: section.key,
                type: 'group',
                label: <div className="sidebar-section-label">{t(section.labelKey)}</div>,
                children,
              },
            ];
          })}
          onClick={({ key }) => navigate(key)}
        />
      </div>

      <div className="sidebar-footer">
        <Dropdown
          menu={{
            items: [
              {
                key: 'info',
                type: 'group',
                label: (
                  <div>
                    <p className="user-menu-info__name">{displayName}</p>
                    {currentUser?.email && <p className="user-menu-info__email">{currentUser.email}</p>}
                  </div>
                ),
              },
              { type: 'divider' },
              { key: 'logout', label: t('header.logout'), icon: <FiLogOut /> },
            ],
            onClick: ({ key }) => {
              if (key === 'logout') logout();
            },
          }}
          trigger={['click']}
          placement="topRight"
          arrow={false}
        >
          <button className="sidebar-user">
            <div className="sidebar-user__avatar">{initialsOf(displayName)}</div>
            {!collapsed && (
              <>
                <div className="sidebar-user__info">
                  <span className="sidebar-user__name">{displayName}</span>
                  <span className="sidebar-user__role">{t('header.superAdmin')}</span>
                </div>
                <FiMoreVertical size={14} className="sidebar-user__dots" />
              </>
            )}
          </button>
        </Dropdown>
      </div>

      <button
        type="button"
        className="sidebar-collapse-bar"
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? t('header.expandSidebar') : t('header.collapseSidebar')}
      >
        <CollapseIcon size={15} />
        {!collapsed && <span>{t('header.collapseSidebar')}</span>}
      </button>
    </div>
  );
};
