"""Build native 64px hand-held prop sprites from the approved menu icons.

The down/up anchors match the existing profile drink overlays (hand at x39).
The raised glass is rotated toward Blake's mouth; existing outfit and hand
layers remain untouched. Run from project root, requires Pillow.
"""
from pathlib import Path
from PIL import Image

assets = Path("dist/assets")
dest = assets / "characters/drink-v2"
for kind in ["owl_red", "owl_tequila_sunrise", "owl_gin_tonic", "owl_tom_collins",
             "owl_whiskey_ginger", "owl_ginger_ale", "deli_coffee", "gift-thermos", "gift-flask"]:
    prop = Image.open(assets / "items" / f"{kind}.png").convert("RGBA")
    prop = prop.crop(prop.getbbox())
    height = 19 if kind == "gift-thermos" else 15
    width = max(7, min(round(prop.width * height / prop.height), 13))
    prop = prop.resize((width, height), Image.Resampling.NEAREST)
    down = Image.new("RGBA", (64, 64))
    down.alpha_composite(prop, (39, 25))
    down.save(dest / f"drink-{kind}-down.png")
    up = Image.new("RGBA", (64, 64))
    up.alpha_composite(prop.transpose(Image.Transpose.ROTATE_90), (39, 16 - width // 2))
    up.save(dest / f"drink-{kind}-up.png")
