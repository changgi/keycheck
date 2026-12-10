#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Keycheck 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (238, 241, 236)
CARD = (251, 252, 254)
INK = (17, 24, 32)
INK2 = (27, 37, 48)
MUT = (70, 82, 94)
FAINT = (86, 99, 112)
RULE = (203, 213, 222)
TEAL = (36, 66, 74)
TEAL_2 = (54, 88, 97)
RUST = (138, 59, 42)
GREY = (143, 162, 173)
CREAM = (221, 232, 234)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Keycheck">\n'
    '<rect width="64" height="64" rx="13" fill="#24424a"/>\n'
    '<circle cx="24" cy="24" r="9" fill="none" stroke="#dde8ea" stroke-width="4"/>\n'
    '<path d="M30 30l14 14" stroke="#dde8ea" stroke-width="4" stroke-linecap="round"/>\n'
    '<path d="M38 38l5-5M42 42l5-5" stroke="#dde8ea" stroke-width="3.4" stroke-linecap="round"/>\n'
    '<circle cx="24" cy="24" r="2.4" fill="#8a3b2a"/>\n'
    '</svg>\n'
)


def key(d, s, cx, cy, ink, accent):
    """열쇠 — 고리, 축, 이빨."""
    r = 7 * s
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=ink, width=max(2, int(3.2 * s)))
    d.line([cx + r * 0.7, cy + r * 0.7, cx + r * 2.6, cy + r * 2.6], fill=ink, width=max(2, int(3.2 * s)))
    d.line([cx + r * 1.9, cy + r * 1.9, cx + r * 2.4, cy + r * 1.4], fill=ink, width=max(2, int(2.8 * s)))
    d.line([cx + r * 2.2, cy + r * 2.2, cx + r * 2.7, cy + r * 1.7], fill=ink, width=max(2, int(2.8 * s)))
    d.ellipse([cx - 2 * s, cy - 2 * s, cx + 2 * s, cy + 2 * s], fill=accent)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=TEAL)
        key(d, s * 1.15, 26 * s, 26 * s, CREAM, RUST)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(228, 234, 229), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(228, 234, 229), width=1)
    d.rectangle([0, 0, W, 10], fill=TEAL)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=TEAL)
    key(d, 1.6, 84, 76, CREAM, RUST)
    d.text((136, 50), "Keycheck", font=serif_b(38), fill=INK)
    d.text((138, 106), "출입·열쇠·순찰 · access & keys", font=sans(17), fill=MUT)

    d.text((64, 172), "그 문,", font=serif_b(52), fill=INK)
    d.text((64, 238), "누가 열고", font=serif_b(50), fill=INK)
    d.text((64, 304), "누가 잠갔나", font=serif_b(50), fill=INK)
    d.text((64, 388), "출입자·승인·시각·열쇠·순찰·잠금·조치.", font=sans(20), fill=INK2)
    d.text((64, 422), "여덟 신호로 출입 대장을 판정합니다.", font=sans(20), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛기록관 2026년 12월 대장", font=sans_b(16), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(245, 236, 220), outline=(122, 90, 18), width=2)
    d.text((798, 200), "B", font=serif_b(40), fill=(122, 90, 18))
    d.text((866, 190), "78.2", font=serif_b(50), fill=TEAL)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    d.text((770, 288), "사건 구성", font=sans_b(13), fill=MUT)
    total = 344
    segs = [(int(total * 0.583), TEAL), (int(total * 0.167), TEAL_2), (int(total * 0.25), RUST)]
    x = 770
    for w, c in segs:
        d.rectangle([x, 310, x + w - 2, 324], fill=c)
        x += w
    for i, (lab, c) in enumerate([("출입 7", TEAL), ("열쇠 2", TEAL_2), ("순찰 3", RUST)]):
        xx = 770 + i * 86
        d.rectangle([xx, 338, xx + 10, 348], fill=c)
        d.text((xx + 16, 336), lab, font=sans(13), fill=MUT)

    d.text((770, 380), "업무시간 외 2 · 열쇠 미반납 2", font=sans_b(16), fill=RUST)
    d.text((770, 406), "잠금·봉인 이상 2 · 순찰 빈 날 3", font=sans(14), fill=MUT)
    d.text((770, 432), "사건 12건 · 지적 15건", font=sans(15), fill=MUT)
    d.text((770, 470), "전송 0 · 서버 0 · KO/EN", font=sans(14), fill=FAINT)

    d.text((64, 540), "changgi.github.io/keycheck · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
