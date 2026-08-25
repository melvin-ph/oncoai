import React from 'react';
import { Sliders } from 'lucide-react';
import { ImageViewer } from './ImageViewer';
import { PredictionImages } from '../types/prediction';

interface AnalysisWorkspaceProps {
  images: PredictionImages | null;
  opacity: number;
  onOpacityChange: (opacity: number) => void;
  onFullscreen: (src: string, title: string) => void;
  isLoading: boolean;
}

export const AnalysisWorkspace: React.FC<AnalysisWorkspaceProps> = ({
  images,
  opacity,
  onOpacityChange,
  onFullscreen,
  isLoading
}) => {
  const opacityPercent = Math.round(opacity * 100);

  return (
    <div className="onco-card analysis-workspace-card">
      {/* Workspace Header */}
      <div className="workspace-header-row">
        <div className="section-badge-header">
          <span className="badge-number">2</span>
          <h2 className="badge-title">ANALYSIS RESULT</h2>
        </div>

        {/* Top-Right Opacity Control */}
        <div className="opacity-control-container">
          <Sliders size={14} className="slider-icon" />
          <span className="slider-label">Overlay Opacity</span>
          <div className="slider-track-wrap">
            <input
              type="range"
              min="0"
              max="100"
              value={opacityPercent}
              onChange={(e) => onOpacityChange(Number(e.target.value) / 100)}
              className="red-range-slider"
              disabled={isLoading || !images}
            />
          </div>
          <span className="slider-value-badge">{opacityPercent}%</span>
        </div>
      </div>

      {/* Three Image Panels Aligned Side-by-Side */}
      <div className="three-panels-grid">
        {/* Panel 1: Original CT */}
        <ImageViewer
          title="ORIGINAL CT (128 × 128)"
          imageSrc={images?.original || null}
          alt="Original CT Slice (128x128)"
          onFullscreen={onFullscreen}
          emptyPlaceholderText={isLoading ? 'Preprocessing CT...' : 'Awaiting CT upload / selection'}
          badgeTag="AXIAL"
        />

        {/* Panel 2: AI Segmentation Mask */}
        <ImageViewer
          title="AI SEGMENTATION MASK"
          imageSrc={images?.mask || null}
          alt="Predicted Binary Mask"
          onFullscreen={onFullscreen}
          emptyPlaceholderText={isLoading ? 'Inference in progress...' : 'Awaiting model inference'}
          badgeTag="U-NET"
        />

        {/* Panel 3: AI Overlay */}
        <ImageViewer
          title="AI OVERLAY"
          imageSrc={images?.overlay || null}
          alt="CT with AI Overlay Mask"
          onFullscreen={onFullscreen}
          emptyPlaceholderText={isLoading ? 'Generating overlay...' : 'Awaiting segmentation map'}
          badgeTag="COMPOSITE"
        />
      </div>
    </div>
  );
};
