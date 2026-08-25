import React from 'react';
import { Cpu, Layers, CheckCircle2, ChevronRight } from 'lucide-react';
import { DemoSample } from '../types/prediction';
import { DEMO_SAMPLES } from '../data/demoSamples';

interface DemoModeProps {
  mode: 'LIVE' | 'DEMO';
  onModeChange: (mode: 'LIVE' | 'DEMO') => void;
  selectedSampleId: string | null;
  onSelectSample: (sample: DemoSample) => void;
}

export const DemoMode: React.FC<DemoModeProps> = ({
  mode,
  onModeChange,
  selectedSampleId,
  onSelectSample
}) => {
  return (
    <div className="onco-card demo-card">
      <div className="section-badge-header">
        <span className="badge-number">1</span>
        <h2 className="badge-title">DEMO MODE</h2>
      </div>

      {/* Selectable Mode Toggle Cards */}
      <div className="mode-cards-grid">
        {/* Live Model Card */}
        <div
          className={`mode-option-card ${mode === 'LIVE' ? 'active' : ''}`}
          onClick={() => onModeChange('LIVE')}
        >
          <div className="mode-card-header">
            <Cpu size={15} className="mode-icon" />
            <span className="mode-title">LIVE MODEL</span>
            {mode === 'LIVE' && <CheckCircle2 size={13} className="mode-check" />}
          </div>
          <p className="mode-desc">Run inference on uploaded CT</p>
        </div>

        {/* Demo Sample Card */}
        <div
          className={`mode-option-card ${mode === 'DEMO' ? 'active' : ''}`}
          onClick={() => onModeChange('DEMO')}
        >
          <div className="mode-card-header">
            <Layers size={15} className="mode-icon" />
            <span className="mode-title">DEMO SAMPLE</span>
            {mode === 'DEMO' && <CheckCircle2 size={13} className="mode-check" />}
          </div>
          <p className="mode-desc">Use preselected test samples</p>
        </div>
      </div>

      {/* Demo Sample Grid / Selector (visible when DEMO mode active) */}
      {mode === 'DEMO' && (
        <div className="demo-samples-container">
          <div className="samples-header-label">LIDC-IDRI TEST SAMPLES:</div>
          <div className="samples-list">
            {DEMO_SAMPLES.map((sample) => {
              const isSelected = selectedSampleId === sample.id;
              return (
                <div
                  key={sample.id}
                  className={`sample-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => onSelectSample(sample)}
                >
                  <div className="sample-item-info">
                    <div className="sample-item-title">
                      <span className="sample-patient">{sample.patientId}</span>
                      <span className="sample-slice">Slice #{sample.sliceIndex}</span>
                    </div>
                    <div className="sample-item-sub">
                      {sample.hasNodule ? (
                        <span className="sample-tag positive">
                          Nodule ({sample.dimensionsMm})
                        </span>
                      ) : (
                        <span className="sample-tag negative">Clear Parenchyma</span>
                      )}
                    </div>
                  </div>
                  <ChevronRight size={14} className="sample-arrow" />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
