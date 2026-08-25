import React, { useRef, useState } from 'react';
import { UploadCloud, FileImage, X, RefreshCw, ArrowRight, Loader2, Info } from 'lucide-react';

interface UploadPanelProps {
  selectedFile: File | null;
  previewUrl: string | null;
  onFileSelect: (file: File) => void;
  onClearFile: () => void;
  onAnalyze: () => void;
  isLoading: boolean;
  canAnalyze: boolean;
}

export const UploadPanel: React.FC<UploadPanelProps> = ({
  selectedFile,
  previewUrl,
  onFileSelect,
  onClearFile,
  onAnalyze,
  isLoading,
  canAnalyze
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        onFileSelect(file);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="onco-card upload-card">
      {/* Section Header with Red Numbered Circular Badge */}
      <div className="section-badge-header">
        <span className="badge-number">1</span>
        <h2 className="badge-title">UPLOAD CT SLICE</h2>
      </div>

      {/* Upload Dropzone */}
      <div
        className={`upload-dropzone ${isDragOver ? 'drag-over' : ''} ${previewUrl ? 'has-file' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !previewUrl && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg"
          className="hidden-file-input"
          onChange={handleInputChange}
        />

        {previewUrl ? (
          <div className="upload-preview-container">
            <div className="preview-image-wrapper">
              <img src={previewUrl} alt="Uploaded CT Preview" className="preview-thumbnail" />
              <div className="preview-tag">128 × 128 NORMALIZED</div>
            </div>

            <div className="preview-meta">
              <div className="meta-filename" title={selectedFile?.name || 'ct_slice.png'}>
                <FileImage size={14} className="meta-icon" />
                <span>{selectedFile?.name || 'Selected CT Slice'}</span>
              </div>
              <div className="meta-size">
                {selectedFile ? formatFileSize(selectedFile.size) : 'Loaded from sample'}
              </div>
            </div>

            <div className="preview-actions">
              <button
                type="button"
                className="action-btn replace-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                title="Replace image"
              >
                <RefreshCw size={13} />
                <span>Replace</span>
              </button>
              <button
                type="button"
                className="action-btn remove-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onClearFile();
                }}
                title="Remove image"
              >
                <X size={13} />
                <span>Remove</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="upload-empty-prompt">
            <div className="upload-icon-circle">
              <UploadCloud size={28} className="upload-icon" />
            </div>
            <p className="upload-primary-text">Drag & drop your CT image here</p>
            <span className="upload-or">or</span>
            <button
              type="button"
              className="browse-link-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              Click to browse
            </button>
            <p className="upload-formats">PNG, JPG, JPEG supported</p>
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="info-subcard">
        <Info size={14} className="info-icon" />
        <p className="info-text">
          Input resolution will be normalized to <span className="highlight">128 × 128</span>.
        </p>
      </div>

      {/* Large Red Analyze Button */}
      <button
        type="button"
        className={`analyze-button ${isLoading ? 'loading' : ''}`}
        onClick={onAnalyze}
        disabled={!canAnalyze || isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>ANALYZING CT...</span>
          </>
        ) : (
          <>
            <span>ANALYZE CT</span>
            <ArrowRight size={16} className="btn-arrow" />
          </>
        )}
      </button>
    </div>
  );
};
