# Multi Project – Multimedia

**Live demo:** https://multi-project-multimedia.vercel.app

A web app for trying out basic image processing operations. Upload an image, choose an operation, and see the result in the browser.

**Backend:** Python, FastAPI, OpenCV, NumPy, Matplotlib, PyWavelets
**Frontend:** React, TypeScript, Vite

## Sections

| Section | Topic | Operations |
|---|---|---|
| 04 | Digital Images | BGR image, grayscale, binary threshold, resize, rotate |
| 05 | Histograms | Matplotlib, manual, grayscale, color, masked, 16-bin, total pixel check, top half |
| 06 | Color Models | CMY, RGB to CMYK image, RGB reconstruction, single pixel RGB to CMYK |
| 07 | Image Quantization | 5, 4, 3 and 2-bit quantization, side-by-side comparison |
| 09 | Wavelet Transform | Single-level and 3-level DWT sub-bands, reconstruction, Haar 2x2 task |

## Run it locally

Developed with Python 3.14. You also need Node.js.

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

The API runs at http://127.0.0.1:8000, with interactive docs at http://127.0.0.1:8000/docs.

### Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Deployment

Both parts are hosted on Vercel as two projects: the frontend (Root Directory `frontend`) and the backend (Root Directory `backend`, FastAPI preset). `render.yaml` and the backend `Dockerfile` are alternatives for Render or Hugging Face Spaces.

### Backend on Render

1. On render.com, choose **New → Blueprint** and select this repository. Render reads `render.yaml`.
2. When asked, set `ALLOWED_ORIGINS` to the Vercel URL, for example `https://multi-project.vercel.app`.
3. After the deploy, copy the backend URL, for example `https://multi-project-api.onrender.com`.

The free plan sleeps after 15 minutes without requests, so the first request after that can take about a minute.

### Frontend on Vercel

1. On vercel.com, choose **Add New → Project** and import this repository.
2. Set **Root Directory** to `frontend`. Vercel detects Vite.
3. Add the environment variable `VITE_API_URL` with the Render backend URL, then deploy.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Status and list of sections |
| POST | `/process-image?operation=...` | Process an uploaded image and return a PNG |
| GET | `/rgb-to-cmyk?r=&g=&b=` | Convert one RGB pixel to CMYK |
| GET | `/verify-colors` | CMYK values of standard colors |
| GET | `/quantization-task` | 2-bit and 1-bit quantization of a sample array |
| GET | `/wavelet-task` | Haar wavelet of two 2x2 blocks |

## Structure

```
backend/
  main.py          API endpoints
  sessions/        Image processing code for each section
frontend/
  src/App.tsx      User interface
```
