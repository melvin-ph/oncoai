import React from 'react';
import { X, Download } from 'lucide-react';
import { downloadCanvasOrDataUrl } from '../utils/ctGenerator';

interface FullscreenModalProps {
  isOpen: boolean;
  imageSrc: string | null;
  title: string;
  onClose: () => void;
}

export const FullscreenModal: React.FC<FullscreenModalProps> = ({
  isOpen,
  imageSrc,
  title,
  onClose
}) => {
  if (!isOpen || !imageSrc) return null;

  return (
    <div className="onco-modal-backdrop" onClick={onClose}>
      <div className="onco-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-badge">INSPECTION VIEW</span>
            <h3 className="modal-title">{title}</h3>
          </div>
          <div className="modal-header-actions">
            <button
              type="button"
              className="modal-action-btn"
              onClick={() => downloadCanvasOrDataUrl(imageSrc, `${title.toLowerCase().replace(/\s+/g, '_')}.png`)}
              title="Download Image"
            >
              <Download size={14} />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-image-body">
          <img src={imageSrc} alt={title} className="modal-fullscreen-img" />
        </div>

        <div className="modal-footer">
          <span className="modal-footer-meta">128 × 128 Matrix • Grayscale CT / DICOM Normalized</span>
          <span className="modal-footer-hint">Press ESC or click backdrop to close</span>
        </div>
      </div>
    </div>
  );
};
