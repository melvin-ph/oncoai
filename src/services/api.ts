import { API_BASE_URL, API_ENDPOINTS } from '../config/api';
import {
  PredictionResult,
  SystemHealth,
  DemoSample,
  SurroundingRegionData
} from '../types/prediction';
import {
  generateSyntheticCTSlice,
  generateBinaryMaskCanvas,
  generateOverlayCanvas,
  generateSurroundingOverlayCanvas,
  normalizeImageFileToCanvas
} from '../utils/ctGenerator';

/**
 * Check backend health status
 */
export async function checkHealth(): Promise<SystemHealth> {
  const start = performance.now();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const response = await fetch(API_ENDPOINTS.HEALTH, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' }
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      const latency = Math.round(performance.now() - start);
      return {
        status: data.model_loaded === true ? 'ONLINE' : 'STANDBY',
        gpu: data.gpu || 'Unavailable',
        device: data.device || 'Unavailable',
        model: data.model || 'U-Net CNN',
        framework: data.framework || 'PyTorch',
        version: data.version || '1.0.0',
        latency_ms: latency
      };
    }
  } catch {
    // Backend unreachable
  }

  return {
    status: 'OFFLINE',
    gpu: 'Unavailable',
    device: 'Unavailable',
    model: 'U-Net CNN (LIDC-IDRI)',
    framework: 'PyTorch',
    version: '1.0.0'
  };
}

/**
 * Upload CT image helper
 */
export async function uploadCTImage(file: File): Promise<{ canvas: HTMLCanvasElement; dataUrl: string }> {
  const canvas = await normalizeImageFileToCanvas(file);
  const dataUrl = canvas.toDataURL('image/png');
  return { canvas, dataUrl };
}

/**
 * Predict on CT image
 * Dispatches to FastAPI backend if available, or uses deterministic client-side mock adapter
 */
export async function predictCT(
  imageSource: File | HTMLCanvasElement,
  radiusPx: number = 10,
  opacity: number = 0.45,
  sampleRef?: DemoSample
): Promise<PredictionResult> {
  if (sampleRef) return generateClientPrediction(imageSource, radiusPx, opacity, sampleRef);
  if (!(imageSource instanceof File)) throw new Error('Select an image to analyze.');

  const form = new FormData();
  form.append('file', imageSource);
  form.append('radius_px', String(radiusPx));
  form.append('opacity', String(opacity));
  const response = await fetch(API_ENDPOINTS.ANALYZE, {
    method: 'POST', body: form, signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error(`Inference service returned HTTP ${response.status}.`);
  const data = await response.json();
  if (data.success !== true || typeof data.prediction?.has_nodule !== 'boolean' ||
      !Number.isFinite(data.prediction.max_probability) || !Number.isFinite(data.prediction.area_pixels) ||
      !data.images?.mask || !data.images?.overlay || !data.images?.original) {
    throw new Error('Incomplete inference response.');
  }
  return {
    ...data, prediction: { ...data.prediction, area_px: data.prediction.area_pixels }, is_mock: false
  };
}

/**
 * Client-Side Mock Adapter (Clearly marked as mock fallback)
 */
function generateClientPrediction(
  imageSource: File | HTMLCanvasElement,
  radiusPx: number = 10,
  opacity: number = 0.45,
  sample: DemoSample
): Promise<PredictionResult> {
  return new Promise((resolve) => {
    setTimeout(async () => {
      let ctCanvas: HTMLCanvasElement;
      if (imageSource instanceof HTMLCanvasElement) {
        ctCanvas = imageSource;
      } else {
        ctCanvas = await normalizeImageFileToCanvas(imageSource);
      }

      const maskCanvas = generateBinaryMaskCanvas(
        128,
        sample.noduleCenter,
        sample.hasNodule
      );

      const overlayCanvas = generateOverlayCanvas(ctCanvas, maskCanvas, opacity, 128);
      const surroundingCanvas = generateSurroundingOverlayCanvas(
        ctCanvas,
        sample.noduleCenter,
        sample.hasNodule,
        radiusPx,
        opacity,
        128
      );

      const originalDataUrl = ctCanvas.toDataURL('image/png');
      const maskDataUrl = maskCanvas.toDataURL('image/png');
      const overlayDataUrl = overlayCanvas.toDataURL('image/png');
      const surroundingDataUrl = surroundingCanvas.toDataURL('image/png');

      const surroundingRegion: SurroundingRegionData = {
        mask: surroundingDataUrl,
        radius_px: radiusPx,
        status: sample.hasNodule ? sample.surroundingStatus : 'CLEAR',
        local_intensity: sample.hasNodule ? sample.localIntensity : 'NORMAL',
        boundary: sample.hasNodule ? sample.boundary : 'REGULAR',
        confidence: sample.confidence,
        notes: sample.hasNodule
          ? `Perilesional ring (radius ${radiusPx}px) evaluated with local intensity analysis.`
          : 'No perilesional abnormality detected.'
      };

      resolve({
        success: true,
        prediction: {
          max_probability: sample.probability,
          threshold: sample.threshold,
          min_area: sample.minArea,
          inference_time: sample.inferenceTime,
          has_nodule: sample.hasNodule,
          area_px: sample.noduleAreaPx,
          dimensions_mm: sample.dimensionsMm
        },
        images: {
          original: originalDataUrl,
          mask: maskDataUrl,
          overlay: overlayDataUrl,
          surrounding_overlay: surroundingDataUrl
        },
        nodule: {
          mask: maskDataUrl,
          probability: sample.probability,
          area: sample.noduleAreaPx
        },
        surrounding_region: surroundingRegion,
        is_mock: true
      });
    }, 450);
  });
}
