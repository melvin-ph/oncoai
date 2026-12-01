"""
ONCO AI — FastAPI Model Server
AI-Assisted Pulmonary Nodule Localization & Real PyTorch U-Net Inference Engine
"""

import os
from typing import Optional
from fastapi import FastAPI, File, UploadFile, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .inference import engine

app = FastAPI(
    title="ONCO AI Model Server",
    description="Local FastAPI Inference Backend for ONCO AI Pulmonary Nodule U-Net",
    version="1.0.0"
)

# CORS configuration for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ONCO_CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(","),
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg"}
ALLOWED_CONTENT_TYPES = {"image/png", "image/jpeg", "image/jpg"}

@app.get("/")
async def root():
    return {
        "service": "ONCO AI Model Server",
        "status": "RUNNING",
        "model": "U-Net CNN (PyTorch)",
        "model_loaded": engine.model_loaded,
        "device": str(engine.device),
        "endpoints": ["/health", "/api/analyze", "/predict"]
    }

@app.get("/health")
async def health_check():
    """Health check endpoint providing hardware and model status to frontend telemetry."""
    return {
        "status": "ONLINE" if engine.model_loaded else "STANDBY",
        "gpu": engine.device_name,
        "device": "CUDA" if engine.device.type == "cuda" else "CPU",
        "model": "U-Net CNN",
        "framework": "PyTorch",
        "version": "1.0.0",
        "checkpoint": engine.checkpoint_path or "onco_ai_best_unet.pth",
        "model_loaded": engine.model_loaded,
        "load_error": engine.load_error
    }

@app.post("/api/analyze")
@app.post("/predict")
async def analyze_ct_slice(
    file: UploadFile = File(...),
    threshold: Optional[float] = Form(0.20, ge=0, le=1),
    min_area: Optional[int] = Form(5, ge=1, le=16384),
    radius_px: Optional[int] = Form(10, ge=1, le=128),
    opacity: Optional[float] = Form(0.45, ge=0, le=1)
):
    """
    Main inference endpoint:
    - Accepts multipart/form-data with CT image file (PNG, JPG, JPEG)
    - Validates file type
    - Executes real PyTorch U-Net inference
    - Applies threshold and connected-component filtering
    - Generates binary segmentation mask, overlay, and surrounding perilesional visualization
    - Returns structured analysis JSON
    """
    if not file:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No file uploaded."
        )

    # Validate file extension
    filename = file.filename or ""
    ext = os.path.splitext(filename)[1].lower()

    if ext not in ALLOWED_EXTENSIONS and file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file format '{ext}'. ONCO AI currently supports 2D grayscale CT images in PNG, JPG, or JPEG format."
        )

    try:
        contents = await file.read(8 * 1024 * 1024 + 1)
        if len(contents) > 8 * 1024 * 1024:
            raise HTTPException(413, "Maximum file size is 8 MiB.")
        if not contents or len(contents) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Empty file received. Please provide a valid CT image."
            )

        # Run real inference
        result = engine.analyze(
            image_bytes=contents,
            threshold=threshold,
            min_area=min_area,
            radius_px=radius_px,
            opacity=opacity
        )
        return JSONResponse(content=result)

    except HTTPException:
        raise
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except RuntimeError as re:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(re))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Inference failed.")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
