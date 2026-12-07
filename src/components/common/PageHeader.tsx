import React from 'react';

export interface PageHeaderStat {
  label: string;
  value: React.ReactNode;
  variant?: 'default' | 'green' | 'red' | 'amber';
}

interface PageHeaderProps {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  stats?: PageHeaderStat[];
}

export const PageHeader: React.FC<PageHeaderProps> = ({ icon, title, subtitle, actions, stats }) => {
  return (
    <div className="admin-page-header">
      <div className="admin-page-header__top">
        <div className="admin-page-header__info">
          {icon && <div className="admin-page-header__icon">{icon}</div>}
          <div>
            <h1 className="admin-page-header__title">{title}</h1>
            {subtitle && <p className="admin-page-header__subtitle">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="admin-page-header__actions">{actions}</div>}
      </div>

      {stats && stats.length > 0 && (
        <div
          className="admin-page-header__stats"
          style={{ '--stat-count': stats.length } as React.CSSProperties}
        >
          {stats.map((stat, i) => (
            <div className="admin-page-header__stat" key={i}>
              <div
                className={`admin-page-header__stat-value${
                  stat.variant && stat.variant !== 'default' ? ` admin-page-header__stat-value--${stat.variant}` : ''
                }`}
              >
                {stat.value}
              </div>
              <div className="admin-page-header__stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
