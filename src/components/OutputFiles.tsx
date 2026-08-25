import React from 'react';
import { Download, FileImage } from 'lucide-react';
import { downloadCanvasOrDataUrl } from '../utils/ctGenerator';

interface OutputFilesProps {
  maskUrl?: string;
  overlayUrl?: string;
  surroundingUrl?: string;
  patientId?: string;
}

export const OutputFiles: React.FC<OutputFilesProps> = ({
  maskUrl,
  overlayUrl,
  surroundingUrl,
  patientId = 'LIDC-IDRI'
}) => {
  const handleDownload = (url: string | undefined, type: string) => {
    if (!url) return;
    const filename = `onco_ai_${patientId.toLowerCase()}_${type}.png`;
    downloadCanvasOrDataUrl(url, filename);
  };

  return (
    <div className="output-files-block">
      <div className="output-header-title">OUTPUT FILES</div>

      <div className="output-cards-stack">
        {/* Segmentation Mask Download */}
        <div className={`output-item-card ${!maskUrl ? 'disabled' : ''}`}>
          <div className="output-item-left">
            <div className="output-icon-box">
              <FileImage size={15} />
            </div>
            <div className="output-item-meta">
              <span className="output-name">Segmentation Mask</span>
              <span className="output-sub">128 × 128 Binary PNG</span>
            </div>
          </div>
          <button
            type="button"
            className="download-action-btn"
            disabled={!maskUrl}
            onClick={() => handleDownload(maskUrl, 'segmentation_mask')}
            title="Download Binary Segmentation Mask"
          >
            <Download size={13} />
            <span>Download PNG</span>
          </button>
        </div>

        {/* AI Overlay Download */}
        <div className={`output-item-card ${!overlayUrl ? 'disabled' : ''}`}>
          <div className="output-item-left">
            <div className="output-icon-box red-accent">
              <FileImage size={15} />
            </div>
            <div className="output-item-meta">
              <span className="output-name">AI Overlay</span>
              <span className="output-sub">RGB Composite PNG</span>
            </div>
          </div>
          <button
            type="button"
            className="download-action-btn"
            disabled={!overlayUrl}
            onClick={() => handleDownload(overlayUrl, 'ai_overlay')}
            title="Download AI Overlay Image"
          >
            <Download size={13} />
            <span>Download PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
};
