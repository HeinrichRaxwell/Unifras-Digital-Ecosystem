import sys
import os
from PIL import Image

if len(sys.argv) < 3:
    print("Usage: python resize_favicons.py <src_png> <target_dir>")
    sys.exit(1)

src = sys.argv[1]
target_dir = sys.argv[2]

os.makedirs(target_dir, exist_ok=True)
img = Image.open(src).convert("RGBA")

# 1. favicon.ico (16, 32, 48)
img.save(os.path.join(target_dir, "favicon.ico"), format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])

# 2. favicon-96x96.png
img.resize((96, 96), Image.Resampling.LANCZOS).save(os.path.join(target_dir, "favicon-96x96.png"), "PNG")

# 3. apple-touch-icon.png (180x180)
img.resize((180, 180), Image.Resampling.LANCZOS).save(os.path.join(target_dir, "apple-touch-icon.png"), "PNG")

# 4. web-app-manifest-192x192.png
img.resize((192, 192), Image.Resampling.LANCZOS).save(os.path.join(target_dir, "web-app-manifest-192x192.png"), "PNG")

# 5. web-app-manifest-512x512.png
img.resize((512, 512), Image.Resampling.LANCZOS).save(os.path.join(target_dir, "web-app-manifest-512x512.png"), "PNG")

print(f"Generated favicon assets in: {target_dir}")
