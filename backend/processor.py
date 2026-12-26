"""All image transformations (Pillow). No web code here."""
import re, zipfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps, features
from config import FONTS, MAX_PIXELS

RATIOS = {"1:1": 1, "4:5": 0.8, "16:9": 16 / 9, "9:16": 9 / 16}

def num(s, key, default, lo, hi):
    try:
        value = s.get(key)
        return min(hi, max(lo, float(default if value in (None, "") else value)))
    except (TypeError, ValueError):
        return default

def open_image(path):
    try:
        img = Image.open(path)
        img.load()
    except (OSError, SyntaxError, Image.DecompressionBombError):
        raise ValueError("پرونده‌ی تصویر خراب یا نامعتبر است.")
    if img.format not in ("JPEG", "PNG", "WEBP"):
        raise ValueError("قالب تصویر پشتیبانی نمی‌شود.")
    if img.width * img.height > MAX_PIXELS:
        raise ValueError("ابعاد تصویر بیش از حد مجاز است.")
    return ImageOps.exif_transpose(img).convert("RGBA")

def resize_crop(img, s):
    w, h = int(num(s, "width", 0, 0, 12000)), int(num(s, "height", 0, 0, 12000))
    ratio = w / h if w and h else RATIOS.get(s.get("ratio"), img.width / img.height)
    base = min(img.width, img.height * ratio)
    w = w or round(h * ratio if h else base)
    h = h or round(w / ratio)
    if w * h > MAX_PIXELS:
        raise ValueError("ابعاد خروجی بیش از حد مجاز است.")
    center = (num(s, "cropX", 50, 0, 100) / 100, num(s, "cropY", 50, 0, 100) / 100)
    return ImageOps.fit(img, (max(1, w), max(1, h)), Image.LANCZOS, centering=center)

def adjust(img, s):
    alpha, rgb = img.getchannel("A"), img.convert("RGB")
    preset = s.get("preset")
    if preset == "mono":
        rgb = ImageOps.grayscale(rgb).convert("RGB")
    elif preset in ("warm", "cool"):
        gains = (1.08, 1, 0.9) if preset == "warm" else (0.92, 1, 1.08)
        rgb = Image.merge("RGB", [c.point(lambda v, g=g: min(255, round(v * g))) for c, g in zip(rgb.split(), gains)])
    elif preset == "vintage":
        sepia = ImageOps.colorize(ImageOps.grayscale(rgb), "#2b1d0e", "#fff1d6")
        rgb = Image.blend(rgb, sepia, 0.5)
    elif preset == "vivid":
        rgb = ImageEnhance.Contrast(ImageEnhance.Color(rgb).enhance(1.35)).enhance(1.1)
    for key, enhancer in (("brightness", ImageEnhance.Brightness), ("contrast", ImageEnhance.Contrast),
                          ("saturation", ImageEnhance.Color), ("sharpness", ImageEnhance.Sharpness)):
        value = num(s, key, 100, 0, 200)
        if value != 100:
            rgb = enhancer(rgb).enhance(value / 100)
    blur = num(s, "blur", 0, 0, 10)
    if blur:
        rgb = rgb.filter(ImageFilter.GaussianBlur(blur * rgb.width / 1000))
    rgb.putalpha(alpha)
    return rgb

def place(base, layer, position, opacity):
    layer.putalpha(layer.getchannel("A").point(lambda a: round(a * opacity / 100)))
    mx, my = round(base.width * 0.04), round(base.height * 0.04)
    layer.thumbnail((max(1, base.width - 2 * mx), max(1, base.height - 2 * my)))  # never clip the mark
    x = mx if "left" in position else base.width - layer.width - mx
    y = my if "top" in position else base.height - layer.height - my
    if position == "center":
        x, y = (base.width - layer.width) // 2, (base.height - layer.height) // 2
    canvas = Image.new("RGBA", base.size)
    canvas.paste(layer, (x, y))
    return Image.alpha_composite(base, canvas)

