import React from 'react';

export interface FilterPillOption {
  key: string;
  label: string;
  count?: number;
}

interface FilterPillsProps {
  options: FilterPillOption[];
  active: string;
  onChange: (key: string) => void;
}

export const FilterPills: React.FC<FilterPillsProps> = ({ options, active, onChange }) => {
  return (
    <div className="admin-toolbar__left">
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          className={`admin-pill${opt.key === active ? ' admin-pill--active' : ''}`}
          onClick={() => onChange(opt.key)}
        >
          {opt.label}
          {opt.count !== undefined && <span className="admin-pill__badge">{opt.count}</span>}
        </button>
      ))}
    </div>
  );
};
