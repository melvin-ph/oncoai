import React, { useState } from 'react';
import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react';

interface ImageViewerProps {
  title: string;
  imageSrc: string | null;
  alt: string;
  onFullscreen: (src: string, title: string) => void;
  emptyPlaceholderText?: string;
  badgeTag?: string;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({
  title,
  imageSrc,
  alt,
  onFullscreen,
  emptyPlaceholderText = 'Awaiting CT Analysis...',
  badgeTag
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.25, 3.5));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => {
      const next = Math.max(prev - 0.25, 1);
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  };

  const handleReset = () => {
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoomLevel > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="onco-panel-card image-panel">
      {/* Panel Header */}
      <div className="panel-header">
        <div className="panel-title-group">
          <h3 className="panel-title">{title}</h3>
          {badgeTag && <span className="panel-badge-tag">{badgeTag}</span>}
        </div>
        {zoomLevel > 1 && (
          <span className="zoom-indicator-pill">{(zoomLevel * 100).toFixed(0)}%</span>
        )}
      </div>

      {/* Image Canvas Box */}
      <div
        className={`image-viewport-box ${zoomLevel > 1 ? 'is-zoomed' : ''} ${isDragging ? 'is-dragging' : ''}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {imageSrc ? (
          <div
            className="image-transform-container"
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${zoomLevel})`,
              transition: isDragging ? 'none' : 'transform 150ms ease-out'
            }}
          >
            <img
              src={imageSrc}
              alt={alt}
              className="medical-ct-image"
              draggable={false}
            />
          </div>
        ) : (
          <div className="image-empty-placeholder">
            <div className="empty-grid-pattern" />
            <span className="empty-text">{emptyPlaceholderText}</span>
          </div>
        )}
      </div>

      {/* Interactive Controls Bar */}
      <div className="panel-controls-bar">
        <div className="controls-group">
          <button
            type="button"
            className="control-btn"
            onClick={handleZoomIn}
            disabled={!imageSrc || zoomLevel >= 3.5}
            title="Zoom In"
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            className="control-btn"
            onClick={handleZoomOut}
            disabled={!imageSrc || zoomLevel <= 1}
            title="Zoom Out"
          >
            <ZoomOut size={14} />
          </button>
          <button
            type="button"
            className="control-btn"
            onClick={handleReset}
            disabled={!imageSrc || zoomLevel === 1}
            title="Fit / Reset View"
          >
            <RotateCcw size={14} />
          </button>
        </div>

        <button
          type="button"
          className="control-btn-fullscreen"
          onClick={() => imageSrc && onFullscreen(imageSrc, title)}
          disabled={!imageSrc}
          title="Fullscreen Modal"
        >
          <Maximize2 size={13} />
          <span>Fullscreen</span>
        </button>
      </div>
    </div>
  );
};
