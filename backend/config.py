from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "assets" / "fonts"
OUTPUT = ROOT / "output"
MAX_BYTES = 25 * 1024 * 1024
MAX_PIXELS = 40_000_000
MAX_FILES = 50
KEEP_SECONDS = 3600
ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]
