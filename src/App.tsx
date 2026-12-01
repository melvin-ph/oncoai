import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { UploadPanel } from './components/UploadPanel';
import { DemoMode } from './components/DemoMode';
import { SystemStatus } from './components/SystemStatus';
import { AnalysisWorkspace } from './components/AnalysisWorkspace';
import { ResultSummary } from './components/ResultSummary';
import { SurroundingRegionAnalysis } from './components/SurroundingRegionAnalysis';
import { TechnicalInformation } from './components/TechnicalInformation';
import { MedicalDisclaimer } from './components/MedicalDisclaimer';
import { FullscreenModal } from './components/FullscreenModal';

import {
  PredictionResult,
  SystemHealth,
  DemoSample
} from './types/prediction';
import { DEMO_SAMPLES } from './data/demoSamples';
import { checkHealth, predictCT, uploadCTImage } from './services/api';
import {
  generateSyntheticCTSlice,
  generateBinaryMaskCanvas,
  generateOverlayCanvas,
  generateSurroundingOverlayCanvas
} from './utils/ctGenerator';

export const App: React.FC = () => {
  // Mode & selection state
  const [mode, setMode] = useState<'LIVE' | 'DEMO'>('DEMO');
  const [selectedSample, setSelectedSample] = useState<DemoSample>(DEMO_SAMPLES[0]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [currentCanvas, setCurrentCanvas] = useState<HTMLCanvasElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Analysis & parameters
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [opacity, setOpacity] = useState<number>(0.45);
  const [radiusPx, setRadiusPx] = useState<number>(10);

  const version = useRef(0);
  const [analysisError, setAnalysisError] = useState('');

  // System telemetry
  const [health, setHealth] = useState<SystemHealth>({
    status: 'OFFLINE',
    gpu: 'Unavailable',
    device: 'Unavailable',
    model: 'U-Net CNN',
    framework: 'PyTorch',
    version: '1.0.0'
  });

  // Modal inspection
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    imageSrc: string | null;
    title: string;
  }>({
    isOpen: false,
    imageSrc: null,
    title: ''
  });

  // Polling backend health
  const refreshHealth = useCallback(async () => {
    try {
      const h = await checkHealth();
      setHealth(h);
    } catch {
      // Ignore error
    }
  }, []);

  useEffect(() => {
    refreshHealth();
    const interval = setInterval(refreshHealth, 15000);
    return () => clearInterval(interval);
  }, [refreshHealth]);

  // Load a demo sample into canvas and preview
  const loadDemoSample = useCallback((sample: DemoSample, autoAnalyze: boolean = true) => {
    setMode('DEMO');
    setSelectedSample(sample);
    setRadiusPx(sample.defaultRadius);

    const ctCanvas = generateSyntheticCTSlice({
      noduleCenter: sample.noduleCenter,
      hasNodule: sample.hasNodule
    });
    setCurrentCanvas(ctCanvas);
    setPreviewUrl(ctCanvas.toDataURL('image/png'));
    setUploadedFile(null);

    if (autoAnalyze) {
      runInference(ctCanvas, sample.defaultRadius, opacity, sample);
    }
  }, [opacity]);

  // Run inference
  const runInference = async (
    canvasOrFile: HTMLCanvasElement | File,
    radius: number,
    op: number,
    sampleRef?: DemoSample
  ) => {
    const request = ++version.current;
    setResult(null);
    setAnalysisError('');
    setIsLoading(true);
    try {
      const res = await predictCT(canvasOrFile, radius, op, sampleRef);
      if (request === version.current) setResult(res);
    } catch (err) {
      if (request === version.current) setAnalysisError('Analysis unavailable. Check the service and model checkpoint.');
    } finally {
      if (request === version.current) setIsLoading(false);
    }
  };

  // Initial load with Sample 1 demo pre-loaded
  useEffect(() => {
    loadDemoSample(DEMO_SAMPLES[0], true);
  }, []);

  // Handle uploaded file
  const handleFileSelect = async (file: File) => {
    handleClearFile();
    const request = version.current;
    try {
      const { canvas, dataUrl } = await uploadCTImage(file);
      if (request !== version.current) return;
      setUploadedFile(file);
      setCurrentCanvas(canvas);
      setPreviewUrl(dataUrl);
      setMode('LIVE');
    } catch (e) {
      if (request === version.current) setAnalysisError('Could not read this image.');
    }
  };

  const handleClearFile = () => {
    version.current++;
    setIsLoading(false);
    setAnalysisError('');
    setUploadedFile(null);
    setPreviewUrl(null);
    setCurrentCanvas(null);
    setResult(null);
  };

  // Trigger analysis from Analyze button
  const handleAnalyzeClick = () => {
    if (uploadedFile) {
      runInference(uploadedFile, radiusPx, opacity);
    } else if (currentCanvas) {
      runInference(currentCanvas, radiusPx, opacity, selectedSample);
    }
  };

  // Handle opacity change
  const handleOpacityChange = (newOpacity: number) => {
    setOpacity(newOpacity);
    if (!currentCanvas || !result?.is_mock) return;

    // Recalculate overlay client-side smoothly
    const sample = mode === 'DEMO' ? selectedSample : undefined;
    const hasNodule = result.prediction.has_nodule;
    const center = sample ? sample.noduleCenter : { x: 38, y: 56, r: 7.2 };

    const maskCanvas = generateBinaryMaskCanvas(128, center, hasNodule);
    const newOverlay = generateOverlayCanvas(currentCanvas, maskCanvas, newOpacity, 128);
    const newSurrounding = generateSurroundingOverlayCanvas(
      currentCanvas,
      center,
      hasNodule,
      radiusPx,
      newOpacity,
      128
    );

    setResult((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        images: {
          ...prev.images,
          overlay: newOverlay.toDataURL('image/png'),
          surrounding_overlay: newSurrounding.toDataURL('image/png')
        }
      };
    });
  };

  // Handle surrounding radius slider change
  const handleRadiusChange = (newRadius: number) => {
    setRadiusPx(newRadius);
    if (!currentCanvas || !result?.is_mock) return;

    const sample = mode === 'DEMO' ? selectedSample : undefined;
    const hasNodule = result.prediction.has_nodule;
    const center = sample ? sample.noduleCenter : { x: 38, y: 56, r: 7.2 };

    const newSurrounding = generateSurroundingOverlayCanvas(
      currentCanvas,
      center,
      hasNodule,
      newRadius,
      opacity,
      128
    );

    setResult((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        surrounding_region: prev.surrounding_region
          ? { ...prev.surrounding_region, radius_px: newRadius }
          : undefined,
        images: {
          ...prev.images,
          surrounding_overlay: newSurrounding.toDataURL('image/png')
        }
      };
    });
  };

  // Fullscreen modal handler
  const handleOpenFullscreen = (src: string, title: string) => {
    setModalState({
      isOpen: true,
      imageSrc: src,
      title
    });
  };

  const handleCloseModal = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <div className="onco-app">
      {/* 1. Header with branding and live status telemetry */}
      <Header health={health} onRefreshHealth={refreshHealth} />

      {/* 2. Main Two-Column Workstation Layout */}
      <main className="onco-main-container">
        {/* LEFT SIDEBAR (285–310px) */}
        <aside className="onco-sidebar">
          {/* Card 1: Upload CT Slice */}
          <UploadPanel
            selectedFile={uploadedFile}
            previewUrl={previewUrl}
            onFileSelect={handleFileSelect}
            onClearFile={handleClearFile}
            onAnalyze={handleAnalyzeClick}
            isLoading={isLoading}
            canAnalyze={Boolean(previewUrl || currentCanvas)}
          />

          {/* Demo Mode Toggle & Sample Grid */}
          <DemoMode
            mode={mode}
            onModeChange={(m) => {
              handleClearFile();
              setMode(m);
              if (m === 'DEMO') {
                loadDemoSample(selectedSample, true);
              }
            }}
            selectedSampleId={selectedSample?.id || null}
            onSelectSample={(s) => loadDemoSample(s, true)}
          />

          {/* System Telemetry Card */}
          <SystemStatus health={health} isMockActive={result?.is_mock} />
        </aside>

        {/* RIGHT MAIN WORKSPACE */}
        <section className="onco-workspace">
          {analysisError && <p role="alert">{analysisError}</p>}
          {result?.is_mock && <strong>Synthetic demo · illustrative values</strong>}
          {mode === 'LIVE' && <p>Choose Analyze after changing overlay settings.</p>}
          {/* 2  ANALYSIS RESULT (Three Image Panels: Original CT, Mask, Overlay) */}
          <AnalysisWorkspace
            images={result?.images || null}
            opacity={opacity}
            onOpacityChange={handleOpacityChange}
            onFullscreen={handleOpenFullscreen}
            isLoading={isLoading}
          />

          {/* 3  RESULT SUMMARY (Status Banner, 4 Metric Cards, Output File Downloads) */}
          <ResultSummary
            result={result}
            isLoading={isLoading}
            patientId={mode === 'DEMO' ? selectedSample.patientId : 'PATIENT-CT'}
          />

          {/* 4  SURROUNDING LUNG REGION ANALYSIS (Perilesional Ring, Radius Control, 4-Layer Visualization) */}
          <SurroundingRegionAnalysis
            result={result}
            radiusPx={radiusPx}
            onRadiusChange={handleRadiusChange}
            onFullscreen={handleOpenFullscreen}
          />

          {/* 5  TECHNICAL INFORMATION (Compact Hardware & PyTorch Model Specs) */}
          <TechnicalInformation />
        </section>
      </main>

      {/* 6. Persistent Medical Disclaimer Footer */}
      <MedicalDisclaimer />

      {/* Fullscreen Inspection Modal */}
      <FullscreenModal
        isOpen={modalState.isOpen}
        imageSrc={modalState.imageSrc}
        title={modalState.title}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default App;
