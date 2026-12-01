import io
from typing import Tuple
from PIL import Image
import numpy as np
import torch

def preprocess_ct_image(image_bytes: bytes, device: torch.device) -> Tuple[Image.Image, Image.Image, torch.Tensor]:
    """
    Preprocesses uploaded CT slice bytes according to training pipeline:
    1. Reads image via PIL.
    2. Converts to 8-bit grayscale ('L').
    3. Keeps original PIL image for display.
    4. Resizes inference copy to 128x128 using BILINEAR interpolation.
    5. Converts to NumPy float32 and scales by /255.0.
    6. Converts to PyTorch tensor with shape [1, 1, 128, 128].
    7. Moves tensor to the target device.
    """
    # 1 & 2. Read image and convert to grayscale
    try:
        raw_pil = Image.open(io.BytesIO(image_bytes))
        if raw_pil.format not in {"PNG", "JPEG"} or raw_pil.width * raw_pil.height > 16_000_000:
            raise ValueError("Expected a PNG or JPEG image up to 16 megapixels.")
        original_gray_pil = raw_pil.convert("L")
    except Exception as e:
        raise ValueError(f"Invalid or corrupted image format: {e}")

    # 4. Resize to 128x128 using BILINEAR
    resized_pil = original_gray_pil.resize((128, 128), resample=Image.Resampling.BILINEAR)

    # 5 & 6. NumPy float32 array normalized to [0.0, 1.0]
    np_arr = np.array(resized_pil, dtype=np.float32) / 255.0

    # 7, 8, 9. Tensor shape [1, 1, 128, 128]
    tensor = torch.from_numpy(np_arr).unsqueeze(0).unsqueeze(0)

    # 10. Move to device
    tensor = tensor.to(device)

    return original_gray_pil, resized_pil, tensor
