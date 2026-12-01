# ONCO AI

Research workstation for segmenting candidate pulmonary nodules on individual exported CT slices. The browser demo runs on synthetic images. Live analysis requires a compatible trained PyTorch checkpoint supplied separately.

## Run the workstation

From the repository root, run `npm ci` and `npm run dev`. Open `http://localhost:3000`. Choose a demo sample to inspect the mask, overlay and surrounding ring.

For live uploads, start a second terminal in the same directory. The following commands use a POSIX shell.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r backend/requirements.txt
export ONCO_MODEL_PATH=/absolute/path/to/onco_ai_best_unet.pth
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

On Windows PowerShell, activate with `.venv\Scripts\Activate.ps1` and set the checkpoint with `$env:ONCO_MODEL_PATH`. Use a trusted state dictionary compatible with `backend/model.py`. The service reports standby if it cannot load weights. A live upload requires an affirmative model response.

## From pixels to a mask

| Stage | Implementation |
| --- | --- |
| Decode | Pillow reads a PNG or JPEG, converts it to 8-bit grayscale and resizes to 128 × 128. Values are divided by 255. DICOM series and Hounsfield-unit windowing are outside this pipeline. |
| Predict | Three encoder blocks with 32, 64 and 128 channels feed a 256-channel bottleneck. The decoder upsamples with transposed convolutions, concatenates skip features and emits a single logit per pixel. |
| Filter | Sigmoid probabilities are thresholded. SciPy labels connected components and removes those below the area threshold. |
| Visualize | Binary dilation around the filtered mask produces a perilesional ring. All geometry is on the resized pixel grid. The ring carries no tissue classification or physical size measurement. |

The React client lives in `src/`. `src/services/api.ts` separates demo samples from live uploads. `backend/main.py` exposes the API, `preprocessing.py` creates tensors, and `inference.py` loads the model and assembles output images.

## API and configuration

| Request | Response |
| --- | --- |
| `GET /health` | Model readiness and the selected CPU or CUDA device. Check `model_loaded` before uploading. |
| `POST /api/analyze` or `POST /predict` | Multipart `file` with optional `threshold` (0.20), `min_area` (5 pixels), `radius_px` (10) and `opacity` (0.45). Returns a mask, overlays and component statistics. |

`VITE_API_URL` selects the API origin at frontend build time. The default is `http://localhost:8000`. Set `ONCO_CORS_ORIGINS` on the API to a comma-separated list of trusted frontend origins for other deployments. The service is intended for controlled local research with de-identified images.

## Training and evaluation

`onco_ai.py` is a Colab notebook export with repeated experiment stages and external dataset paths. It describes LIDC-IDRI-derived slice images, uses at least two of four masks for the consensus target, and includes a patient-level 70/15/15 split with seed 42. An experiment uses AdamW, learning rate 0.001, weight decay 0.0001 and 20 epochs. The checkout contains neither the referenced dataset nor the trained weights.

The export includes Dice and IoU calculations, positive-slice evaluation and threshold exploration on test predictions. To report held-out performance, freeze the checkpoint and postprocessing settings on validation patients first, then evaluate once on separate patients. Report empty-mask handling, patient counts and the aggregation rule. No clinical performance estimate is established by this checkout. A peak pixel score is not a patient-level cancer probability.

## Verification and deployment

Run `npm run build` for TypeScript and the Vite build. With the backend dependencies installed, add `httpx` and run `python -m unittest -v backend.test_pipeline` from the root. The tests exercise preprocessing, tensor shape, missing-weight behavior and empty inputs. They do not evaluate trained weights.

Serve `dist/` for a browser demo. Live analysis also requires a separately hosted API with trusted weights. This prototype is for research and teaching. It cannot support diagnosis, staging or treatment decisions.

## License

The previous README named MIT. A full license text and separate terms for weights and data are absent. Confirm the intended terms with the maintainer before redistribution.
