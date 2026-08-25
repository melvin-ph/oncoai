# 🩺 ONCO AI — AI-Assisted Pulmonary Nodule Localization

> **Enterprise-Grade AI Workstation for Pulmonary Nodule Localization & Perilesional Region Analysis**

![ONCO AI Banner](https://img.shields.io/badge/ONCO_AI-v1.0.0-EF2B2B?style=for-the-badge&logo=medscape&logoColor=white)
![Model](https://img.shields.io/badge/Model-PyTorch_U--Net-0052CC?style=for-the-badge&logo=pytorch)
![Architecture](https://img.shields.io/badge/Input-128x128_Grayscale-22C55E?style=for-the-badge)
![Compliance](https://img.shields.io/badge/Status-Research_Prototype-F59E0B?style=for-the-badge)

---

## 📋 Overview

**ONCO AI** is a specialized medical AI workstation engineered for radiologists, oncologists, and healthcare AI researchers. Designed with a dark clinical aesthetic (`#07090C`), ONCO AI integrates real-time PyTorch U-Net tensor segmentation, probability thresholding, connected-component spatial filtering, interactive 3-panel CT comparison, configurable perilesional lung region visualization, and hardware telemetry.

---

## 🌟 Key Workstation Features

### 1. 📥 CT Slice Upload & Ingestion
- **Drag-and-Drop Ingestion**: Supports PNG, JPG, and JPEG CT image slices.
- **Normalization**: Automatic 128 × 128 resolution scaling with bilinear interpolation matching model training.
- **File Previews**: Instant thumbnail rendering, file size metrics, replace/remove options.

### 2. 🧪 Selectable Demo Mode
- **Live Model Mode**: Real inference on any user-uploaded CT slice.
- **LIDC-IDRI Test Cases**: Pre-baked benchmark cases including solid pulmonary nodules, subsolid ground-glass lesions, clear lung parenchyma baselines, and juxtapleural lesions.

### 3. 🖼️ 3-Panel Aligned Analysis Workspace
- **Panel 1: Original CT (128 × 128)**: Grayscale normalized axial slice.
- **Panel 2: AI Segmentation Mask**: Binary U-Net segmentation map.
- **Panel 3: AI Overlay**: Original CT blended with clinical red/orange nodule localization.
- **Viewer Controls**: Individual Zoom In, Zoom Out, Fit/Reset, and Fullscreen Inspection Modal with instant PNG download.
- **Overlay Opacity**: Real-time slider ($0\% - 100\%$).

### 4. 📊 Result Summary & Metrics
- **Status Banners**: `SUSPICIOUS REGION LOCALIZED` vs `NO SIGNIFICANT REGION LOCALIZED`.
- **KPI Metric Cards**: Max Probability, Decision Threshold ($0.20$), Min Area Spatial Filter ($5 - 10\text{ px}$), Hardware Inference Latency.
- **Direct Exports**: Download Binary Segmentation Mask (PNG), Download AI Overlay (PNG), or inspect full JSON telemetry.

### 5. 🔬 Surrounding Lung Region Analysis (Perilesional Ring)
- **Perilesional Ring Radius**: Interactive slider ($5 - 15\text{ px}$).
- **4-Layer Visualization**: Base CT + Nodule Mask (Red) + Perilesional Ring (Cyan) + Detected Boundary Contour (White).
- **Region Assessment**: Boundary regularity, local attenuation, and confidence metrics.
- **Research Disclaimer**: Non-diagnostic perilesional visualization notice.

### 6. ⚙️ Hardware & Technical Specs Grid
- **Model**: Custom U-Net CNN (Encoder: $1 \to 32 \to 64 \to 128$, Bottleneck: $128 \to 256$, Decoder: $256 \to 128 \to 64 \to 32$, Out: $32 \to 1$).
- **Framework**: PyTorch.
- **Dataset**: LIDC-IDRI.
- **Loss / Optimizer**: Dice Loss + BCE / AdamW.
- **Hardware Acceleration**: NVIDIA CUDA / RTX A400 with CPU fallback.

---

## 📁 Repository Structure

```
oncoai/
├── backend/
│   ├── main.py             # FastAPI model server endpoints (/health, /api/analyze, /predict)
│   ├── model.py            # Custom DoubleConv & U-Net PyTorch architecture
│   ├── inference.py        # Checkpoint loader, U-Net inference, filtering, overlay builder
│   ├── preprocessing.py    # Grayscale conversion, 128x128 resize, float32 normalization
│   └── requirements.txt    # Python backend dependencies
├── src/
│   ├── components/         # Modular workstation UI components
│   │   ├── Header.tsx
│   │   ├── UploadPanel.tsx
│   │   ├── DemoMode.tsx
│   │   ├── SystemStatus.tsx
│   │   ├── AnalysisWorkspace.tsx
│   │   ├── ImageViewer.tsx
│   │   ├── ResultSummary.tsx
│   │   ├── MetricCard.tsx
│   │   ├── OutputFiles.tsx
│   │   ├── SurroundingRegionAnalysis.tsx
│   │   ├── TechnicalInformation.tsx
│   │   ├── MedicalDisclaimer.tsx
│   │   └── FullscreenModal.tsx
│   ├── config/api.ts       # Centralized API configuration
│   ├── data/demoSamples.ts # LIDC-IDRI test benchmark samples
│   ├── services/api.ts     # Client API communication layer
│   ├── types/prediction.ts # TypeScript interfaces
│   ├── utils/ctGenerator.ts# Image processing & canvas utilities
│   ├── App.tsx             # Main workstation page
│   └── index.css           # Clinical dark theme CSS design tokens
├── Dataset/                # Place onco_ai_best_unet.pth here
├── package.json
├── vite.config.ts
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Frontend Setup

```bash
# Install dependencies
npm install

# Start Vite dev server on localhost:3000
npm run dev
```

### 2. Backend Setup (FastAPI + PyTorch)

```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server on localhost:8000
python -m uvicorn backend.main:app --reload --port 8000
```

Place your trained `onco_ai_best_unet.pth` checkpoint in `Dataset/` or the project root directory.

---

## 🔒 Medical Disclaimer

> **IMPORTANT**: ONCO AI is a research prototype intended solely for demonstration and research purposes. It is **not** a certified medical diagnostic device and must not be used as a substitute for clinical evaluation by a qualified medical professional or radiologist.

---

## 👥 License

MIT License — Free for educational and clinical AI research.
