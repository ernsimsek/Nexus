"""Produce a contact sheet for visual QA; game assets remain untouched."""
import json
from pathlib import Path
from PIL import Image, ImageDraw
root = Path(__file__).resolve().parents[1]
entries = json.loads((root / 'docs/new-card-art-sources.json').read_text(encoding='utf-8'))
sheet = Image.new('RGB', (1000, 440), '#080f20')
draw = ImageDraw.Draw(sheet)
for i, entry in enumerate(entries):
    x, y = (i % 5) * 200, (i // 5) * 220
    with Image.open(root / entry['output']) as artwork:
        sheet.paste(artwork.resize((192, 192)), (x + 4, y + 4))
    draw.text((x + 6, y + 201), entry['name'], fill='white')
sheet.save(root / 'docs/screenshots/new-card-art.jpg', quality=92)
