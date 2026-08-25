import React from 'react';
import { Activity, Cpu, Server, Wifi, WifiOff } from 'lucide-react';
import { SystemHealth } from '../types/prediction';

interface HeaderProps {
  health: SystemHealth;
  onRefreshHealth?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ health, onRefreshHealth }) => {
  const isOnline = health.status === 'ONLINE';

  return (
    <header className="onco-header">
      {/* Left Brand */}
      <div className="onco-header-left">
        <div className="onco-brand-title">
          <span className="brand-onco">ONCO</span>{' '}
          <span className="brand-ai">AI</span>
        </div>
        <div className="onco-brand-subtitle">
          AI-Assisted Pulmonary Nodule Localization
        </div>
      </div>

      {/* Center Prototype Badge */}
      <div className="onco-header-center">
        <div className="onco-prototype-box">
          <span className="proto-title">ONCO AI</span>
          <span className="proto-divider">•</span>
          <span className="proto-tag">RESEARCH PROTOTYPE</span>
        </div>
      </div>

      {/* Right Hardware & Status Info */}
      <div className="onco-header-right">
        <div className="onco-status-group">
          {/* Status Dot & Text */}
          <div
            className={`onco-status-badge ${isOnline ? 'online' : 'offline'}`}
            onClick={onRefreshHealth}
            title={isOnline ? 'FastAPI Backend Connected' : 'Running in Offline Mock Mode (Click to test backend connection)'}
          >
            <span className={`status-dot ${isOnline ? 'green' : 'amber'}`} />
            <span className="status-label">
              {isOnline ? 'AI ENGINE ONLINE' : 'AI ENGINE STANDBY'}
            </span>
          </div>

          <div className="onco-hw-divider" />

          {/* GPU & Device */}
          <div className="onco-hw-info">
            <div className="hw-row">
              <Cpu size={12} className="hw-icon" />
              <span className="hw-key">GPU:</span>
              <span className="hw-val">{health.gpu}</span>
            </div>
            <div className="hw-row">
              <Server size={12} className="hw-icon" />
              <span className="hw-key">DEVICE:</span>
              <span className="hw-val">{health.device}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
