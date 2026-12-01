import React from 'react';
import { SystemHealth } from '../types/prediction';

interface SystemStatusProps {
  health: SystemHealth;
  isMockActive?: boolean;
}

export const SystemStatus: React.FC<SystemStatusProps> = ({ health, isMockActive }) => {
  const isOnline = health.status === 'ONLINE';

  return (
    <div className="onco-card system-status-card">
      <div className="card-header-compact">
        <h3 className="compact-title">SYSTEM STATUS</h3>
      </div>

      <div className="status-rows">
        {/* Row 1: AI Engine */}
        <div className="status-row">
          <div className="status-item-left">
            <span className={`status-dot ${isOnline ? 'green' : isMockActive ? 'amber' : 'red'}`} />
            <span className="status-name">AI Engine</span>
          </div>
          <div className="status-item-right">
            <span className={`status-val-pill ${isOnline ? 'online' : 'standby'}`}>
              {isOnline ? 'ONLINE' : health.status === 'STANDBY' ? 'STANDBY' : isMockActive ? 'OFFLINE (MOCK)' : 'OFFLINE'}
            </span>
          </div>
        </div>

        {/* Row 2: Model */}
        <div className="status-row">
          <div className="status-item-left">
            <span className="status-dot green" />
            <span className="status-name">Model</span>
          </div>
          <div className="status-item-right">
            <span className="status-val-text">{health.model}</span>
          </div>
        </div>

        {/* Row 3: Framework */}
        <div className="status-row">
          <div className="status-item-left">
            <span className="status-dot green" />
            <span className="status-name">Framework</span>
          </div>
          <div className="status-item-right">
            <span className="status-val-text">PyTorch</span>
          </div>
        </div>
      </div>

      {!isOnline && (
        <div className="offline-helper-notice">
          <span className="notice-icon">ℹ</span>
          <p>
            Live analysis requires a reachable service with loaded weights. Synthetic demo samples are available locally.
          </p>
        </div>
      )}
    </div>
  );
};
