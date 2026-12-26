import json, shutil, threading, time, uuid
from pathlib import Path
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from PIL import ImageFont
import config, processor

app = FastAPI(title="StudioPro AI")
app.add_middleware(CORSMiddleware, allow_origins=config.ORIGINS, allow_methods=["*"], allow_headers=["*"])
jobs = {}

def cleanup():
    config.OUTPUT.mkdir(exist_ok=True)
    for folder in config.OUTPUT.iterdir():
        job = jobs.get(folder.name)
        if folder.is_dir() and time.time() - folder.stat().st_mtime > config.KEEP_SECONDS and (not job or job["status"] in ("done", "failed")):
            shutil.rmtree(folder, ignore_errors=True)
            jobs.pop(folder.name, None)

cleanup()

def store(upload: UploadFile, target: Path, extensions, message="قالب پرونده پشتیبانی نمی‌شود"):
    suffix = Path(upload.filename or "").suffix.lower()
    if suffix not in extensions:
        raise HTTPException(415, f"{message}: {upload.filename}")
    data = upload.file.read(config.MAX_BYTES + 1)
    if len(data) > config.MAX_BYTES:
        raise HTTPException(413, f"حجم پرونده بیش از ۲۵ مگابایت است: {upload.filename}")
    path = target.with_suffix(suffix)
    path.write_bytes(data)
    return path

IMAGES = {".jpg", ".jpeg", ".png", ".webp"}
FONT_TYPES = {".ttf", ".otf"}

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.get("/api/fonts")
def fonts():
    return sorted(p.name for p in config.FONTS.iterdir() if p.suffix.lower() in FONT_TYPES)

@app.get("/api/fonts/{name}")
def font_file(name: str):
    path = config.FONTS / Path(name).name
    if path.suffix.lower() not in FONT_TYPES or not path.is_file():
        raise HTTPException(404, "قلم پیدا نشد.")
    return FileResponse(path)

@app.post("/api/jobs")
def create_job(files: list[UploadFile] = File(...), settings: str = Form(...), logo: UploadFile = File(None), font: UploadFile = File(None)):
    try:
        options = json.loads(settings)
        assert isinstance(options, list) and len(options) == len(files) and all(isinstance(o, dict) for o in options)
    except (ValueError, AssertionError):
        raise HTTPException(422, "تنظیمات نامعتبر است.")
    if len(files) > config.MAX_FILES:
        raise HTTPException(413, "در هر نوبت حداکثر ۵۰ تصویر مجاز است.")
    cleanup()
    job_id = uuid.uuid4().hex
    outdir = config.OUTPUT / job_id
    inputs = outdir / "input"
    inputs.mkdir(parents=True)
    try:
        items = []
        for i, upload in enumerate(files):
            try:
                source = store(upload, inputs / str(i), IMAGES)
            except HTTPException as error:  # one bad file must not stop the batch
                source = ValueError(error.detail)
            items.append((source, upload.filename, options[i]))
        logo_path = store(logo, inputs / "logo", IMAGES, "قالب نشان پشتیبانی نمی‌شود") if logo else None
        if logo_path:
            try:
                processor.open_image(logo_path)
            except (OSError, ValueError):
                raise HTTPException(415, "پرونده‌ی نشان معتبر نیست.")
        font_path = store(font, inputs / "font", FONT_TYPES, "قلم باید TTF یا OTF باشد") if font else None
        if font_path:
            try:
                ImageFont.truetype(str(font_path), 20)
            except OSError:
                raise HTTPException(415, "پرونده‌ی قلم خراب یا نامعتبر است.")
    except HTTPException:
        shutil.rmtree(outdir, ignore_errors=True)
        raise
    job = jobs[job_id] = {"status": "queued", "progress": 0, "total": len(items), "files": []}

    def work():
        processor.run_batch(job, items, outdir, logo_path, font_path)
        shutil.rmtree(inputs, ignore_errors=True)

    threading.Thread(target=work, daemon=True).start()
    return {"job_id": job_id}

def get_job(job_id):
    if job_id not in jobs:
        raise HTTPException(404, "این کار پیدا نشد یا منقضی شده است.")
    return jobs[job_id]

@app.get("/api/jobs/{job_id}")
def status(job_id: str):
    return get_job(job_id)

@app.get("/api/jobs/{job_id}/files/{index}")
def result(job_id: str, index: int):
    for item in get_job(job_id)["files"]:
        if item["index"] == index and "name" in item:
            return FileResponse(config.OUTPUT / job_id / item["name"], filename=item["name"])
    raise HTTPException(404, "خروجی پیدا نشد.")

@app.get("/api/jobs/{job_id}/zip")
def archive(job_id: str):
    if get_job(job_id)["status"] != "done":
        raise HTTPException(409, "پردازش هنوز کامل نشده است.")
    return FileResponse(config.OUTPUT / job_id / "studiopro-output.zip", filename="studiopro-output.zip")
