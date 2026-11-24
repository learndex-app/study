#!/usr/bin/env python3
"""Generate editorial LearnDex blog covers from data/blog-posts.json."""
import hashlib
import json
import os
import random
import textwrap

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, "src", "data", "blog-posts.json")
FONT = "/System/Library/Fonts/Times.ttc"
W, H = 1200, 675
INK = (245, 245, 244)
AMBER = (245, 158, 11)
TOKEN_COLORS = [
    (239, 68, 68),    # negation
    (16, 185, 129),   # verb
    (245, 158, 11),   # object
    (139, 92, 246),   # modifier
    (56, 189, 248),   # subject
]


def font(size, bold=False):
    return ImageFont.truetype(FONT, size, index=1 if bold else 0)


def gradient():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    top, bottom = (21, 21, 23), (7, 7, 8)
    for y in range(H):
        t = y / (H - 1)
        color = tuple(int(top[i] * (1 - t) + bottom[i] * t) for i in range(3)) + (255,)
        draw.line([(0, y), (W, y)], fill=color)
    return img


def background(seed):
    rng = random.Random(seed)
    img = gradient()

    # Warm glow behind the headline.
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([420, 60, 1120, 620], fill=(AMBER[0], AMBER[1], AMBER[2], 42))
    img = Image.alpha_composite(img, glow.filter(ImageFilter.GaussianBlur(130)))

    # Quiet grid.
    grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(grid)
    for x in range(0, W, 75):
        draw.line([(x, 0), (x, H)], fill=(255, 255, 255, 7), width=1)
    for y in range(0, H, 75):
        draw.line([(0, y), (W, y)], fill=(255, 255, 255, 7), width=1)
    img = Image.alpha_composite(img, grid)

    # A row of colored tokens with diagram arcs — the site's core visual.
    chips = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    cd = ImageDraw.Draw(chips)
    centers = []
    widths = [180, 120, 220, 140, 200, 110]
    x = -30
    for index, width in enumerate(widths):
        color = TOKEN_COLORS[index % len(TOKEN_COLORS)]
        y = 210 + int(70 * (index % 2)) + rng.randint(-18, 18)
        height = 42
        alpha = rng.randint(24, 32)
        cd.rounded_rectangle(
            [x, y, x + width, y + height],
            radius=height // 2,
            fill=color + (alpha,),
            outline=color + (alpha + 24,),
            width=1,
        )
        centers.append((x + width / 2, y + height / 2))
        x += width + rng.randint(18, 38)

    for start, end in zip(centers, centers[1:]):
        ridge = min(start[1], end[1]) - rng.randint(45, 95)
        cd.line([start, ((start[0] + end[0]) / 2, ridge), end],
                fill=(AMBER[0], AMBER[1], AMBER[2], 26), width=2, joint="curve")
        cd.ellipse([end[0] - 3, end[1] - 3, end[0] + 3, end[1] + 3],
                   fill=(AMBER[0], AMBER[1], AMBER[2], 90))
    img = Image.alpha_composite(img, chips)

    # Large open quote and a thin brand arc in the corner.
    accent = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ad = ImageDraw.Draw(accent)
    ad.text((W - 300, 18), "“", font=font(230), fill=(255, 255, 255, 16))
    img = Image.alpha_composite(img, accent)

    # Soft scrim so the title stays readable over the tokens.
    scrim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(scrim).rounded_rectangle(
        [64, 150, W - 64, H - 120], radius=28, fill=(5, 5, 6, 92)
    )
    img = Image.alpha_composite(img, scrim.filter(ImageFilter.GaussianBlur(30)))

    # Fine grain.
    grain = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gr = ImageDraw.Draw(grain)
    for _ in range(2600):
        x, y = rng.randrange(W), rng.randrange(H)
        gr.point((x, y), fill=(255, 255, 255, rng.randint(3, 9)))
    return Image.alpha_composite(img, grain)


def cover(title, eyebrow, lang, seed):
    img = background(seed)
    d = ImageDraw.Draw(img)

    # Official LearnDex mark: matte-black tile, white LD, amber underline.
    d.rounded_rectangle([56, 52, 108, 104], radius=12, fill=(10, 10, 10),
                        outline=(70, 70, 70), width=1)
    mark_font = font(30, bold=True)
    mark_width = d.textlength("LD", font=mark_font)
    d.text((82 - mark_width / 2, 58), "LD", font=mark_font, fill=INK)
    d.rounded_rectangle([71, 91, 93, 95], radius=2, fill=AMBER)
    eyebrow_font = font(24)
    d.text((132, 64), eyebrow.upper(), font=eyebrow_font, fill=AMBER)

    # Language badge — each markdown translation gets its own cover.
    badge_font = font(18, bold=True)
    badge = lang.upper()
    badge_width = d.textlength(badge, font=badge_font)
    badge_x = 132 + d.textlength(eyebrow.upper(), font=eyebrow_font) + 14
    d.rounded_rectangle(
        [badge_x, 62, badge_x + badge_width + 18, 90], radius=14,
        fill=(30, 30, 30), outline=(110, 110, 110), width=1,
    )
    d.text((badge_x + 9, 66), badge, font=badge_font, fill=INK)
    d.line([(56, 130), (W - 56, 130)], fill=(120, 120, 120, 110), width=2)

    lines = textwrap.wrap(title, width=23)[:3]
    f = font(66 if len(lines) < 3 else 54)
    line_height = int(f.size * 1.18)
    total = line_height * len(lines)
    y = (H - total) / 2 + 6
    d.rounded_rectangle(
        [80, y - 6, 86, y + total - line_height + f.size + 6], radius=3, fill=AMBER
    )
    for line in lines:
        d.text((110, y), line, font=f, fill=INK)
        y += line_height

    # Wordmark, not an all-caps pill.
    wordmark = "LearnDex"
    word_font = font(38, bold=True)
    word_width = d.textlength(wordmark, font=word_font)
    d.text((W - 60 - word_width, H - 104), wordmark, font=word_font, fill=INK)
    d.rounded_rectangle(
        [W - 60 - word_width, H - 52, W - 60, H - 48], radius=2, fill=AMBER
    )
    return img.convert("RGB")


def main():
    with open(MANIFEST, encoding="utf-8") as handle:
        posts = json.load(handle)
    for post in posts:
        for item in post["translations"].values():
            image_path = item.get("image") or ""
            if not image_path.endswith(".webp"):
                continue
            out = os.path.join(ROOT, "public", image_path.lstrip("/"))
            os.makedirs(os.path.dirname(out), exist_ok=True)
            eyebrow = post["categories"][0] if post.get("categories") else "notes"
            seed = int.from_bytes(hashlib.sha256(item["title"].encode()).digest()[:8], "big")
            cover(item["title"], eyebrow, item["lang"], seed).save(out, "WEBP", quality=84, method=6)
            print("cover ->", out)


if __name__ == "__main__":
    main()
