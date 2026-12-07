import React, { useMemo, useState } from 'react';
import { Dropdown, Input, Select, AutoComplete } from 'antd';
import {
  FiMenu,
  FiSun,
  FiMoon,
  FiLogOut,
  FiChevronDown,
  FiSearch,
} from 'react-icons/fi';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLogout } from '@/hooks/useAuth';
import { useDisplayName } from '@/hooks/useDisplayName';
import { useThemeMode } from '@/hooks/useThemeMode';
import { useTranslation } from '@/hooks/useTranslation';
import { LANGUAGE_OPTIONS, type Language } from '@/localization';
import { initialsOf } from '@/utils/initials';
import { NAV_ITEMS } from './navItems';

interface HeaderProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({ collapsed, setCollapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useLogout();
  const { currentUser, displayName } = useDisplayName();
  const { isDark, toggle: toggleTheme } = useThemeMode();
  const { t, language, setLanguage } = useTranslation();
  const [searchValue, setSearchValue] = useState('');

  const navWithLabels = useMemo(() => NAV_ITEMS.map((item) => ({ ...item, label: t(item.labelKey) })), [t]);

  const pageTitle =
    navWithLabels.find((item) =>
      item.key === '/' ? location.pathname === '/' : location.pathname.startsWith(item.key),
    )?.label ?? navWithLabels[0].label;

  const searchOptions = navWithLabels.map((item) => ({ value: item.key, label: item.label }));

  const goToPage = (path: string) => {
    setSearchValue('');
    navigate(path);
  };

  return (
    <header className="app-header">
      <div className="app-header__left">
        <button
          className="header-icon-btn"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? t('header.expandSidebar') : t('header.collapseSidebar')}
        >
          <FiMenu size={18} />
        </button>
        <span className="app-header__title">{pageTitle}</span>

        <div className="header-search-wrap lg-only-hide-sm">
          <AutoComplete
            value={searchValue}
            options={searchOptions}
            onChange={setSearchValue}
            onSelect={(value) => goToPage(value)}
            filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
          >
            <Input placeholder={t('header.quickSearchPlaceholder')} prefix={<FiSearch />} allowClear />
          </AutoComplete>
        </div>
      </div>

      <div className="app-header__right">
        <Select<Language>
          value={language}
          onChange={setLanguage}
          variant="borderless"
          className="header-lang-select"
          popupMatchSelectWidth={false}
          options={LANGUAGE_OPTIONS.map((opt) => ({
            value: opt.value,
            label: (
              <span className="header-lang-option">
                <span className="header-lang-flag">{opt.flag}</span> {opt.label}
              </span>
            ),
          }))}
        />

        <button
          className="header-icon-btn"
          onClick={toggleTheme}
          title={isDark ? t('header.lightMode') : t('header.darkMode')}
        >
          {isDark ? <FiSun size={17} /> : <FiMoon size={17} />}
        </button>

        <div className="header-sep" />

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
          placement="bottomRight"
          arrow={false}
        >
          <button className="header-user-btn">
            <div className="header-user-btn__avatar">{initialsOf(displayName)}</div>
            <div className="header-user-btn__info lg-only-hide-sm">
              <span className="header-user-btn__name">{displayName}</span>
              <span className="header-user-btn__role">{t('header.superAdmin')}</span>
            </div>
            <FiChevronDown size={13} className="lg-only-hide-sm" color="var(--admin-text-tertiary)" />
          </button>
        </Dropdown>
      </div>
    </header>
  );
};
