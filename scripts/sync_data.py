#!/usr/bin/env python3
"""
sync_data.py — Extract, merge, deduplicate, and normalize car models &
affiliate products from Google Sheets + local X:\\FACEBOOK PROJECT2 folder.

Outputs:
  - X:\\WEBPAGE\\public\\images\\<model-slug>\\*.jpg (optimized for free web hosting)
  - X:\\WEBPAGE\\public\\data\\products.json
  - X:\\WEBPAGE\\public\\data\\stats.json

Usage:
  python scripts/sync_data.py
  python scripts/sync_data.py --skip-sheets
  python scripts/sync_data.py --source "X:\\FACEBOOK PROJECT2"
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

try:
    from PIL import Image, ImageOps
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

# ── Configuration ────────────────────────────────────────────────────────────
SHEET_ID = "1s-GiGsnQmNeZxXgJoMptqOS1X3C7K62bjL_d5A1nGCU"
DEFAULT_SOURCE = Path(r"X:\FACEBOOK PROJECT2")
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = PROJECT_ROOT / "public" / "data"
IMAGES_DIR = PROJECT_ROOT / "public" / "images"

MAX_PRODUCT_IMG_DIM = 720
MAX_COVER_IMG_DIM = 960
PRODUCT_JPEG_QUALITY = 78
COVER_JPEG_QUALITY = 80
MIN_IMAGE_BYTES = 1500
VALID_IMG_EXTS = {".jpg", ".jpeg", ".png", ".webp"}

# Canonical car model catalog
MODEL_SPECS: list[dict[str, Any]] = [
    {
        "slug": "avatr-07",
        "name": "Avatr 07",
        "brand": "Avatr",
        "category": "EV SUV",
        "folder": "Avatr 07",
        "json_files": ["avatr_07_extracomm.json"],
        "txt_file": "Avatr 07/Avatr 07.txt",
        "sheet_aliases": ["avatr 07", "avatr"],
    },
    {
        "slug": "byd-sealion-7",
        "name": "BYD Sealion 7",
        "brand": "BYD",
        "category": "EV SUV",
        "folder": "BYD Sealion 7",
        "json_files": ["sealion7_extracomm.json"],
        "txt_file": "BYD Sealion 7/BYD Sealion 7.txt",
        "sheet_aliases": ["byd sealion 7", "sealion 7", "sealion7"],
    },
    {
        "slug": "mazda-cx-6e",
        "name": "Mazda CX-6e",
        "brand": "Mazda",
        "category": "EV Sedan",
        "folder": "CX-6e",
        # Use strict CX-6e JSON (avoid cx6e_extracomm.json which has unrelated cars)
        "json_files": ["CX-6e/cx6e_strict.json"],
        "txt_file": "CX-6e/CX-6e.txt",
        "txt_preferred": True,
        "sheet_aliases": ["mazda cx-6e", "cx-6e", "cx6e"],
    },
    {
        "slug": "deepal-s05",
        "name": "Deepal S05",
        "brand": "Deepal",
        "category": "EV SUV",
        "folder": "Deepal S05",
        "json_files": ["deepal_s05_extracomm.json"],
        "txt_file": "Deepal S05/Deepal S05.txt",
        "sheet_aliases": ["deepal s05", "s05"],
    },
    {
        "slug": "deepal-s07",
        "name": "Deepal S07",
        "brand": "Deepal",
        "category": "EV SUV",
        "folder": "Deepal S07",
        "json_files": ["deepal_s07_extracomm.json"],
        "txt_file": "Deepal S07/Deepal S07.txt",
        "sheet_aliases": ["deepal s07", "s07"],
    },
    {
        "slug": "denza-d9",
        "name": "Denza D9",
        "brand": "Denza",
        "category": "EV MPV",
        "folder": "Denza D9",
        "json_files": ["denza_d9_extracomm.json"],
        "txt_file": "Denza D9/Denza D9.txt",
        "sheet_aliases": ["denza d9", "denza"],
    },
    {
        "slug": "gac-aion-v",
        "name": "GAC Aion V",
        "brand": "GAC Aion",
        "category": "EV SUV",
        "folder": "GAC Aion V",
        "json_files": ["gac_aion_v_extracomm.json"],
        "txt_file": "GAC Aion V/GAC Aion V.txt",
        "sheet_aliases": ["gac aion v", "aion v"],
    },
    {
        "slug": "geely-ex5",
        "name": "Geely EX5",
        "brand": "Geely",
        "category": "EV SUV",
        "folder": "Geely EX5",
        "json_files": [
            "geely_ex5_extracomm.json",
            "Geely EX5/geely_ex5_15_extracomm.json",
        ],
        "txt_file": "Geely EX5/Geely EX5.txt",
        "sheet_aliases": ["geely ex5", "ex5"],
    },
    {
        "slug": "kia-ev5",
        "name": "KIA EV5",
        "brand": "KIA",
        "category": "EV SUV",
        "folder": "KIA EV5",
        "json_files": ["kia_ev5_extracomm.json"],
        "txt_file": "KIA EV5/KIA EV5.txt",
        "sheet_aliases": ["kia ev5", "ev5"],
    },
    {
        "slug": "mg-im6",
        "name": "MG IM6",
        "brand": "MG",
        "category": "EV SUV",
        "folder": "MG IM6",
        "json_files": ["mg_im6_extracomm.json"],
        "txt_file": "MG IM6/MG IM6.txt",
        "sheet_aliases": ["mg im6", "im6"],
    },
    {
        "slug": "mitsubishi-xforce-hev",
        "name": "Mitsubishi XForce HEV",
        "brand": "Mitsubishi",
        "category": "HEV SUV",
        "folder": "Mitsubishi XForce HEV",
        "json_files": ["xforce_hev_extracomm.json"],
        "txt_file": "Mitsubishi XForce HEV/Mitsubishi XForce HEV.txt",
        "sheet_aliases": ["mitsubishi xforce hev", "xforce hev", "xforce"],
    },
    {
        "slug": "omoda-c5-ev",
        "name": "OMODA C5 EV",
        "brand": "OMODA",
        "category": "EV SUV",
        "folder": "OMODA C5 EV",
        "json_files": ["omoda_c5_ev_extracomm.json"],
        "txt_file": "OMODA C5 EV/OMODA C5 EV.txt",
        "sheet_aliases": ["omoda c5 ev", "omoda c5", "omoda / jaecoo", "omoda"],
    },
    {
        "slug": "tesla-model-3-y",
        "name": "Tesla Model 3 / Y",
        "brand": "Tesla",
        "category": "EV Sedan / SUV",
        "folder": "Tesla",
        "json_files": ["tesla_extracomm.json"],
        "txt_file": "Tesla/Tesla.txt",
        "sheet_aliases": ["tesla", "model 3", "model y"],
    },
    {
        "slug": "xpeng-g6",
        "name": "XPENG G6",
        "brand": "XPENG",
        "category": "EV SUV",
        "folder": "XPENG G6",
        "json_files": ["xpeng_g6_extracomm.json"],
        "txt_file": "XPENG G6/XPENG G6.txt",
        "sheet_aliases": ["xpeng g6", "xpeng"],
    },
    {
        "slug": "toyota-yaris-cross",
        "name": "Toyota Yaris Cross",
        "brand": "Toyota",
        "category": "HEV SUV",
        "folder": "Yaris Cross",
        "json_files": [
            "Yaris Cross/yaris_cross_15_extracomm.json",
            "Yaris Cross/yaris_cross_extracomm.json",
        ],
        "txt_file": "Yaris Cross/Yaris Cross.txt",
        "sheet_aliases": ["toyota yaris cross", "yaris cross"],
    },
    {
        "slug": "zeekr-7x",
        "name": "Zeekr 7X",
        "brand": "Zeekr",
        "category": "EV SUV",
        "folder": "Zeekr 7X",
        "json_files": ["zeekr_7x_extracomm.json"],
        "txt_file": "Zeekr 7X/Zeekr 7X.txt",
        "sheet_aliases": ["zeekr 7x", "zeekr"],
    },
    {
        "slug": "honda-civic",
        "name": "Honda Civic",
        "brand": "Honda",
        "category": "Sedan",
        "folder": "Honda Civic",
        "json_files": ["honda_civic_extracomm.json"],
        "txt_file": "Honda Civic/Honda Civic.txt",
        "sheet_aliases": ["honda civic", "civic"],
    },
    {
        "slug": "toyota-corolla-cross",
        "name": "Toyota Corolla Cross",
        "brand": "Toyota",
        "category": "HEV SUV",
        "folder": "Corolla Cross",
        "json_files": ["corolla_cross_extracomm.json"],
        "txt_file": "Corolla Cross/Corolla Cross.txt",
        "sheet_aliases": ["toyota corolla cross", "corolla cross"],
    },
    {
        "slug": "toyota-camry-hev",
        "name": "Toyota Camry HEV",
        "brand": "Toyota",
        "category": "HEV Sedan",
        "folder": "Toyota Camry HEV",
        "json_files": ["toyota_camry_hev_extracomm.json"],
        "txt_file": "Toyota Camry HEV/Toyota Camry HEV.txt",
        "sheet_aliases": ["toyota camry hev", "camry hev", "camry"],
    },
    {
        "slug": "toyota-hilux-travo",
        "name": "Toyota Hilux Travo",
        "brand": "Toyota",
        "category": "Pickup",
        "folder": "Toyota Hilux Travo",
        "json_files": ["toyota_hilux_travo_extracomm.json", "Toyota Hilux Travo/Toyota Hilux Travo_extracomm.json"],
        "txt_file": "Toyota Hilux Travo/Toyota Hilux Travo.txt",
        "sheet_aliases": ["toyota hilux travo", "hilux travo", "travo"],
    },
    {
        "slug": "ford-ranger-next-gen",
        "name": "Ford Ranger Next-Gen",
        "brand": "Ford",
        "category": "Pickup",
        "folder": "Ford Ranger Next-Gen",
        "json_files": ["Ford Ranger Next-Gen/Ford Ranger Next-Gen_extracomm.json"],
        "txt_file": "Ford Ranger Next-Gen/Ford Ranger Next-Gen.txt",
        "sheet_aliases": ["ford ranger next-gen", "ranger next-gen"],
    },
    {
        "slug": "ford-ranger-raptor",
        "name": "Ford Ranger Raptor",
        "brand": "Ford",
        "category": "Pickup",
        "folder": "Ford Ranger Raptor",
        "json_files": ["Ford Ranger Raptor/Ford Ranger Raptor_extracomm.json"],
        "txt_file": "Ford Ranger Raptor/Ford Ranger Raptor.txt",
        "sheet_aliases": ["ford ranger raptor", "ranger raptor", "raptor"],
    },
    {
        "slug": "geely-riddara-rd6",
        "name": "Geely Riddara RD6",
        "brand": "Geely",
        "category": "EV Pickup",
        "folder": "Geely Riddara RD6",
        "json_files": ["Geely Riddara RD6/Geely Riddara RD6_extracomm.json"],
        "txt_file": "Geely Riddara RD6/Geely Riddara RD6.txt",
        "sheet_aliases": ["geely riddara rd6", "riddara rd6", "riddara"],
    },
    {
        "slug": "isuzu-d-max",
        "name": "Isuzu D-Max",
        "brand": "Isuzu",
        "category": "Pickup",
        "folder": "Isuzu D-Max",
        "json_files": ["Isuzu D-Max/Isuzu D-Max_extracomm.json"],
        "txt_file": "Isuzu D-Max/Isuzu D-Max.txt",
        "sheet_aliases": ["isuzu d-max", "d-max", "dmax"],
    },
    {
        "slug": "mg-im5",
        "name": "MG IM5",
        "brand": "MG",
        "category": "EV Sedan",
        "folder": "MG IM5",
        "json_files": ["mg_im5_extracomm.json"],
        "txt_file": "MG IM5/MG IM5.txt",
        "sheet_aliases": ["mg im5", "im5"],
    },
    {
        "slug": "mitsubishi-triton",
        "name": "Mitsubishi Triton",
        "brand": "Mitsubishi",
        "category": "Pickup",
        "folder": "Mitsubishi Triton",
        "json_files": ["Mitsubishi Triton/Mitsubishi Triton_extracomm.json"],
        "txt_file": "Mitsubishi Triton/Mitsubishi Triton.txt",
        "sheet_aliases": ["mitsubishi triton", "triton"],
    },
    {
        "slug": "xpeng-g9l",
        "name": "XPENG G9L",
        "brand": "XPENG",
        "category": "EV SUV",
        "folder": "XPENG G9L",
        "json_files": ["xpeng_g9l_extracomm.json"],
        "txt_file": "XPENG G9L/XPENG G9L.txt",
        "sheet_aliases": ["xpeng g9l", "g9l"],
    },
    {
        "slug": "xpeng-l03",
        "name": "XPENG L03",
        "brand": "XPENG",
        "category": "EV Sedan",
        "folder": "XPENG L03",
        "json_files": ["xpeng_l03_extracomm.json"],
        "txt_file": "XPENG L03/XPENG L03.txt",
        "sheet_aliases": ["xpeng l03", "l03"],
    },
    {
        "slug": "deepal-l05",
        "name": "L05",
        "brand": "Deepal",
        "category": "EV Sedan",
        "folder": "L05",
        "json_files": ["L05_extracomm.json"],
        "txt_file": "L05/L05.txt",
        "sheet_aliases": ["l05", "deepal l05"],
    },
]

# Standalone lifestyle / accessory module folders (strict 1-to-1 with sidebar modules)
MODULE_SPECS: list[dict[str, Any]] = [
    {"module": "ev-gadgets", "slug": "ev-gadgets", "name": "EV Gadgets", "folder": "EV Gadgets"},
    {"module": "camping", "slug": "camping-outdoor", "name": "Camping & Outdoor", "folder": "Camping & Outdoor"},
    {"module": "car-care", "slug": "car-care-detailing", "name": "Car Care & Detailing", "folder": "Car Care & Detailing"},
    {"module": "smart-car", "slug": "smart-car", "name": "Smart Car", "folder": "Smart Car"},
    {"module": "road-trip", "slug": "road-trip-emergency", "name": "Road Trip & Emergency", "folder": "Road Trip & Emergency"},
    {"module": "diy-garage", "slug": "diy-garage", "name": "DIY & Garage", "folder": "DIY & Garage"},
    {"module": "pet-travel", "slug": "pet-travel", "name": "Pet Travel", "folder": "Pet Travel"},
    {"module": "family-kids", "slug": "family-kids", "name": "Family & Kids", "folder": "Family & Kids"},
    {"module": "car-lifestyle", "slug": "car-lifestyle", "name": "Car Lifestyle", "folder": "Car Lifestyle"},
    {"module": "pickup-4x4", "slug": "pickup-4x4-general", "name": "Pickup & 4x4 Universal", "folder": "Pickup & 4x4"},
]

# Normalized storefront categories
CATEGORIES: list[dict[str, str]] = [
    {"id": "floor-mat", "name": "พรมปูพื้น & ถาดท้าย", "icon": "layers"},
    {"id": "screen-film", "name": "ฟิล์มกันรอย & หน้าจอ", "icon": "shield"},
    {"id": "organizer", "name": "กล่องเก็บของ & คอนโซล", "icon": "box"},
    {"id": "sunshade", "name": "ม่านบังแดด & หลังคา", "icon": "sun"},
    {"id": "key-case", "name": "เคสกุญแจ & พวงมาลัย", "icon": "key"},
    {"id": "exterior", "name": "ของแต่งภายนอก & กันรอย", "icon": "car"},
    {"id": "charger", "name": "ที่วางมือถือ & ชาร์จ", "icon": "smartphone"},
    {"id": "care", "name": "ดูแลรถ & ทำความสะอาด", "icon": "sparkles"},
    {"id": "accessories", "name": "อุปกรณ์เสริมอื่นๆ", "icon": "package"},
]

CAT_NAME_BY_ID = {c["id"]: c["name"] for c in CATEGORIES}

URL_RE = re.compile(r"https?://[^\s\)\]>\"']+")
PRICE_RE = re.compile(r"฿\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)")
DISCOUNT_RE = re.compile(r"ลด\s*(\d{1,2})\s*%")
SOLD_RE = re.compile(r"ขาย(?:ได้|ดี)\s*([0-9.,]+(?:พัน|หมื่น)?\+?)\s*ชิ้น")


# ── Helper functions ─────────────────────────────────────────────────────────
def normalize_url(url: str | None) -> str:
    if not url:
        return ""
    u = url.strip().rstrip(".,;)")
    if not u.startswith(("http://", "https://")):
        return ""
    return u


def detect_shop(url: str) -> str:
    low = url.lower()
    if "shopee" in low:
        return "Shopee"
    if "lazada" in low:
        return "Lazada"
    if "tiktok" in low:
        return "TikTok Shop"
    return "Online Store"


def classify_category(text: str) -> str:
    low = text.lower()
    if any(k in low for k in ["พรม", "ถาดท้าย", "trunk mat", "floor mat", "ถาดรอง", "แผ่นเตะเบาะ", "แผ่นกันรอยเบาะ"]):
        return "floor-mat"
    if any(k in low for k in ["ฟิล์ม", "film", "กระจกกันรอย", "กันรอยจอ", "กันรอยหน้าจอ", "กันรอยแผง"]):
        return "screen-film"
    if any(k in low for k in ["ม่านบังแดด", "บังแดด", "sunshade", "ซันรูฟ", "หลังคาแก้ว"]):
        return "sunshade"
    if any(k in low for k in ["คอนโซล", "ถาดเก็บ", "กล่องเก็บ", "ที่วางแขน", "จัดระเบียบ", "ใต้เบาะ"]):
        return "organizer"
    if any(k in low for k in ["กุญแจ", "key", "พวงมาลัย", "ปลอก", "ฝาครอบกุญแจ"]):
        return "key-case"
    if any(k in low for k in ["มือถือ", "โทรศัพท์", "ชาร์จ", "mag", "wireless", "usb", "สายชาร์จ", "wallbox"]):
        return "charger"
    if any(k in low for k in ["กันสาด", "คิ้วบันได", "สคลัพ", "บังโคลน", "เบ้ามือจับ", "กันหนู", "ตะแกรง", "กันชน", "ไฟหน้า", "มือจับ", "ฝาครอบ"]):
        return "exterior"
    if any(k in low for k in ["แชมพู", "ล้างรถ", "เคลือบ", "ผ้าเช็ด", "น้ำยา", "ฟอกอากาศ", "ดูดฝุ่น"]):
        return "care"
    return "accessories"


def clean_title(raw: str) -> str:
    if not raw:
        return ""
    lines = [ln.strip() for ln in raw.splitlines() if ln.strip()]
    title = lines[0] if lines else ""
    # Strip trailing price snippet like " (฿2,895)"
    title = re.sub(r"\s*\(\s*฿[0-9,]+(?:\.[0-9]+)?\s*\)\s*$", "", title)
    # Strip leading numbering like "1. "
    title = re.sub(r"^\d+\.\s*", "", title)
    # Collapse whitespace
    title = re.sub(r"\s+", " ", title).strip()
    return title


def parse_price(text: str) -> float | None:
    if not text:
        return None
    m = PRICE_RE.search(text)
    if not m:
        return None
    try:
        val = float(m.group(1).replace(",", ""))
        return int(val) if val.is_integer() else round(val, 2)
    except ValueError:
        return None


def parse_discount(text: str) -> str | None:
    if not text:
        return None
    m = DISCOUNT_RE.search(text)
    if m:
        return f"-{m.group(1)}%"
    return None


def parse_tags(text: str, cat_id: str, model_name: str) -> list[str]:
    tags: list[str] = [model_name]
    cat_label = CAT_NAME_BY_ID.get(cat_id)
    if cat_label:
        tags.append(cat_label)
    m_sold = SOLD_RE.search(text or "")
    if m_sold:
        sold_str = m_sold.group(1)
        tags.append(f"ขายดี {sold_str} ชิ้น")
    if "ตรงรุ่น" in (text or ""):
        tags.append("ตรงรุ่น")
    return list(dict.fromkeys(tags))


def fetch_sheet_posted_map(sheet_id: str) -> dict[str, dict[str, Any]]:
    """Fetch posted status per model from Google Sheet tabs via `gsheets` CLI."""
    posted_map: dict[str, dict[str, Any]] = {}
    for tab in ["รถยนต์", "POST LOG"]:
        try:
            proc = subprocess.run(
                ["gsheets", "readonly", "read-links", sheet_id, f"{tab}!A1:Z500", "--json"],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=30,
                shell=True,
            )
            if proc.returncode != 0 or not proc.stdout.strip():
                continue
            rows = json.loads(proc.stdout.lstrip("\ufeff"))
            if not isinstance(rows, list) or len(rows) < 2:
                continue
            for row in rows[1:]:
                if not row or not isinstance(row, list):
                    continue
                model_label = str(row[0]).strip().lower()
                if not model_label:
                    continue
                status_col = str(row[4]).strip().lower() if len(row) > 4 else ""
                if tab == "POST LOG":
                    status_col = str(row[3]).strip().lower() if len(row) > 3 else ""
                is_live = any(tok in status_col for tok in ["live", "done", "5/10", "10/10"])
                entry = posted_map.setdefault(model_label, {"rows": 0, "liveRows": 0})
                entry["rows"] += 1
                if is_live:
                    entry["liveRows"] += 1
        except Exception as exc:
            print(f"[warn] Could not read Google Sheet tab '{tab}': {exc}", file=sys.stderr)
    return posted_map


def is_model_posted(aliases: list[str], posted_map: dict[str, dict[str, Any]]) -> bool:
    for alias in aliases:
        al = alias.lower()
        for key, info in posted_map.items():
            if al in key or key in al:
                if info.get("liveRows", 0) > 0:
                    return True
    return False


def parse_txt_products(txt_path: Path) -> list[dict[str, Any]]:
    """Parse numbered affiliate items from `<Model>/<Model>.txt`."""
    if not txt_path.exists():
        return []
    text = txt_path.read_text(encoding="utf-8", errors="replace")
    items: list[dict[str, Any]] = []
    # Split by numbered lines like "1. "
    blocks = re.split(r"(?m)^(?=\d+\.\s+)", text)
    for blk in blocks:
        m_num = re.match(r"^(\d+)\.\s+(.+)", blk.strip(), flags=re.S)
        if not m_num:
            continue
        idx = int(m_num.group(1))
        body = m_num.group(2).strip()
        urls = URL_RE.findall(body)
        if not urls:
            continue
        affiliate_url = normalize_url(urls[0])
        if not affiliate_url:
            continue
        first_line = body.splitlines()[0].strip()
        items.append({
            "index": idx,
            "title": clean_title(first_line),
            "raw_text": body,
            "price": parse_price(body),
            "discount": parse_discount(body),
            "affiliate_url": affiliate_url,
            "local_image_src": None,
            "source": "txt",
        })
    return items


def optimize_image(src: Path, dst: Path, max_dim: int, quality: int, seen_hashes: set[str]) -> bool:
    """Copy & resize/compress image into JPEG. Returns True if written or already valid."""
    if not src.exists() or not src.is_file():
        return False
    if src.suffix.lower() not in VALID_IMG_EXTS:
        return False
    if src.stat().st_size < MIN_IMAGE_BYTES:
        return False

    raw_bytes = src.read_bytes()
    digest = hashlib.md5(raw_bytes).hexdigest()
    # Allow reusing same image if dst already exists, otherwise skip duplicate content
    if digest in seen_hashes and not dst.exists():
        # Still okay if it's a cover image reused from item, handled separately
        pass

    dst.parent.mkdir(parents=True, exist_ok=True)
    if HAS_PIL:
        try:
            with Image.open(src) as img:
                img = ImageOps.exif_transpose(img)
                if img.mode in ("RGBA", "LA", "P"):
                    bg = Image.new("RGB", img.size, (255, 255, 255))
                    if img.mode == "P":
                        img = img.convert("RGBA")
                    bg.paste(img, mask=img.split()[-1] if "A" in img.mode else None)
                    img = bg
                elif img.mode != "RGB":
                    img = img.convert("RGB")
                w, h = img.size
                if w < 100 or h < 100:
                    return False
                if max(w, h) > max_dim:
                    img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
                img.save(dst, format="JPEG", quality=quality, optimize=True, progressive=True)
            seen_hashes.add(digest)
            return True
        except Exception as exc:
            print(f"[warn] Corrupted/unreadable image {src}: {exc}", file=sys.stderr)
            return False
    else:
        dst.write_bytes(raw_bytes)
        seen_hashes.add(digest)
        return True


def find_cover_image(model_folder: Path, banner_mode: str = "payday") -> Path | None:
    """Pick the best cover image respecting banner_mode ('payday' or 'normal')."""
    if not model_folder.exists():
        return None
    candidates = [
        p for p in model_folder.iterdir()
        if p.is_file() and p.suffix.lower() in VALID_IMG_EXTS and p.stat().st_size >= MIN_IMAGE_BYTES
    ]
    if not candidates:
        return None

    mode = (banner_mode or "payday").strip().lower()

    def score(p: Path) -> int:
        name = p.name.lower()
        is_payday = "payday" in name or "promo" in name
        is_normal = "normal" in name
        if mode == "payday":
            if is_payday:
                return 200
            if "showcase" in name:
                return 120
            if is_normal:
                return 90
            if "chatgpt image" in name:
                return 70
            return 10
        else:
            # mode == "normal"
            if is_normal:
                return 200
            if not is_payday and "showcase" in name:
                return 140
            if not is_payday and "chatgpt image" in name:
                return 100
            if not is_payday:
                return 80
            return 10

    candidates.sort(key=lambda p: (score(p), p.stat().st_mtime), reverse=True)
    return candidates[0]


def make_product_id(model_slug: str, url: str) -> str:
    short = hashlib.sha1(f"{model_slug}:{url}".encode("utf-8")).hexdigest()[:8]
    return f"{model_slug}-{short}"


def load_json_products(json_path: Path, source_root: Path, model_folder: Path) -> list[dict[str, Any]]:
    if not json_path.exists():
        return []
    try:
        data = json.loads(json_path.read_text(encoding="utf-8-sig"))
    except Exception as exc:
        print(f"[warn] Failed parsing {json_path}: {exc}", file=sys.stderr)
        return []
    if not isinstance(data, list):
        return []

    results: list[dict[str, Any]] = []
    for pos, item in enumerate(data, 1):
        if not isinstance(item, dict):
            continue
        url = normalize_url(item.get("affiliate_link") or item.get("affiliateUrl") or "")
        if not url:
            continue
        raw = str(item.get("raw_text") or "")
        title = clean_title(item.get("title") or raw or item.get("label") or item.get("keyword") or "")
        if not title:
            continue
        # Resolve local image path if available
        img_src: Path | None = None
        local_imgs = item.get("local_images")
        if isinstance(local_imgs, list) and local_imgs:
            cand = Path(local_imgs[0])
            if not cand.is_absolute():
                cand = source_root / cand
            if cand.exists():
                img_src = cand
        elif item.get("image_file"):
            cand = model_folder / "images" / str(item["image_file"])
            if cand.exists():
                img_src = cand

        # Fallback: check images/item_XX.jpg by index
        idx = item.get("index") or pos
        if img_src is None and isinstance(idx, int):
            for ext in (".jpg", ".jpeg", ".png", ".webp"):
                cand = model_folder / "images" / f"item_{idx:02d}{ext}"
                if cand.exists():
                    img_src = cand
                    break

        results.append({
            "index": idx if isinstance(idx, int) else pos,
            "title": title,
            "raw_text": raw or title,
            "price": parse_price(raw),
            "discount": parse_discount(raw),
            "affiliate_url": url,
            "local_image_src": img_src,
            "category_hint": str(item.get("category") or item.get("label") or ""),
            "source": json_path.name,
        })
    return results


# ── Main sync routine ────────────────────────────────────────────────────────
def sync(source_root: Path, skip_sheets: bool = False) -> None:
    if not source_root.exists():
        raise FileNotFoundError(f"Source directory not found: {source_root}")

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)

    # Clear old generated images to keep folder clean & free of stale files
    for old_dir in IMAGES_DIR.iterdir():
        if old_dir.is_dir():
            for f in old_dir.glob("*"):
                f.unlink()
            old_dir.rmdir()

    posted_map: dict[str, dict[str, Any]] = {}
    if not skip_sheets:
        print(f"[info] Fetching posted status from Google Sheet {SHEET_ID} ...")
        posted_map = fetch_sheet_posted_map(SHEET_ID)
        print(f"[info] Loaded {len(posted_map)} model status keys from Google Sheet.")

    all_products: list[dict[str, Any]] = []
    models_out: list[dict[str, Any]] = []
    seen_global_urls: set[str] = set()
    seen_img_hashes: set[str] = set()

    total_images_saved = 0
    total_image_bytes = 0
    skipped_empty_models: list[str] = []

    for spec in MODEL_SPECS:
        slug = spec["slug"]
        model_name = spec["name"]
        # Determine exact module folder inside X:\FACEBOOK PROJECT2 (strict 1-to-1)
        module_id = "automotive"
        module_folder = "Automotive"
        if spec.get("category") in ("Pickup", "EV Pickup"):
            module_id = "pickup-4x4"
            module_folder = "Pickup & 4x4"
        candidate_new = source_root / module_folder / spec["folder"]
        candidate_old = source_root / spec["folder"]
        model_folder = candidate_new if candidate_new.exists() else candidate_old
        # If folder actually sits in Automotive or Pickup & 4x4, detect it explicitly
        if model_folder.parent.name == "Pickup & 4x4":
            module_id = "pickup-4x4"
        elif model_folder.parent.name == "Automotive":
            module_id = "automotive"

        model_img_dir = IMAGES_DIR / slug
        posted = is_model_posted(spec.get("sheet_aliases", []), posted_map)

        # Gather candidate product items from TXT and JSON sources
        by_url: dict[str, dict[str, Any]] = {}

        txt_items: list[dict[str, Any]] = []
        if spec.get("txt_file"):
            txt_path_new = model_folder / Path(spec["txt_file"]).name
            txt_path_old = source_root / spec["txt_file"]
            txt_path = txt_path_new if txt_path_new.exists() else txt_path_old
            txt_items = parse_txt_products(txt_path)

        json_items: list[dict[str, Any]] = []
        for jf in spec.get("json_files", []):
            jf_name = Path(jf).name
            jf_new = model_folder / jf_name
            jf_old = source_root / jf
            jf_path = jf_new if jf_new.exists() else jf_old
            json_items.extend(load_json_products(jf_path, source_root, model_folder))

        if spec.get("txt_preferred"):
            # Curated TXT list defines the model's exact product set; enrich with JSON data
            json_by_url = {it["affiliate_url"]: it for it in json_items}
            for it in txt_items:
                enrich = json_by_url.get(it["affiliate_url"], {})
                merged = {
                    **enrich,
                    **it,
                    "price": it.get("price") if it.get("price") is not None else enrich.get("price"),
                    "discount": it.get("discount") or enrich.get("discount"),
                    "raw_text": enrich.get("raw_text") or it.get("raw_text") or it["title"],
                    "local_image_src": it.get("local_image_src") or enrich.get("local_image_src"),
                }
                by_url[it["affiliate_url"]] = merged
        else:
            # Prefer JSON items (richer price/raw_text/image metadata), then supplement from TXT
            for it in json_items:
                url = it["affiliate_url"]
                if url not in by_url:
                    by_url[url] = it
                else:
                    if by_url[url].get("local_image_src") is None and it.get("local_image_src") is not None:
                        by_url[url]["local_image_src"] = it["local_image_src"]
                    if by_url[url].get("price") is None and it.get("price") is not None:
                        by_url[url]["price"] = it["price"]
            for it in txt_items:
                url = it["affiliate_url"]
                if url not in by_url:
                    by_url[url] = it

        # Special image fallback for CX-6e curated 3 items
        if slug == "mazda-cx-6e" and (model_folder / "images").exists():
            cx_imgs = sorted(
                p for p in (model_folder / "images").iterdir()
                if p.is_file() and p.suffix.lower() in VALID_IMG_EXTS
            )
            for idx, it in enumerate(by_url.values()):
                if it.get("local_image_src") is None and idx < len(cx_imgs):
                    it["local_image_src"] = cx_imgs[idx]

        # Build normalized products for this model
        model_products: list[dict[str, Any]] = []
        img_counter = 0
        for url, it in by_url.items():
            if url in seen_global_urls:
                continue
            seen_global_urls.add(url)

            combined_text = f"{it.get('category_hint', '')} {it.get('title', '')} {it.get('raw_text', '')}"
            cat_id = classify_category(combined_text)
            local_rel = ""
            src_img = it.get("local_image_src")
            if isinstance(src_img, Path) and src_img.exists():
                img_counter += 1
                out_name = f"item_{img_counter:02d}.jpg"
                out_path = model_img_dir / out_name
                if optimize_image(src_img, out_path, MAX_PRODUCT_IMG_DIM, PRODUCT_JPEG_QUALITY, seen_img_hashes):
                    local_rel = f"./images/{slug}/{out_name}"
                    total_images_saved += 1
                    total_image_bytes += out_path.stat().st_size

            pid = make_product_id(slug, url)
            tags = parse_tags(it.get("raw_text", ""), cat_id, model_name)
            model_products.append({
                "id": pid,
                "modelSlug": slug,
                "modelName": model_name,
                "module": module_id,
                "title": it["title"],
                "price": it.get("price"),
                "originalPrice": None,
                "discount": it.get("discount"),
                "category": cat_id,
                "shop": detect_shop(url),
                "affiliateUrl": url,
                "imageUrl": local_rel,
                "localImage": local_rel,
                "source": "local+sheet" if posted else "local",
                "tags": tags,
                "featured": False,
                "posted": posted,
            })

        if not model_products:
            skipped_empty_models.append(model_name)
            continue

        # Mark up to 2 best products per model as featured (prefer with image & price)
        ranked = sorted(
            model_products,
            key=lambda p: (1 if p["localImage"] else 0, 1 if p["price"] is not None else 0, 1 if p["discount"] else 0),
            reverse=True,
        )
        for p in ranked[:2]:
            p["featured"] = True

        # Optimize cover image for the model
        cover_rel = ""
        cover_src = find_cover_image(model_folder, banner_mode="payday")
        if cover_src:
            cover_dst = model_img_dir / "cover.jpg"
            if optimize_image(cover_src, cover_dst, MAX_COVER_IMG_DIM, COVER_JPEG_QUALITY, seen_img_hashes):
                cover_rel = f"./images/{slug}/cover.jpg"
                total_images_saved += 1
                total_image_bytes += cover_dst.stat().st_size
        if not cover_rel:
            # Fallback to first product image for model card thumbnail
            for p in model_products:
                if p["localImage"]:
                    cover_rel = p["localImage"]
                    break

        models_out.append({
            "id": slug,
            "slug": slug,
            "name": model_name,
            "brand": spec["brand"],
            "category": spec["category"],
            "module": module_id,
            "image": cover_rel,
            "productCount": len(model_products),
        })
        all_products.extend(model_products)

    # ── Sync standalone lifestyle / accessory module folders (strict 1-to-1) ──
    for mspec in MODULE_SPECS:
        mod_id = mspec["module"]
        mod_slug = mspec["slug"]
        mod_name = mspec["name"]
        mod_folder = source_root / mspec["folder"]
        if not mod_folder.exists():
            continue

        mod_img_dir = IMAGES_DIR / mod_slug
        images_sub = mod_folder / "images"
        available_imgs = (
            sorted(
                p for p in images_sub.iterdir()
                if p.is_file() and p.suffix.lower() in VALID_IMG_EXTS and p.stat().st_size >= MIN_IMAGE_BYTES
            )
            if images_sub.exists()
            else []
        )

        by_url: dict[str, dict[str, Any]] = {}
        used_srcs: set[Path] = set()

        # 1. Load .txt files FIRST so positional item_01.jpg, item_02.jpg... match 1-to-1!
        for tf in sorted(mod_folder.glob("*.txt")):
            parsed_txt = parse_txt_products(tf)
            for idx, it in enumerate(parsed_txt):
                url = it["affiliate_url"]
                if url not in by_url:
                    if it.get("local_image_src") is None and idx < len(available_imgs):
                        candidate = available_imgs[idx]
                        if candidate not in used_srcs:
                            it["local_image_src"] = candidate
                            used_srcs.add(candidate)
                    elif isinstance(it.get("local_image_src"), Path):
                        used_srcs.add(it["local_image_src"])
                    by_url[url] = it

        # 2. Supplement with any root *_extracomm.json (ONLY use image_file if it actually exists on disk; never steal used images!)
        for jf in sorted(mod_folder.glob("*.json")):
            if "survey" in jf.name.lower():
                continue
            try:
                raw_list = json.loads(jf.read_text(encoding="utf-8-sig"))
                if isinstance(raw_list, list):
                    for item in raw_list:
                        if not isinstance(item, dict):
                            continue
                        url = str(item.get("affiliate_link") or item.get("affiliateUrl") or item.get("link") or item.get("url") or "").strip()
                        if not url.startswith("http") or url in by_url:
                            continue
                        title = str(item.get("title") or item.get("label") or mod_name).strip()
                        img_file = str(item.get("image_file") or item.get("image") or "").strip()
                        img_src = None
                        if img_file and (images_sub / img_file).exists():
                            candidate = images_sub / img_file
                            if candidate not in used_srcs:
                                img_src = candidate
                                used_srcs.add(candidate)
                        by_url[url] = {
                            "title": title,
                            "affiliate_url": url,
                            "price": None,
                            "discount": None,
                            "category_hint": str(item.get("label") or mod_name),
                            "raw_text": title,
                            "local_image_src": img_src,
                        }
            except Exception as exc:
                print(f"[warn] Module JSON parse error {jf}: {exc}", file=sys.stderr)

        img_counter = 0
        for url, it in by_url.items():
            if url in seen_global_urls:
                continue
            seen_global_urls.add(url)

            local_rel = ""
            src_img = it.get("local_image_src")
            if isinstance(src_img, Path) and src_img.exists():
                img_counter += 1
                out_name = f"item_{img_counter:02d}.jpg"
                out_path = mod_img_dir / out_name
                if optimize_image(src_img, out_path, MAX_PRODUCT_IMG_DIM, PRODUCT_JPEG_QUALITY, seen_img_hashes):
                    local_rel = f"./images/{mod_slug}/{out_name}"
                    total_images_saved += 1
                    total_image_bytes += out_path.stat().st_size

            pid = make_product_id(mod_slug, url)
            combined_text = f"{it.get('category_hint', '')} {it.get('title', '')}"
            cat_id = classify_category(combined_text)
            all_products.append({
                "id": pid,
                "modelSlug": mod_slug,
                "modelName": mod_name,
                "module": mod_id,
                "title": it["title"],
                "price": it.get("price"),
                "originalPrice": None,
                "discount": it.get("discount"),
                "category": cat_id,
                "shop": detect_shop(url),
                "affiliateUrl": url,
                "imageUrl": local_rel,
                "localImage": local_rel,
                "source": "local",
                "tags": [mod_name],
                "featured": False,
                "posted": False,
            })

    # Sort models by product count desc then name
    models_out.sort(key=lambda m: (-m["productCount"], m["name"]))

    updated_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    products_payload = {
        "updatedAt": updated_at,
        "models": models_out,
        "categories": CATEGORIES,
        "products": all_products,
    }

    products_path = DATA_DIR / "products.json"
    products_path.write_text(
        json.dumps(products_payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    # Summary stats
    by_category: dict[str, int] = {}
    by_shop: dict[str, int] = {}
    with_image = 0
    with_price = 0
    posted_products = 0
    for p in all_products:
        by_category[p["category"]] = by_category.get(p["category"], 0) + 1
        by_shop[p["shop"]] = by_shop.get(p["shop"], 0) + 1
        if p["localImage"]:
            with_image += 1
        if p["price"] is not None:
            with_price += 1
        if p["posted"]:
            posted_products += 1

    total_mb = round(total_image_bytes / (1024 * 1024), 2)
    stats_payload = {
        "updatedAt": updated_at,
        "totalModels": len(models_out),
        "totalProducts": len(all_products),
        "totalCategories": len(CATEGORIES),
        "productsWithImage": with_image,
        "productsWithPrice": with_price,
        "featuredProducts": sum(1 for p in all_products if p["featured"]),
        "postedProducts": posted_products,
        "totalImageFiles": total_images_saved,
        "totalImagesMB": total_mb,
        "productsByCategory": by_category,
        "productsByShop": by_shop,
        "skippedEmptyModels": skipped_empty_models,
        "pillowOptimized": HAS_PIL,
    }

    stats_path = DATA_DIR / "stats.json"
    stats_path.write_text(
        json.dumps(stats_payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(f"[done] Models: {len(models_out)} | Products: {len(all_products)} | Images: {total_images_saved} ({total_mb} MB)")
    print(f"[done] Wrote {products_path} and {stats_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync car affiliate catalog into public/data & public/images")
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE, help="Path to FACEBOOK PROJECT2 folder")
    parser.add_argument("--skip-sheets", action="store_true", help="Skip Google Sheet posted-status sync")
    args = parser.parse_args()
    sync(args.source, skip_sheets=args.skip_sheets)


if __name__ == "__main__":
    main()
