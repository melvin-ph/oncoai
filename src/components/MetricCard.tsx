import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  variant?: 'default' | 'accent' | 'success' | 'warning';
  sublabel?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  unit,
  variant = 'default',
  sublabel
}) => {
  return (
    <div className={`metric-subcard variant-${variant}`}>
      <div className="metric-label">{label}</div>
      <div className="metric-value-row">
        <span className="metric-value">{value}</span>
        {unit && <span className="metric-unit">{unit}</span>}
      </div>
      {sublabel && <div className="metric-sublabel">{sublabel}</div>}
    </div>
  );
};
