import os
import glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

DESKTOP_DIR = "public/frames/desktop"
MOBILE_DIR = "public/frames/mobile"
SRC_MOBILE_PNG = "video2_frames_png"

os.makedirs(DESKTOP_DIR, exist_ok=True)
os.makedirs(MOBILE_DIR, exist_ok=True)

def process_mobile_frame(png_path):
    filename = os.path.basename(png_path)
    base, _ = os.path.splitext(filename)
    jpg_path = os.path.join(MOBILE_DIR, f"{base}.jpg")
    webp_path = os.path.join(MOBILE_DIR, f"{base}.webp")
    
    if not (os.path.exists(jpg_path) and os.path.exists(webp_path)):
        with Image.open(png_path) as img:
            rgb = img.convert("RGB")
            # Save optimized JPG
            rgb.save(jpg_path, "JPEG", quality=85, optimize=True)
            # Save WebP
            rgb.save(webp_path, "WEBP", quality=80, method=4)

def process_desktop_webp(jpg_path):
    base, _ = os.path.splitext(jpg_path)
    webp_path = f"{base}.webp"
    if not os.path.exists(webp_path):
        with Image.open(jpg_path) as img:
            img.save(webp_path, "WEBP", quality=80, method=4)

if __name__ == "__main__":
    print("Processing mobile frames (PNG -> JPG & WebP)...")
    mobile_pngs = sorted(glob.glob(os.path.join(SRC_MOBILE_PNG, "*.png")))
    with ThreadPoolExecutor(max_workers=8) as executor:
        list(executor.map(process_mobile_frame, mobile_pngs))
    print(f"Mobile frames done: {len(mobile_pngs)} frames.")

    print("Processing desktop frames (JPG -> WebP)...")
    desktop_jpgs = sorted(glob.glob(os.path.join(DESKTOP_DIR, "*.jpg")))
    with ThreadPoolExecutor(max_workers=8) as executor:
        list(executor.map(process_desktop_webp, desktop_jpgs))
    print(f"Desktop frames done: {len(desktop_jpgs)} frames.")

