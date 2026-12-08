#!/usr/bin/env python3
"""
Procedural High-Resolution PBR Texture Suite Generator for STRATA Architectural 3D.
Generates tileable BaseColor, Normal, Roughness, Metallic, and Ambient Occlusion maps
for Blender 5.3 PBR shader pipelines and Three.js urban site surfaces.
"""

from __future__ import annotations

import os
from typing import Tuple

import numpy as np
from PIL import Image


def _tileable_fbm(
    size: int,
    octaves: int = 5,
    base_freq: int = 4,
    persistence: float = 0.52,
    seed: int = 42,
) -> np.ndarray:
    """Fast, perfectly seamless tileable 2D value-noise FBM in [0, 1]."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((size, size), dtype=np.float32)
    amp = 1.0
    total_amp = 0.0

    for o in range(octaves):
        freq = max(1, base_freq * (2**o))
        grid = rng.random((freq, freq), dtype=np.float32)

        y = np.linspace(0, freq, size, endpoint=False, dtype=np.float32)
        x = np.linspace(0, freq, size, endpoint=False, dtype=np.float32)
        yi = np.floor(y).astype(np.int32)
        xi = np.floor(x).astype(np.int32)
        yf = y - yi
        xf = x - xi

        # Quintic smoothstep for C2 continuity (no grid artifacts)
        u = xf * xf * xf * (xf * (xf * 6.0 - 15.0) + 10.0)
        v = yf * yf * yf * (yf * (yf * 6.0 - 15.0) + 10.0)

        x0 = xi % freq
        x1 = (xi + 1) % freq
        y0 = yi % freq
        y1 = (yi + 1) % freq

        c00 = grid[np.ix_(y0, x0)]
        c10 = grid[np.ix_(y0, x1)]
        c01 = grid[np.ix_(y1, x0)]
        c11 = grid[np.ix_(y1, x1)]

        nx0 = c00 * (1.0 - u[None, :]) + c10 * u[None, :]
        nx1 = c01 * (1.0 - u[None, :]) + c11 * u[None, :]
        val = nx0 * (1.0 - v[:, None]) + nx1 * v[:, None]

        acc += val * amp
        total_amp += amp
        amp *= persistence

    out = acc / max(total_amp, 1e-6)
    return np.clip(out, 0.0, 1.0)


def _height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    """Convert seamless heightmap [0, 1] into tangent-space OpenGL normal map uint8 RGB."""
    h = height.astype(np.float32)
    # Periodic central differences (Sobel-like smooth gradient)
    dx = (
        np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)
        + 0.5 * (np.roll(np.roll(h, -1, axis=1), -1, axis=0) - np.roll(np.roll(h, 1, axis=1), -1, axis=0))
        + 0.5 * (np.roll(np.roll(h, -1, axis=1), 1, axis=0) - np.roll(np.roll(h, 1, axis=1), 1, axis=0))
    ) * 0.5
    dy = (
        np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0)
        + 0.5 * (np.roll(np.roll(h, -1, axis=0), -1, axis=1) - np.roll(np.roll(h, 1, axis=0), -1, axis=1))
        + 0.5 * (np.roll(np.roll(h, -1, axis=0), 1, axis=1) - np.roll(np.roll(h, 1, axis=0), 1, axis=1))
    ) * 0.5

    nx = -dx * strength
    ny = dy * strength  # OpenGL +Y normal orientation for glTF/Three.js
    nz = np.ones_like(h)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    nx *= inv_len
    ny *= inv_len
    nz *= inv_len

    rgb = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)
    return np.clip(rgb * 255.0, 0, 255).astype(np.uint8)


def _save_pbr(
    out_dir: str,
    name: str,
    base_rgb: np.ndarray,
    normal_rgb: np.ndarray,
    roughness: np.ndarray,
    ao: np.ndarray | None = None,
    webp_dir: str | None = None,
) -> None:
    os.makedirs(out_dir, exist_ok=True)
    img_base = Image.fromarray(np.clip(base_rgb, 0, 255).astype(np.uint8), mode="RGB")
    img_nrm = Image.fromarray(np.clip(normal_rgb, 0, 255).astype(np.uint8), mode="RGB")
    img_rgh = Image.fromarray(np.clip(roughness * 255.0, 0, 255).astype(np.uint8), mode="L")

    img_base.save(os.path.join(out_dir, f"{name}_base.png"), optimize=True)
    img_nrm.save(os.path.join(out_dir, f"{name}_normal.png"), optimize=True)
    img_rgh.save(os.path.join(out_dir, f"{name}_roughness.png"), optimize=True)

    if ao is not None:
        img_ao = Image.fromarray(np.clip(ao * 255.0, 0, 255).astype(np.uint8), mode="L")
        img_ao.save(os.path.join(out_dir, f"{name}_ao.png"), optimize=True)

    if webp_dir is not None:
        os.makedirs(webp_dir, exist_ok=True)
        img_base.save(os.path.join(webp_dir, f"{name}_base.webp"), format="WEBP", quality=86)
        img_nrm.save(os.path.join(webp_dir, f"{name}_normal.webp"), format="WEBP", quality=88)
        img_rgh.save(os.path.join(webp_dir, f"{name}_roughness.webp"), format="WEBP", quality=85)


def gen_concrete_architectural(out_dir: str, size: int = 1024) -> None:
    """Board-formed architectural concrete with panel seams, tie-rod cones, subtle weathering."""
    macro = _tileable_fbm(size, octaves=5, base_freq=4, seed=101)
    fine = _tileable_fbm(size, octaves=4, base_freq=32, seed=102)
    streaks = _tileable_fbm(size, octaves=4, base_freq=8, seed=103)
    # Subtle vertical rain-wash variation
    streak_v = np.mean(streaks, axis=0, keepdims=True) * 0.45 + streaks * 0.55

    # Panel grid (4 horizontal x 2 vertical architectural formwork panels)
    yy, xx = np.mgrid[0:size, 0:size]
    panel_h = size // 4
    panel_w = size // 2
    seam_y = np.minimum(yy % panel_h, panel_h - (yy % panel_h))
    seam_x = np.minimum(xx % panel_w, panel_w - (xx % panel_w))
    seam_mask = np.clip(1.0 - np.minimum(seam_y, seam_x) / 3.5, 0.0, 1.0)

    # Subtle per-panel tonal shift
    p_idx_y = yy // panel_h
    p_idx_x = xx // panel_w
    panel_tone = ((p_idx_y * 3 + p_idx_x * 5) % 4) * 0.018 - 0.025

    # Formwork tie-rod cone holes (2 per panel)
    hole_mask = np.zeros((size, size), dtype=np.float32)
    r_hole = size * 0.011
    for py in range(4):
        cy = int((py + 0.5) * panel_h)
        for px in range(2):
            for ox in (0.25, 0.75):
                cx = int((px + ox) * panel_w)
                dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
                hole = np.clip(1.0 - dist / r_hole, 0.0, 1.0)
                hole_mask = np.maximum(hole_mask, hole * hole)

    height = 0.55 + (macro - 0.5) * 0.22 + (fine - 0.5) * 0.16 - seam_mask * 0.38 - hole_mask * 0.45
    ao = np.clip(1.0 - seam_mask * 0.36 - hole_mask * 0.55 - (1.0 - macro) * 0.08, 0.3, 1.0)

    # Warm travertine-limestone architectural concrete base
    tone = 1.0 + (macro - 0.5) * 0.14 + (fine - 0.5) * 0.08 + (streak_v - 0.5) * 0.08 + panel_tone
    tone *= 0.85 + 0.15 * ao
    base = np.stack([tone * 194.0, tone * 188.0, tone * 178.0], axis=-1)
    # Darken tie-rod hole interiors slightly
    base *= (1.0 - hole_mask[:, :, None] * 0.26)
    base *= (1.0 - seam_mask[:, :, None] * 0.18)

    roughness = np.clip(0.76 + (1.0 - macro) * 0.14 + (fine - 0.5) * 0.08 + seam_mask * 0.12, 0.62, 0.96)
    normal = _height_to_normal(height, strength=3.4)
    _save_pbr(out_dir, "concrete_architectural", base, normal, roughness, ao)


def gen_concrete_cast_dark(out_dir: str, size: int = 512) -> None:
    """Darker structural cast concrete for foundations, curbs, and transfer slabs."""
    macro = _tileable_fbm(size, octaves=5, base_freq=4, seed=201)
    fine = _tileable_fbm(size, octaves=4, base_freq=28, seed=202)
    yy, xx = np.mgrid[0:size, 0:size]
    seam_y = np.minimum(yy % (size // 4), (size // 4) - (yy % (size // 4)))
    seam_mask = np.clip(1.0 - seam_y / 2.5, 0.0, 1.0)

    height = 0.5 + (macro - 0.5) * 0.28 + (fine - 0.5) * 0.22 - seam_mask * 0.32
    ao = np.clip(1.0 - seam_mask * 0.3 - (1.0 - macro) * 0.15, 0.35, 1.0)
    tone = (1.0 + (macro - 0.5) * 0.2 + (fine - 0.5) * 0.12) * (0.82 + 0.18 * ao)
    base = np.stack([tone * 124.0, tone * 120.0, tone * 114.0], axis=-1)
    roughness = np.clip(0.82 + (1.0 - macro) * 0.12 + (fine - 0.5) * 0.08, 0.68, 0.98)
    normal = _height_to_normal(height, strength=3.2)
    _save_pbr(out_dir, "concrete_cast_dark", base, normal, roughness, ao)


def gen_steel_structural(out_dir: str, size: int = 512) -> None:
    """Rolled gunmetal structural steel with subtle directional mill grain and oil sheen variation."""
    macro = _tileable_fbm(size, octaves=4, base_freq=4, seed=301)
    fine = _tileable_fbm(size, octaves=4, base_freq=32, seed=302)
    # Anisotropic directional rolling streaks along X
    streak = _tileable_fbm(size, octaves=3, base_freq=16, seed=303)
    brush = np.mean(streak, axis=1, keepdims=True) * 0.6 + streak * 0.4

    height = 0.5 + (macro - 0.5) * 0.12 + (brush - 0.5) * 0.14 + (fine - 0.5) * 0.08
    tone = 1.0 + (macro - 0.5) * 0.24 + (brush - 0.5) * 0.12
    base = np.stack([tone * 56.0, tone * 61.0, tone * 68.0], axis=-1)
    roughness = np.clip(0.30 + (1.0 - macro) * 0.20 + (brush - 0.5) * 0.08, 0.20, 0.58)
    normal = _height_to_normal(height, strength=1.6)
    _save_pbr(out_dir, "steel_structural", base, normal, roughness)


def gen_steel_corten(out_dir: str, size: int = 512) -> None:
    """Weathering Corten architectural steel with layered iron-oxide patina."""
    macro = _tileable_fbm(size, octaves=5, base_freq=4, seed=401)
    med = _tileable_fbm(size, octaves=4, base_freq=14, seed=402)
    fine = _tileable_fbm(size, octaves=3, base_freq=40, seed=403)
    patina = np.clip(macro * 0.6 + med * 0.3 + fine * 0.1, 0.0, 1.0)

    # Blend deep iron-brown and warm terracotta oxide
    r = 92.0 + patina * 78.0
    g = 48.0 + patina * 42.0
    b = 30.0 + patina * 20.0
    base = np.stack([r, g, b], axis=-1)
    height = 0.5 + (patina - 0.5) * 0.3 + (fine - 0.5) * 0.16
    roughness = np.clip(0.52 + patina * 0.34, 0.42, 0.90)
    normal = _height_to_normal(height, strength=2.6)
    _save_pbr(out_dir, "steel_corten", base, normal, roughness)


def gen_crane_enamel(out_dir: str, size: int = 512) -> None:
    """Industrial matte-satin architectural ochre crane enamel with subtle seam weathering."""
    macro = _tileable_fbm(size, octaves=4, base_freq=4, seed=501)
    fine = _tileable_fbm(size, octaves=3, base_freq=24, seed=502)
    yy, xx = np.mgrid[0:size, 0:size]
    seam = np.clip(1.0 - np.minimum(yy % (size // 4), (size // 4) - (yy % (size // 4))) / 2.5, 0.0, 1.0)

    wear = np.clip((macro - 0.55) * 1.4, 0.0, 1.0)
    # Restrained industrial ochre-gold (NOT neon yellow)
    r = (196.0 + (macro - 0.5) * 18.0 - wear * 28.0) * (1.0 - seam * 0.18)
    g = (140.0 + (macro - 0.5) * 14.0 - wear * 22.0) * (1.0 - seam * 0.18)
    b = (42.0 + (macro - 0.5) * 10.0 - wear * 8.0) * (1.0 - seam * 0.18)
    base = np.stack([r, g, b], axis=-1)

    height = 0.5 + (fine - 0.5) * 0.08 - seam * 0.25
    roughness = np.clip(0.36 + wear * 0.26 + (fine - 0.5) * 0.06, 0.28, 0.72)
    normal = _height_to_normal(height, strength=1.5)
    _save_pbr(out_dir, "crane_enamel", base, normal, roughness)


def gen_timber_douglas_fir(out_dir: str, size: int = 512) -> None:
    """Warm architectural Douglas-fir timber planks with wood grain & bevel grooves."""
    yy, xx = np.mgrid[0:size, 0:size]
    n_planks = 8
    pw = size // n_planks
    plank_id = xx // pw
    seam = np.clip(1.0 - np.minimum(xx % pw, pw - (xx % pw)) / 2.2, 0.0, 1.0)

    noise = _tileable_fbm(size, octaves=4, base_freq=6, seed=601)
    # Elongated vertical wood grain rings
    grain_phase = (xx * 0.24 + noise * 14.0 + plank_id * 3.7)
    grain = 0.5 + 0.5 * np.sin(grain_phase)
    fine = _tileable_fbm(size, octaves=3, base_freq=32, seed=602)

    plank_shift = ((plank_id * 17) % 7) / 7.0 * 0.14 - 0.07
    tone = 1.0 + plank_shift + (grain - 0.5) * 0.18 + (fine - 0.5) * 0.08
    tone *= 1.0 - seam * 0.35

    base = np.stack([tone * 168.0, tone * 124.0, tone * 82.0], axis=-1)
    height = 0.5 + (grain - 0.5) * 0.14 - seam * 0.45
    roughness = np.clip(0.64 + (1.0 - grain) * 0.18 + seam * 0.16, 0.52, 0.92)
    ao = np.clip(1.0 - seam * 0.42, 0.45, 1.0)
    normal = _height_to_normal(height, strength=2.6)
    _save_pbr(out_dir, "timber_douglas_fir", base, normal, roughness, ao)


def gen_corrugated_steel(out_dir: str, size: int = 512) -> None:
    """Ribbed corrugated shipping-container architectural steel for field office."""
    yy, xx = np.mgrid[0:size, 0:size]
    ribs = np.sin(xx / size * 2.0 * np.pi * 24.0)
    # Trapezoidal corrugated profile
    rib_prof = np.clip(ribs * 1.45, -1.0, 1.0) * 0.5 + 0.5
    wear = _tileable_fbm(size, octaves=4, base_freq=6, seed=701)

    height = rib_prof * 0.78 + wear * 0.12
    ao = np.clip(0.68 + rib_prof * 0.32, 0.55, 1.0)
    tone = (0.9 + (wear - 0.5) * 0.16) * ao
    base = np.stack([tone * 58.0, tone * 63.0, tone * 68.0], axis=-1)
    roughness = np.clip(0.40 + (1.0 - rib_prof) * 0.18 + (wear - 0.5) * 0.12, 0.28, 0.72)
    normal = _height_to_normal(height, strength=5.0)
    _save_pbr(out_dir, "corrugated_steel", base, normal, roughness, ao)


def gen_hazard_industrial(out_dir: str, size: int = 256) -> None:
    """Weathered industrial caution stripe texture."""
    yy, xx = np.mgrid[0:size, 0:size]
    stripe = (((xx + yy) // 24) % 2).astype(np.float32)
    wear = _tileable_fbm(size, octaves=4, base_freq=8, seed=801)

    r = np.where(stripe > 0.5, 198.0, 34.0) * (0.88 + wear * 0.2)
    g = np.where(stripe > 0.5, 146.0, 36.0) * (0.88 + wear * 0.2)
    b = np.where(stripe > 0.5, 44.0, 38.0) * (0.88 + wear * 0.2)
    base = np.stack([r, g, b], axis=-1)
    roughness = np.clip(0.55 + (1.0 - wear) * 0.25, 0.42, 0.88)
    normal = _height_to_normal(wear * 0.35 + stripe * 0.06, strength=1.4)
    _save_pbr(out_dir, "hazard_industrial", base, normal, roughness)


def gen_asphalt_urban(out_dir: str, webp_dir: str, size: int = 1024) -> None:
    """Realistic urban asphalt with aggregate grain and subtle tire-wear roughness variation."""
    macro = _tileable_fbm(size, octaves=5, base_freq=4, seed=901)
    med = _tileable_fbm(size, octaves=4, base_freq=20, seed=902)
    grain = _tileable_fbm(size, octaves=3, base_freq=96, seed=903)

    # Subtle longitudinal tire tracks
    yy, xx = np.mgrid[0:size, 0:size]
    tire = np.exp(-((yy / size - 0.32) ** 2) / 0.008) + np.exp(-((yy / size - 0.68) ** 2) / 0.008)
    tire = np.clip(tire, 0.0, 1.0)

    tone = 40.0 + (macro - 0.5) * 14.0 + (med - 0.5) * 10.0 + (grain - 0.5) * 18.0 - tire * 5.0
    base = np.stack([tone, tone + 1.5, tone + 3.0], axis=-1)
    height = 0.5 + (grain - 0.5) * 0.45 + (med - 0.5) * 0.2
    roughness = np.clip(0.88 - tire * 0.14 + (grain - 0.5) * 0.12 + (macro - 0.5) * 0.08, 0.66, 0.98)
    normal = _height_to_normal(height, strength=3.6)
    _save_pbr(out_dir, "asphalt_urban", base, normal, roughness, webp_dir=webp_dir)


def gen_site_gravel(out_dir: str, webp_dir: str, size: int = 1024) -> None:
    """Compacted crushed limestone & earth construction pad (natural, zero neon lines)."""
    macro = _tileable_fbm(size, octaves=5, base_freq=4, seed=1001)
    med = _tileable_fbm(size, octaves=4, base_freq=18, seed=1002)
    pebbles = _tileable_fbm(size, octaves=3, base_freq=84, seed=1003)

    tone = 1.0 + (macro - 0.5) * 0.24 + (med - 0.5) * 0.16 + (pebbles - 0.5) * 0.22
    base = np.stack([tone * 96.0, tone * 90.0, tone * 82.0], axis=-1)
    height = 0.5 + (macro - 0.5) * 0.28 + (pebbles - 0.5) * 0.42
    roughness = np.clip(0.90 + (pebbles - 0.5) * 0.12 - (macro - 0.5) * 0.06, 0.78, 0.99)
    normal = _height_to_normal(height, strength=4.2)
    _save_pbr(out_dir, "site_gravel", base, normal, roughness, webp_dir=webp_dir)


def gen_sidewalk_paver(out_dir: str, webp_dir: str, size: int = 512) -> None:
    """Large-format architectural granite/concrete plaza pavers with chamfered seams."""
    yy, xx = np.mgrid[0:size, 0:size]
    tile = size // 4
    # Running bond stagger on alternating rows
    row = yy // tile
    x_stagger = (xx + (row % 2) * (tile // 2)) % size
    col = x_stagger // tile

    sy = np.minimum(yy % tile, tile - (yy % tile))
    sx = np.minimum(x_stagger % tile, tile - (x_stagger % tile))
    seam = np.clip(1.0 - np.minimum(sy, sx) / 3.0, 0.0, 1.0)

    macro = _tileable_fbm(size, octaves=4, base_freq=6, seed=1101)
    fine = _tileable_fbm(size, octaves=3, base_freq=40, seed=1102)
    tile_var = (((row * 7 + col * 13) % 5) / 5.0 - 0.5) * 0.10

    tone = (1.0 + tile_var + (macro - 0.5) * 0.10 + (fine - 0.5) * 0.08) * (1.0 - seam * 0.28)
    base = np.stack([tone * 134.0, tone * 130.0, tone * 123.0], axis=-1)
    height = 0.5 + (fine - 0.5) * 0.16 - seam * 0.48
    roughness = np.clip(0.78 + (1.0 - macro) * 0.12 + seam * 0.14, 0.66, 0.96)
    ao = np.clip(1.0 - seam * 0.35, 0.55, 1.0)
    normal = _height_to_normal(height, strength=3.4)
    _save_pbr(out_dir, "sidewalk_paver", base, normal, roughness, ao, webp_dir=webp_dir)


def main() -> None:
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    tex_dir = os.path.join(root, "scripts", "textures")
    pub_tex_dir = os.path.join(root, "public", "textures")

    gen_concrete_architectural(tex_dir, size=1024)
    gen_concrete_cast_dark(tex_dir, size=512)
    gen_steel_structural(tex_dir, size=512)
    gen_steel_corten(tex_dir, size=512)
    gen_crane_enamel(tex_dir, size=512)
    gen_timber_douglas_fir(tex_dir, size=512)
    gen_corrugated_steel(tex_dir, size=512)
    gen_hazard_industrial(tex_dir, size=256)
    gen_asphalt_urban(tex_dir, pub_tex_dir, size=1024)
    gen_site_gravel(tex_dir, pub_tex_dir, size=1024)
    gen_sidewalk_paver(tex_dir, pub_tex_dir, size=512)

    print(f"Generated full PBR texture suite in {tex_dir} and web textures in {pub_tex_dir}")


if __name__ == "__main__":
    main()
