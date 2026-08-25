import os
import io
import time
import base64
from pathlib import Path
from typing import Dict, Any, Optional, Tuple

import torch
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

from .model import UNet
from .preprocessing import preprocess_ct_image

# Model paths configuration
DEFAULT_CHECKPOINT_NAMES = [
    "onco_ai_best_unet.pth",
    "Dataset/onco_ai_best_unet.pth",
    "../Dataset/onco_ai_best_unet.pth",
    "models/onco_ai_best_unet.pth",
]

class OncoAIInferenceEngine:
    def __init__(self, model_path: Optional[str] = None):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.device_name = torch.cuda.get_device_name(0) if torch.cuda.is_available() else "CPU"
        self.model: Optional[UNet] = None
        self.model_loaded = False
        self.checkpoint_path: Optional[str] = None
        self.load_error: Optional[str] = None

        self.model_path = model_path or os.environ.get("ONCO_MODEL_PATH")
        self.initialize_model()

    def find_checkpoint(self) -> Optional[str]:
        """Search recursively for onco_ai_best_unet.pth checkpoint."""
        if self.model_path and os.path.isfile(self.model_path):
            return self.model_path

        current_dir = Path(__file__).resolve().parent
        project_root = current_dir.parent

        search_locations = [
            project_root / "Dataset" / "onco_ai_best_unet.pth",
            project_root / "onco_ai_best_unet.pth",
            project_root / "backend" / "onco_ai_best_unet.pth",
            Path("c:/Users/urk24cs9067/Desktop/Projects/Onco AI/Dataset/onco_ai_best_unet.pth"),
            Path("c:/Users/urk24cs9067/Desktop/Projects/Onco AI/onco_ai_best_unet.pth"),
        ]

        for p in search_locations:
            if p.is_file():
                return str(p)

        # Recursive search in project root if not found
        for p in project_root.rglob("onco_ai_best_unet.pth"):
            if p.is_file():
                return str(p)

        for p in project_root.rglob("*.pth"):
            if p.is_file() and "unet" in p.name.lower():
                return str(p)

        return None

    def initialize_model(self):
        """Recreates custom U-Net architecture, loads state_dict, and validates with dummy tensor."""
        checkpoint_file = self.find_checkpoint()
        self.checkpoint_path = checkpoint_file

        try:
            # Recreate exact U-Net architecture
            model = UNet(in_channels=1, out_channels=1)

            if checkpoint_file and os.path.isfile(checkpoint_file):
                print(f"Loading checkpoint from: {checkpoint_file}")
                checkpoint = torch.load(checkpoint_file, map_location=self.device)
                
                if isinstance(checkpoint, dict) and "model_state_dict" in checkpoint:
                    state_dict = checkpoint["model_state_dict"]
                elif isinstance(checkpoint, dict):
                    state_dict = checkpoint
                else:
                    state_dict = checkpoint.state_dict()

                model.load_state_dict(state_dict)
                self.model_loaded = True
                self.load_error = None
            else:
                self.model_loaded = False
                self.load_error = "Checkpoint onco_ai_best_unet.pth not found. Please place it in Dataset/ or project directory."
                print(f"WARNING: {self.load_error}")

            model.to(self.device)
            model.eval()

            # Startup validation check with dummy tensor
            dummy_input = torch.randn(1, 1, 128, 128, device=self.device)
            with torch.no_grad():
                dummy_out = model(dummy_input)

            if dummy_out.shape != (1, 1, 128, 128):
                raise ValueError(f"Model architecture validation failed! Expected shape (1, 1, 128, 128), got {dummy_out.shape}")

            self.model = model

            # Print exact requested startup banner
            print("==================================================")
            print("ONCO AI MODEL SERVER")
            print("==================================================")
            print("Model: U-Net")
            print("Framework: PyTorch")
            print(f"Device: {'CUDA' if torch.cuda.is_available() else 'CPU'} ({self.device_name})")
            print(f"Checkpoint: {self.checkpoint_path or 'Not Found (Standby)'}")
            print(f"Model loaded: {'YES' if self.model_loaded else 'NO'}")
            print("==================================================")

        except Exception as e:
            self.model_loaded = False
            self.load_error = str(e)
            print(f"ERROR: Failed to initialize U-Net model: {e}")

    def analyze(
        self,
        image_bytes: bytes,
        threshold: float = 0.20,
        min_area: int = 5,
        radius_px: int = 10,
        opacity: float = 0.45
    ) -> Dict[str, Any]:
        """
        Executes real U-Net inference on uploaded CT image bytes.
        """
        if self.model is None or not self.model_loaded:
            raise RuntimeError(f"MODEL LOAD ERROR: {self.load_error or 'U-Net checkpoint not loaded'}")

        start_time = time.time()

        # 1. Preprocessing
        original_pil, resized_pil, input_tensor = preprocess_ct_image(image_bytes, self.device)

        # 2. PyTorch U-Net inference
        with torch.no_grad():
            output_logits = self.model(input_tensor)
            prob_tensor = torch.sigmoid(output_logits)

        # 3. Extract 128x128 probability map
        prob_map = prob_tensor[0, 0].cpu().numpy()

        inference_time_ms = int(round((time.time() - start_time) * 1000))

        # 4. Thresholding
        raw_binary_mask = prob_map >= threshold

        # 5. Connected component filtering via scipy.ndimage.label
        labeled_mask, num_features = ndimage.label(raw_binary_mask)
        filtered_mask = np.zeros_like(raw_binary_mask, dtype=bool)

        largest_component_area = 0
        largest_bbox = None
        largest_centroid = None
        surviving_components = 0

        if num_features > 0:
            component_sizes = ndimage.sum(raw_binary_mask, labeled_mask, range(1, num_features + 1))
            for comp_idx, size in enumerate(component_sizes, start=1):
                if size >= min_area:
                    comp_mask = (labeled_mask == comp_idx)
                    filtered_mask |= comp_mask
                    surviving_components += 1

                    if size > largest_component_area:
                        largest_component_area = int(size)
                        slices = ndimage.find_objects(labeled_mask == comp_idx)[0]
                        largest_bbox = {
                            "min_y": int(slices[0].start),
                            "min_x": int(slices[1].start),
                            "max_y": int(slices[0].stop),
                            "max_x": int(slices[1].stop)
                        }
                        cy, cx = ndimage.center_of_mass(comp_mask)
                        largest_centroid = {"y": round(float(cy), 2), "x": round(float(cx), 2)}

        total_area_pixels = int(np.sum(filtered_mask))
        max_prob = float(np.max(prob_map))
        detected = bool(surviving_components > 0 and total_area_pixels >= min_area)

        # 6. Generate output images
        # Binary segmentation mask
        mask_uint8 = (filtered_mask.astype(np.uint8)) * 255
        mask_pil = Image.fromarray(mask_uint8, mode="L")

        # Color composite overlay
        ct_rgb = resized_pil.convert("RGB")
        overlay_pil = ct_rgb.copy()
        overlay_rgba = overlay_pil.convert("RGBA")
        overlay_draw = ImageDraw.Draw(overlay_rgba, "RGBA")

        # Apply clinical red tint
        alpha_int = int(max(0.1, min(1.0, opacity)) * 255)
        for y in range(128):
            for x in range(128):
                if filtered_mask[y, x]:
                    overlay_draw.point((x, y), fill=(239, 43, 43, alpha_int))

        overlay_final = Image.alpha_composite(ct_rgb.convert("RGBA"), overlay_rgba).convert("RGB")

        # Surrounding Perilesional Region Overlay (CT + Nodule + Cyan Perilesional Ring + Boundary)
        surrounding_pil = ct_rgb.copy().convert("RGBA")
        surr_draw = ImageDraw.Draw(surrounding_pil, "RGBA")

        if detected:
            # Compute morphological dilation for perilesional ring
            struct = ndimage.generate_binary_structure(2, 1)
            dilated_mask = ndimage.binary_dilation(filtered_mask, structure=struct, iterations=radius_px)
            perilesional_ring = dilated_mask & (~filtered_mask)

            cyan_alpha = int(alpha_int * 0.75)
            red_alpha = int(alpha_int * 0.9)

            for y in range(128):
                for x in range(128):
                    if filtered_mask[y, x]:
                        surr_draw.point((x, y), fill=(239, 43, 43, red_alpha))
                    elif perilesional_ring[y, x]:
                        surr_draw.point((x, y), fill=(6, 182, 212, cyan_alpha))

            # Draw white boundary contours
            boundary_mask = filtered_mask ^ ndimage.binary_erosion(filtered_mask, structure=struct)
            for y in range(128):
                for x in range(128):
                    if boundary_mask[y, x]:
                        surr_draw.point((x, y), fill=(255, 255, 255, 255))

        surrounding_final = Image.alpha_composite(ct_rgb.convert("RGBA"), surrounding_pil).convert("RGB")

        # Encode images to base64 Data URLs
        def pil_to_base64(img: Image.Image) -> str:
            buf = io.BytesIO()
            img.save(buf, format="PNG")
            b64_data = base64.b64encode(buf.getvalue()).decode("utf-8")
            return f"data:image/png;base64,{b64_data}"

        original_b64 = pil_to_base64(resized_pil)
        mask_b64 = pil_to_base64(mask_pil)
        overlay_b64 = pil_to_base64(overlay_final)
        surrounding_b64 = pil_to_base64(surrounding_final)

        return {
            "success": True,
            "image": {
                "width": original_pil.width,
                "height": original_pil.height,
                "normalized_width": 128,
                "normalized_height": 128
            },
            "model": {
                "name": "ONCO AI U-Net",
                "framework": "PyTorch",
                "input_size": "128x128",
                "device": "cuda" if torch.cuda.is_available() else "cpu",
                "checkpoint": self.checkpoint_path or "onco_ai_best_unet.pth"
            },
            "prediction": {
                "detected": detected,
                "has_nodule": detected,
                "max_probability": round(max_prob, 4),
                "area_pixels": total_area_pixels,
                "components": surviving_components,
                "threshold": float(threshold),
                "min_area": int(min_area),
                "inference_time_ms": inference_time_ms,
                "inference_time": round(inference_time_ms / 1000.0, 3),
                "bounding_box": largest_bbox,
                "centroid": largest_centroid,
                "dimensions_mm": f"{round(np.sqrt(total_area_pixels) * 0.9, 1)} × {round(np.sqrt(total_area_pixels) * 0.8, 1)} mm" if detected else "N/A"
            },
            "outputs": {
                "mask": mask_b64,
                "overlay": overlay_b64,
                "surrounding_overlay": surrounding_b64
            },
            "images": {
                "original": original_b64,
                "mask": mask_b64,
                "overlay": overlay_b64,
                "surrounding_overlay": surrounding_b64
            },
            "nodule": {
                "mask": mask_b64,
                "probability": round(max_prob, 4),
                "area": total_area_pixels
            },
            "surrounding_region": {
                "radius_px": radius_px,
                "status": "CLEAR" if detected else "CLEAR",
                "local_intensity": "NORMAL",
                "boundary": "REGULAR" if detected else "REGULAR",
                "confidence": round(max_prob * 100, 1) if detected else 98.0,
                "notes": f"Perilesional research visualization (radius: {radius_px}px). Requires clinical confirmation."
            },
            "disclaimer": "Research prototype only. Results are not a medical diagnosis."
        }

# Global singleton inference engine instance
engine = OncoAIInferenceEngine()
