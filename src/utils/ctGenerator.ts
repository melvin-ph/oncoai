/**
 * ONCO AI - Medical Image Canvas & CT Synthesis Utilities
 * Handles 128x128 normalization, mask generation, perilesional dilation (5-15px),
 * boundary extraction, overlay compositing, and PNG exporting.
 */

export interface CTGenerationOptions {
  noduleCenter?: { x: number; y: number; r: number };
  noiseLevel?: number;
  hasNodule?: boolean;
  irregularity?: number;
}

/**
 * Generate a synthetic 128x128 axial chest CT slice canvas
 */
export function generateSyntheticCTSlice(options: CTGenerationOptions = {}): HTMLCanvasElement {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // 1. Dark background (air / scanner field)
  ctx.fillStyle = '#0a0a0f';
  ctx.fillRect(0, 0, size, size);

  // 2. Thorax body ellipse (soft tissue / skin)
  ctx.fillStyle = '#2d333b';
  ctx.beginPath();
  ctx.ellipse(64, 64, 56, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Ribcage / spine (cortical bone - bright)
  ctx.strokeStyle = '#9ca3af';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(64, 64, 52, 44, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Spine bone at posterior (bottom)
  ctx.fillStyle = '#e5e7eb';
  ctx.beginPath();
  ctx.arc(64, 102, 7, 0, Math.PI * 2);
  ctx.fill();

  // 4. Mediastinum (heart / great vessels)
  ctx.fillStyle = '#374151';
  ctx.beginPath();
  ctx.ellipse(64, 66, 16, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // 5. Left and Right Lung Cavities (air-filled: dark with pulmonary vascular markings)
  // Right lung (screen left)
  ctx.fillStyle = '#0f141c';
  ctx.beginPath();
  ctx.ellipse(40, 60, 16, 28, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Left lung (screen right)
  ctx.fillStyle = '#0f141c';
  ctx.beginPath();
  ctx.ellipse(88, 60, 16, 28, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // 6. Bronchovascular tree markings (subtle white lines inside lungs)
  ctx.strokeStyle = 'rgba(156, 163, 175, 0.35)';
  ctx.lineWidth = 1;
  
  // Right lung vessels
  ctx.beginPath();
  ctx.moveTo(50, 62);
  ctx.lineTo(34, 50);
  ctx.moveTo(50, 64);
  ctx.lineTo(32, 72);
  ctx.moveTo(34, 50);
  ctx.lineTo(26, 44);
  ctx.stroke();

  // Left lung vessels
  ctx.beginPath();
  ctx.moveTo(78, 62);
  ctx.lineTo(94, 50);
  ctx.moveTo(78, 64);
  ctx.lineTo(96, 72);
  ctx.moveTo(94, 50);
  ctx.lineTo(102, 44);
  ctx.stroke();

  // 7. Pulmonary Nodule (if present)
  if (options.hasNodule && options.noduleCenter) {
    const { x, y, r } = options.noduleCenter;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, '#f3f4f6');
    grad.addColorStop(0.7, '#d1d5db');
    grad.addColorStop(1, '#6b7280');
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    
    // Draw slightly organic nodule shape
    const numPoints = 12;
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const noise = (Math.sin(angle * 3) + Math.cos(angle * 2)) * (options.irregularity || 0.8);
      const rad = r + noise;
      const px = x + Math.cos(angle) * rad;
      const py = y + Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // 8. Subtle CT noise texture
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  const noiseAmt = options.noiseLevel ?? 8;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * noiseAmt;
    data[i] = Math.min(255, Math.max(0, data[i] + n));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  return canvas;
}

/**
 * Generate binary AI Segmentation Mask
 */
export function generateBinaryMaskCanvas(
  size: number = 128,
  noduleCenter?: { x: number; y: number; r: number },
  hasNodule: boolean = true,
  irregularity: number = 0.8
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  if (hasNodule && noduleCenter) {
    const { x, y, r } = noduleCenter;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    const numPoints = 16;
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const noise = (Math.sin(angle * 3) + Math.cos(angle * 2)) * irregularity;
      const rad = r + noise;
      const px = x + Math.cos(angle) * rad;
      const py = y + Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  return canvas;
}

/**
 * Generate AI Overlay (CT + semi-transparent Red Mask)
 */
export function generateOverlayCanvas(
  ctCanvas: HTMLCanvasElement | HTMLImageElement,
  maskCanvas: HTMLCanvasElement,
  opacity: number = 0.45,
  size: number = 128
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // 1. Draw base CT
  ctx.drawImage(ctCanvas, 0, 0, size, size);

  // 2. Read mask data and apply clinical red/orange tint
  const maskCtx = maskCanvas.getContext('2d')!;
  const maskImgData = maskCtx.getImageData(0, 0, size, size);
  const maskData = maskImgData.data;

  const overlayImgData = ctx.getImageData(0, 0, size, size);
  const outData = overlayImgData.data;

  for (let i = 0; i < maskData.length; i += 4) {
    const maskBrightness = maskData[i] / 255;
    if (maskBrightness > 0.1) {
      const alpha = maskBrightness * opacity;
      // Blend clinical red: [239, 43, 43]
      outData[i] = Math.min(255, outData[i] * (1 - alpha) + 239 * alpha);
      outData[i + 1] = Math.min(255, outData[i + 1] * (1 - alpha) + 43 * alpha);
      outData[i + 2] = Math.min(255, outData[i + 2] * (1 - alpha) + 43 * alpha);
    }
  }

  ctx.putImageData(overlayImgData, 0, 0);

  // 3. Draw subtle glowing red contour
  drawMaskContour(ctx, maskCanvas, '#ff4d4d', 1.2);

  return canvas;
}

/**
 * Generate Surrounding Perilesional Region Overlay
 * Layers:
 * 1. Base CT
 * 2. Nodule mask in RED
 * 3. Surrounding region ring (radius 5-15px) in CYAN
 * 4. Detected boundary contour in WHITE
 */
export function generateSurroundingOverlayCanvas(
  ctCanvas: HTMLCanvasElement | HTMLImageElement,
  noduleCenter?: { x: number; y: number; r: number },
  hasNodule: boolean = true,
  radiusPx: number = 10,
  opacity: number = 0.5,
  size: number = 128
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // 1. Base CT
  ctx.drawImage(ctCanvas, 0, 0, size, size);

  if (!hasNodule || !noduleCenter) {
    return canvas;
  }

  const { x, y, r } = noduleCenter;
  const outerRadius = r + radiusPx;

  // 2. Surrounding Perilesional Region (CYAN Ring: outerRadius minus inner nodule)
  ctx.save();
  ctx.fillStyle = `rgba(6, 182, 212, ${opacity * 0.45})`; // Cyan #06b6d4
  ctx.beginPath();
  ctx.arc(x, y, outerRadius, 0, Math.PI * 2);
  ctx.fill();

  // Cutout nodule center or paint over with RED
  // Draw outer cyan dotted boundary
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.85)';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 2]);
  ctx.beginPath();
  ctx.arc(x, y, outerRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 3. Nodule Region in RED
  ctx.fillStyle = `rgba(239, 43, 43, ${opacity * 0.75})`; // Red #ef2b2b
  ctx.beginPath();
  const numPoints = 16;
  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * Math.PI * 2;
    const noise = (Math.sin(angle * 3) + Math.cos(angle * 2)) * 0.8;
    const rad = r + noise;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // 4. Detected Boundary Contour in WHITE
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * Math.PI * 2;
    const noise = (Math.sin(angle * 3) + Math.cos(angle * 2)) * 0.8;
    const rad = r + noise;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
  return canvas;
}

/**
 * Helper to draw contour lines around mask
 */
function drawMaskContour(
  ctx: CanvasRenderingContext2D,
  maskCanvas: HTMLCanvasElement,
  strokeColor: string,
  lineWidth: number
) {
  const size = maskCanvas.width;
  const mCtx = maskCanvas.getContext('2d')!;
  const mData = mCtx.getImageData(0, 0, size, size).data;

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;

  // Simple edge detection
  for (let y = 1; y < size - 1; y += 2) {
    for (let x = 1; x < size - 1; x += 2) {
      const idx = (y * size + x) * 4;
      const isMask = mData[idx] > 128;
      if (isMask) {
        const isEdge =
          mData[((y - 1) * size + x) * 4] <= 128 ||
          mData[((y + 1) * size + x) * 4] <= 128 ||
          mData[(y * size + (x - 1)) * 4] <= 128 ||
          mData[(y * size + (x + 1)) * 4] <= 128;

        if (isEdge) {
          ctx.fillStyle = strokeColor;
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }
    }
  }
}

/**
 * Load an uploaded file into a 128x128 normalized canvas
 */
export function normalizeImageFileToCanvas(file: File): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 128, 128);

        // Aspect ratio contain
        const hRatio = 128 / img.width;
        const vRatio = 128 / img.height;
        const ratio = Math.min(hRatio, vRatio);
        const centerShiftX = (128 - img.width * ratio) / 2;
        const centerShiftY = (128 - img.height * ratio) / 2;

        ctx.drawImage(
          img,
          0,
          0,
          img.width,
          img.height,
          centerShiftX,
          centerShiftY,
          img.width * ratio,
          img.height * ratio
        );

        // Convert to grayscale for CT simulation if needed
        const imgData = ctx.getImageData(0, 0, 128, 128);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          d[i] = gray;
          d[i + 1] = gray;
          d[i + 2] = gray;
        }
        ctx.putImageData(imgData, 0, 0);

        resolve(canvas);
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Download a data URL or canvas as PNG
 */
export function downloadCanvasOrDataUrl(target: HTMLCanvasElement | string, filename: string) {
  const dataUrl = typeof target === 'string' ? target : target.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
