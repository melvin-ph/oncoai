import React from 'react';
import { CheckCircle2, AlertCircle, Info, ShieldAlert, Loader2 } from 'lucide-react';
import { MetricCard } from './MetricCard';
import { OutputFiles } from './OutputFiles';
import { PredictionResult } from '../types/prediction';

interface ResultSummaryProps {
  result: PredictionResult | null;
  isLoading: boolean;
  patientId?: string;
}

export const ResultSummary: React.FC<ResultSummaryProps> = ({
  result,
  isLoading,
  patientId
}) => {
  const prediction = result?.prediction;
  const hasNodule = prediction?.has_nodule ?? false;

  return (
    <div className="onco-card result-summary-card">
      {/* Header */}
      <div className="section-badge-header">
        <span className="badge-number">3</span>
        <h2 className="badge-title">RESULT SUMMARY</h2>
      </div>

      {isLoading ? (
        <div className="summary-loading-state">
          <Loader2 size={24} className="animate-spin text-red" />
          <div className="loading-text-group">
            <span className="loading-title">ANALYZING CT SLICE...</span>
            <span className="loading-sub">Running PyTorch U-Net tensor segmentation & thresholding</span>
          </div>
        </div>
      ) : result ? (
        <div className="summary-content-grid">
          {/* Left / Main Summary Block */}
          <div className="summary-main-column">
            {/* Status Banner */}
            <div className={`status-banner ${hasNodule ? 'positive' : 'negative'}`}>
              <div className="status-banner-icon">
                {hasNodule ? (
                  <CheckCircle2 size={20} className="icon-green" />
                ) : (
                  <Info size={20} className="icon-blue" />
                )}
              </div>
              <div className="status-banner-text">
                <div className="status-title">
                  {hasNodule
                    ? 'SUSPICIOUS REGION LOCALIZED'
                    : 'NO SIGNIFICANT REGION LOCALIZED'}
                </div>
                <div className="status-desc">
                  {hasNodule
                    ? 'AI has localized a suspicious pulmonary nodule region.'
                    : 'No focal pulmonary nodule identified above current detection threshold.'}
                </div>
              </div>
            </div>

            {/* 4 Metric Cards Grid */}
            <div className="metrics-four-grid">
              <MetricCard
                label="MAX PROBABILITY"
                value={prediction?.max_probability ? prediction.max_probability.toFixed(2) : '0.00'}
                variant={hasNodule ? 'accent' : 'default'}
                sublabel={hasNodule ? 'Peak voxel confidence' : 'Below cutoff'}
              />
              <MetricCard
                label="THRESHOLD"
                value={prediction?.threshold ? prediction.threshold.toFixed(2) : '0.20'}
                variant="default"
                sublabel="Binarization cutoff"
              />
              <MetricCard
                label="MIN. AREA (PX)"
                value={prediction?.min_area ?? 10}
                variant="default"
                sublabel="Spatial filter"
              />
              <MetricCard
                label="INFERENCE TIME"
                value={prediction?.inference_time ? `${prediction.inference_time.toFixed(2)} s` : '0.18 s'}
                variant="success"
                sublabel="Hardware latency"
              />
            </div>

            {/* Scientific Note */}
            <div className="summary-clinical-note">
              <Info size={13} className="note-icon" />
              <span>Note: Threshold and minimum area settings are not clinically validated.</span>
            </div>
          </div>

          {/* Right Side: Output Files */}
          <div className="summary-output-column">
            <OutputFiles
              maskUrl={result.images?.mask}
              overlayUrl={result.images?.overlay}
              surroundingUrl={result.images?.surrounding_overlay}
              patientId={patientId}
            />
          </div>
        </div>
      ) : (
        <div className="summary-empty-state">
          <Info size={20} className="empty-icon" />
          <p>Awaiting CT slice submission. Upload an image or select a demo sample to generate result metrics.</p>
        </div>
      )}
    </div>
  );
};
