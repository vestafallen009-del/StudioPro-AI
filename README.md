# StudioPro AI
React/Vite interface (frontend/) and FastAPI/Pillow engine (backend/).

## Windows
1. Install Python 3.10+ (tick "Add to PATH") and Node.js LTS.
2. Extract the ZIP, then double-click `Run-StudioPro.bat`.
3. Open http://localhost:5173

## Manual start (two VS Code terminals)
    cd backend
    python -m venv .venv
    .venv\Scripts\python.exe -m pip install -r requirements.txt
    .venv\Scripts\python.exe -m uvicorn main:app --port 8000

    cd frontend
    npm install
    npm run dev

## Font
Copy B Nazanin to `assets/fonts/BNazanin.ttf` (exact name, not included), then restart/reload.
Only TTF and OTF fonts are supported. It is used by the interface and the watermark.
Other fonts placed in that folder appear in the watermark font list. Without it, watermarks use Tahoma.

## Check your installation
Build: `cd frontend` then `npm run build`.
API: with the backend running, in another terminal:

    cd backend
    .venv\Scripts\python.exe smoke_test.py

## API
GET /api/health, /api/fonts, /api/fonts/{name} · POST /api/jobs (files[], settings = JSON list, one per file; optional logo, font)
GET /api/jobs/{id}, /api/jobs/{id}/files/{index}, /api/jobs/{id}/zip

## Limits
25 MB and 40 megapixels per image, 50 images per job. Results are deleted after about an hour
(on the next job or restart). Job status is lost if the backend restarts. Settings are not saved after page reload.
`assets/images` and `assets/logos` are empty folders for your own files.
`npm run build` output needs a server that forwards /api to the backend; for local use run `npm run dev`.
