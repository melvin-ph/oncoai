import React from 'react';
import { AlertOctagon, ShieldAlert } from 'lucide-react';

export const MedicalDisclaimer: React.FC = () => {
  return (
    <footer className="onco-disclaimer-footer">
      <div className="disclaimer-card-full">
        <div className="disclaimer-icon-wrapper">
          <AlertOctagon size={22} className="disclaimer-icon-red" />
        </div>
        <div className="disclaimer-content">
          <p className="disclaimer-lead">
            <strong>Research prototype only.</strong> ONCO AI is intended for research and demonstration purposes and is not a medical diagnostic device.
          </p>
          <p className="disclaimer-sub">
            Results must not be used as a substitute for evaluation by a qualified medical professional.
          </p>
        </div>
        <div className="disclaimer-tag">
          <span>NON-DIAGNOSTIC</span>
        </div>
      </div>
    </footer>
  );
};
