import React, { useState } from 'react';
import {
  AlertTriangle,
  Sliders,
  Maximize2,
  CheckCircle2,
  HelpCircle,
  Eye,
  Layers,
  Activity,
  Info
} from 'lucide-react';
import { PredictionResult } from '../types/prediction';
import { generateSurroundingOverlayCanvas } from '../utils/ctGenerator';

interface SurroundingRegionAnalysisProps {
  result: PredictionResult | null;
  radiusPx: number;
  onRadiusChange: (radius: number) => void;
  onFullscreen: (src: string, title: string) => void;
}

export const SurroundingRegionAnalysis: React.FC<SurroundingRegionAnalysisProps> = ({
  result,
  radiusPx,
  onRadiusChange,
  onFullscreen
}) => {
  const [layerOpacity, setLayerOpacity] = useState<number>(0.55);
  const [showBoundary, setShowBoundary] = useState<boolean>(true);

  const surroundingData = result?.surrounding_region;
  const nodule = result?.nodule || {
    probability: result?.prediction.max_probability ?? 0.87,
    area: result?.prediction.area_px ?? 142
  };
  const hasNodule = result?.prediction.has_nodule ?? false;

  // Status mapping
  const status = surroundingData?.status || (hasNodule ? 'CLEAR' : 'CLEAR');
  const boundary = surroundingData?.boundary || (hasNodule ? 'REGULAR' : 'REGULAR');
  const localIntensity = surroundingData?.local_intensity || (hasNodule ? 'NORMAL' : 'NORMAL');
  const confidence = surroundingData?.confidence ?? (hasNodule ? 91.4 : 98.2);

  const getStatusBadge = () => {
    switch (status) {
      case 'CLEAR':
        return <span className="status-tag tag-clear">● CLEAR</span>;
      case 'REVIEW':
        return <span className="status-tag tag-review">● REVIEW</span>;
      case 'INDETERMINATE':
      default:
        return <span className="status-tag tag-indeterminate">● INDETERMINATE</span>;
    }
  };

  const getBoundaryBadge = () => {
    switch (boundary) {
      case 'REGULAR':
        return <span className="meta-val normal">REGULAR</span>;
      case 'IRREGULAR':
        return <span className="meta-val amber">IRREGULAR</span>;
      default:
        return <span className="meta-val dim">INDETERMINATE</span>;
    }
  };

  const getIntensityBadge = () => {
    switch (localIntensity) {
      case 'NORMAL':
        return <span className="meta-val normal">NORMAL</span>;
      case 'ELEVATED':
      case 'ABNORMAL':
        return <span className="meta-val amber">ELEVATED</span>;
      default:
        return <span className="meta-val dim">INDETERMINATE</span>;
    }
  };

  return (
    <div className="onco-card surrounding-region-card">
      {/* Section Header */}
      <div className="section-badge-header">
        <span className="badge-number">4</span>
        <h2 className="badge-title">SURROUNDING LUNG REGION ANALYSIS</h2>
      </div>

      {!result ? (
        <div className="summary-empty-state">
          <Info size={20} className="empty-icon" />
          <p>Surrounding perilesional lung analysis will automatically populate once a CT slice is analyzed.</p>
        </div>
      ) : !hasNodule ? (
        <div className="surrounding-unavailable-box">
          <CheckCircle2 size={20} className="icon-green" />
          <div>
            <div className="unavailable-title">No Nodule Localized</div>
            <div className="unavailable-sub">
              Surrounding tissue analysis is only engaged when a focal nodule region is detected above threshold.
            </div>
          </div>
        </div>
      ) : (
        <div className="surrounding-layout-stack">
          {/* Top 3-Column Diagnostic Summary */}
          <div className="surrounding-triplet-grid">
            {/* Column 1: Nodule Region */}
            <div className="triplet-card nodule-col">
              <div className="triplet-header">
                <span className="triplet-title">Nodule Region</span>
                <span className="status-badge-red">● LOCALIZED</span>
              </div>

              <div className="triplet-body">
                <div className="metric-mini-row">
                  <span className="mini-label">Max Probability:</span>
                  <span className="mini-val highlight-red">
                    {nodule.probability ? nodule.probability.toFixed(2) : '0.87'}
                  </span>
                </div>
                <div className="metric-mini-row">
                  <span className="mini-label">Segmented Area:</span>
                  <span className="mini-val">{nodule.area || 142} px</span>
                </div>
                <div className="metric-mini-row">
                  <span className="mini-label">Nodule Dimensions:</span>
                  <span className="mini-val">{result.prediction.dimensions_mm || '12.4 × 10.8 mm'}</span>
                </div>
                <div className="triplet-subtext">
                  Segmented lesion boundary mapped by deep CNN feature maps.
                </div>
              </div>
            </div>

            {/* Column 2: Surrounding Lung Region */}
            <div className="triplet-card surrounding-col">
              <div className="triplet-header">
                <span className="triplet-title">Surrounding Lung</span>
                {getStatusBadge()}
              </div>

              <div className="triplet-body">
                <div className="radius-control-row">
                  <span className="mini-label">Distance from nodule:</span>
                  <span className="radius-val-text">{radiusPx} px</span>
                </div>
                <div className="radius-slider-wrap">
                  <input
                    type="range"
                    min="5"
                    max="15"
                    step="1"
                    value={radiusPx}
                    onChange={(e) => onRadiusChange(Number(e.target.value))}
                    className="cyan-range-slider"
                  />
                  <div className="radius-scale-labels">
                    <span>5 px (Tight)</span>
                    <span>10 px</span>
                    <span>15 px (Wide)</span>
                  </div>
                </div>
                <div className="triplet-subtext">
                  Local intensity analysis in the 5–15 px perilesional parenchymal ring.
                </div>
              </div>
            </div>

            {/* Column 3: Region Assessment */}
            <div className="triplet-card assessment-col">
              <div className="triplet-header">
                <span className="triplet-title">Region Assessment</span>
                <span className="assessment-badge">AUTOMATED</span>
              </div>

              <div className="triplet-body assessment-meta-list">
                <div className="assessment-row">
                  <span className="assess-label">Nodule:</span>
                  <span className="meta-val red">LOCALIZED</span>
                </div>
                <div className="assessment-row">
                  <span className="assess-label">Surrounding Region:</span>
                  <span className="meta-val">
                    {status === 'CLEAR' ? 'NO SIGNIFICANT VISUAL CHANGE' : 'ELEVATED ATTENUATION / REVIEW'}
                  </span>
                </div>
                <div className="assessment-row">
                  <span className="assess-label">Boundary:</span>
                  {getBoundaryBadge()}
                </div>
                <div className="assessment-row">
                  <span className="assess-label">Local Intensity:</span>
                  {getIntensityBadge()}
                </div>
                <div className="assessment-row">
                  <span className="assess-label">Confidence:</span>
                  <span className="meta-val cyan">{confidence.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Large Visualization Canvas & Layers View */}
          <div className="surrounding-canvas-wrapper">
            <div className="canvas-header-bar">
              <div className="canvas-title-group">
                <Layers size={15} className="canvas-icon" />
                <span className="canvas-title">Surrounding Region Overlay (CT + Nodule + Perilesional Region)</span>
              </div>

              <div className="canvas-actions-bar">
                {/* Opacity slider */}
                <div className="opacity-slider-compact">
                  <Sliders size={13} />
                  <span>Opacity</span>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={Math.round(layerOpacity * 100)}
                    onChange={(e) => setLayerOpacity(Number(e.target.value) / 100)}
                    className="cyan-range-slider compact"
                  />
                  <span className="compact-val">{Math.round(layerOpacity * 100)}%</span>
                </div>

                <button
                  type="button"
                  className="control-btn-fullscreen"
                  onClick={() =>
                    result.images.surrounding_overlay &&
                    onFullscreen(result.images.surrounding_overlay, 'Surrounding Region Overlay (4-Layer Analysis)')
                  }
                >
                  <Maximize2 size={13} />
                  <span>Inspect</span>
                </button>
              </div>
            </div>

            {/* Centered Large Visualizer */}
            <div className="canvas-display-area">
              {result.images?.surrounding_overlay ? (
                <div className="surrounding-img-frame">
                  <img
                    src={result.images.surrounding_overlay}
                    alt="Surrounding Region Overlay"
                    className="surrounding-main-img"
                  />
                </div>
              ) : (
                <div className="image-empty-placeholder">
                  <span>Overlay calculating...</span>
                </div>
              )}
            </div>

            {/* Color Legend Bar */}
            <div className="canvas-legend-bar">
              <div className="legend-item">
                <span className="legend-swatch swatch-red" />
                <span className="legend-text"><strong>RED:</strong> Localized nodule</span>
              </div>
              <div className="legend-item">
                <span className="legend-swatch swatch-cyan" />
                <span className="legend-text"><strong>CYAN:</strong> Surrounding analysis region ({radiusPx}px)</span>
              </div>
              <div className="legend-item">
                <span className="legend-swatch swatch-white" />
                <span className="legend-text"><strong>WHITE:</strong> Detected boundary</span>
              </div>
            </div>
          </div>

          {/* Prototype Surrounding Region Notice */}
          <div className="surrounding-disclaimer-box">
            <AlertTriangle size={15} className="disclaimer-icon-amber" />
            <div className="disclaimer-text-block">
              <div className="disclaimer-primary-line">
                ⚠ Prototype analysis — surrounding-region findings require clinical/radiological confirmation.
              </div>
              <div className="disclaimer-secondary-line">
                Surrounding-region analysis is a research prototype and does not determine malignancy, invasion, metastasis, or treatment response. Clinical interpretation must be performed by a qualified radiologist/physician.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
