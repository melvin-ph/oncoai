import React from 'react';
import {
  Brain,
  Code2,
  Scan,
  Grid,
  Database,
  Calculator,
  Zap,
  Cpu
} from 'lucide-react';

export const TechnicalInformation: React.FC = () => {
  const technicalSpecs = [
    {
      label: 'MODEL',
      value: 'U-Net CNN',
      icon: <Brain size={14} className="spec-icon" />
    },
    {
      label: 'FRAMEWORK',
      value: 'PyTorch',
      icon: <Code2 size={14} className="spec-icon" />
    },
    {
      label: 'TASK',
      value: 'Image Segmentation',
      icon: <Scan size={14} className="spec-icon" />
    },
    {
      label: 'INPUT',
      value: '128 × 128 Grayscale CT',
      icon: <Grid size={14} className="spec-icon" />
    },
    {
      label: 'DATASET',
      value: 'LIDC-IDRI',
      icon: <Database size={14} className="spec-icon" />
    },
    {
      label: 'LOSS FUNCTION',
      value: 'Dice Loss + BCE',
      icon: <Calculator size={14} className="spec-icon" />
    },
    {
      label: 'OPTIMIZER',
      value: 'AdamW',
      icon: <Zap size={14} className="spec-icon" />
    },
    {
      label: 'HARDWARE',
      value: 'NVIDIA RTX A400',
      icon: <Cpu size={14} className="spec-icon" />
    }
  ];

  return (
    <div className="onco-card technical-info-card">
      <div className="section-badge-header">
        <span className="badge-number">5</span>
        <h2 className="badge-title">TECHNICAL INFORMATION</h2>
      </div>

      <div className="tech-specs-grid">
        {technicalSpecs.map((spec) => (
          <div key={spec.label} className="tech-spec-item">
            <div className="spec-header">
              {spec.icon}
              <span className="spec-label">{spec.label}</span>
            </div>
            <div className="spec-value">{spec.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
