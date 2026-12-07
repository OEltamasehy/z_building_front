import React from 'react';

export interface PageHeaderStat {
  label: string;
  value: React.ReactNode;
}

interface PageHeaderProps {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  stats?: PageHeaderStat[];
}

/** Page title block: tinted icon tile, title and subtitle, actions at the end, optional stat cards below. */
export const PageHeader: React.FC<PageHeaderProps> = ({ icon, title, subtitle, actions, stats }) => (
  <div className="z-page-header">
    <div className="z-page-header__top">
      <div className="z-page-header__info">
        {icon && <div className="z-page-header__icon">{icon}</div>}
        <div style={{ minWidth: 0 }}>
          <h1 className="z-page-header__title">{title}</h1>
          {subtitle && <p className="z-page-header__subtitle">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="z-page-header__actions admin-page-header__actions">{actions}</div>}
    </div>
    {stats && stats.length > 0 && (
      <div className="z-stats">
        {stats.map((stat, i) => (
          <div className="z-stat" key={i}>
            <div className="z-stat__value">{stat.value}</div>
            <div className="z-stat__label">{stat.label}</div>
          </div>
        ))}
      </div>
    )}
  </div>
);