def find_font(choice, uploaded):
    if choice == "upload" and uploaded:
        return str(uploaded)
    if choice and choice != "upload":
        if not (FONTS / Path(choice).name).is_file():
            raise ValueError("قلم انتخاب‌شده در پوشه‌ی قلم‌ها پیدا نشد.")
        return str(FONTS / Path(choice).name)
    if choice == "upload":
        raise ValueError("قلم بارگذاری‌شده در دسترس نیست. دوباره آن را انتخاب کنید.")
    candidates = [FONTS / "BNazanin.ttf", Path("C:/Windows/Fonts/tahoma.ttf"), Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")]
    for path in candidates:
        if path.is_file():
            return str(path)
    raise ValueError("قلمی برای واترمارک پیدا نشد.")

def watermark(img, s, font_path):
    text = str(s.get("text", "")).strip()[:200]
    if not text:
        return img
    if not features.check("raqm"):  # join and reorder Persian letters ourselves
        import arabic_reshaper
        from bidi.algorithm import get_display
        text = get_display(arabic_reshaper.reshape(text))
    size = max(8, round(img.width * num(s, "textSize", 4, 1, 20) / 100))
    try:
        font = ImageFont.truetype(find_font(s.get("font"), font_path), size)
    except OSError:
        raise ValueError("پرونده‌ی قلم خراب یا نامعتبر است.")
    left, top, right, bottom = font.getbbox(text)
    color = str(s.get("textColor", ""))
    color = color if re.fullmatch(r"#[0-9a-fA-F]{6}", color) else "#F0F1F2"
    layer = Image.new("RGBA", (max(1, int(right - left)), max(1, int(bottom - top))))
    ImageDraw.Draw(layer).text((-left, -top), text, font=font, fill=color)
    return place(img, layer, str(s.get("textPos", "bottom-right")), num(s, "textOpacity", 80, 0, 100))

def process(source, target_stem, s, logo=None, font=None):
    img = adjust(resize_crop(open_image(source), s), s)
    if logo and s.get("logoOn", True):
        mark = open_image(logo)
        width = max(1, round(img.width * num(s, "logoSize", 18, 1, 100) / 100))
        mark = mark.resize((width, max(1, round(mark.height * width / mark.width))), Image.LANCZOS)
        img = place(img, mark, str(s.get("logoPos", "bottom-left")), num(s, "logoOpacity", 90, 0, 100))
    img = watermark(img, s, font)
    fmt = s.get("format") if s.get("format") in ("JPEG", "PNG", "WEBP") else "JPEG"
    target = Path(f"{target_stem}.{ {'JPEG': 'jpg', 'PNG': 'png', 'WEBP': 'webp'}[fmt] }")
    if fmt == "JPEG":
        flat = Image.new("RGB", img.size, "white")
        flat.paste(img, mask=img.getchannel("A"))
        img = flat
    img.save(target, fmt, **({} if fmt == "PNG" else {"quality": int(num(s, "quality", 90, 1, 100))}))
    return target, img.size

def run_batch(job, items, outdir, logo=None, font=None):
    """items: list of (input_path, original_name, settings). Updates job in place."""
    outdir = Path(outdir)
    job["status"] = "running"
    try:
        for index, (source, name, s) in enumerate(items):
            stem = re.sub(r"[^\w\-. \u200c]", "_", Path(name).stem)[:60].strip(" .") or "image"
            stem = f"{index + 1:02d}-{stem if s.get('keepName', True) else 'studiopro'}"
            try:
                if isinstance(source, Exception):
                    raise source
                path, (w, h) = process(source, outdir / stem, s, logo, font)
                job["files"].append({"index": index, "name": path.name, "width": w, "height": h})
            except Exception as error:
                message = str(error) if isinstance(error, ValueError) else "پردازش این تصویر ناموفق بود."
                job["files"].append({"index": index, "error": message})
            job["progress"] = round((index + 1) * 100 / len(items))
        done = [f["name"] for f in job["files"] if "name" in f]
        if not done:
            raise ValueError(job["files"][0]["error"])
        with zipfile.ZipFile(outdir / "studiopro-output.zip", "w") as archive:
            for name in done:
                archive.write(outdir / name, name)
        job["status"] = "done"
    except Exception as error:
        job.update(status="failed", error=str(error))
