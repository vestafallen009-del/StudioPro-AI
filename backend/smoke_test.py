"""Run while the backend is up. Checks upload, batch processing and downloads."""
import io, json, time, urllib.request, uuid, zipfile
from PIL import Image

API = "http://127.0.0.1:8000/api"
get = lambda path: urllib.request.urlopen(API + path, timeout=30).read()
png = io.BytesIO()
Image.new("RGB", (400, 300), "steelblue").save(png, "PNG")
options = {"width": 200, "format": "WEBP", "text": "آزمایش"}
boundary = uuid.uuid4().hex
body = b""
for field, name, data in [("files", "good.png", png.getvalue()), ("files", "broken.jpg", b"x"),
                          ("settings", None, json.dumps([options, options]).encode())]:
    head = f'--{boundary}\r\nContent-Disposition: form-data; name="{field}"' + (f'; filename="{name}"' if name else "")
    body += head.encode() + b"\r\n\r\n" + data + b"\r\n"
body += f"--{boundary}--\r\n".encode()
request = urllib.request.Request(API + "/jobs", body, {"Content-Type": f"multipart/form-data; boundary={boundary}"})
job = json.load(urllib.request.urlopen(request, timeout=30))["job_id"]
for _ in range(100):
    state = json.loads(get(f"/jobs/{job}"))
    if state["status"] in ("done", "failed"):
        break
    time.sleep(0.2)
assert state["status"] == "done" and "error" in state["files"][1], state
assert Image.open(io.BytesIO(get(f"/jobs/{job}/files/0"))).size == (200, 150)
assert len(zipfile.ZipFile(io.BytesIO(get(f"/jobs/{job}/zip"))).namelist()) == 1
print("OK: upload, batch with one bad file, image download and ZIP download all work.")
