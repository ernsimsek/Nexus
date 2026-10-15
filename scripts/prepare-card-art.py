"""Convert source illustrations to optimized local WebP: pass a JSON manifest."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
entries = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
output = root / "public" / "art" / "cards"
output.mkdir(parents=True, exist_ok=True)
for entry in entries:
    with Image.open(entry["path"]) as source:
        image = ImageOps.exif_transpose(source).convert("RGB")
        image = ImageOps.fit(image, (512, 512), method=Image.Resampling.LANCZOS)
        target = output / f"{entry['id']}.webp"
        image.save(target, "WEBP", quality=86, method=6)
        print(f"{entry['id']}: {target.stat().st_size:,} bytes")
