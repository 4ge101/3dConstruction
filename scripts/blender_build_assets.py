#!/usr/bin/env python3
"""
Professional Blender 5.3 Architectural & Construction Asset Pipeline for STRATA.
Run via:
    blender --background --python scripts/blender_build_assets.py

Builds beveled, multi-material, PBR normal/roughness/AO-mapped, Draco-compressed glTF 2.0 (.glb)
assets with embedded WebP textures into public/models/.
"""

from __future__ import annotations

import math
import os
import sys
from typing import Dict, List, Tuple

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import bpy

from blender_bmesh_kit import (
    ArchBMesh,
    build_material_library,
    clear_scene,
    export_glb,
)


def _fresh_scene(tex_dir: str) -> Tuple[List[bpy.types.Material], Dict[str, int]]:
    clear_scene()
    return build_material_library(tex_dir)


def build_hero_tower(tex_dir: str, out_dir: str) -> None:
    """
    14-story Meridian Structural Tower under active construction.
    Split into 5 named structural stage objects for interactive 3D assembly:
      - Stage1_Foundation
      - Stage2_CoreAndPodium
      - Stage3_Superstructure
      - Stage4_Envelope
      - Stage5_CrownAndLights
    """
    mats, mm = _fresh_scene(tex_dir)
    s1 = ArchBMesh(mm)
    s2 = ArchBMesh(mm)
    s3 = ArchBMesh(mm)
    s4 = ArchBMesh(mm)
    s5 = ArchBMesh(mm)

    w, d = 15.0, 11.0
    floor_h = 3.0
    podium_h = 4.6

    # --- STAGE 1: EXCAVATION MAT FOUNDATION & PIER CAPS ---
    s1.add_box("ConcreteDark", (0.0, 0.35, 0.0), (w + 3.4, 0.72, d + 3.4), bevel=0.05, uv_scale=0.16)
    s1.add_box("ConcreteLight", (0.0, 0.88, 0.0), (w + 1.5, 0.44, d + 1.5), bevel=0.04, uv_scale=0.18)
    # Recessed perimeter concrete retaining curbs
    s1.add_box("ConcreteDark", (0.0, 0.82, -d * 0.5 - 1.35), (w + 3.1, 0.55, 0.42), bevel=0.03)
    s1.add_box("ConcreteDark", (-w * 0.5 - 1.35, 0.82, 0.0), (0.42, 0.55, d + 2.4), bevel=0.03)
    s1.add_box("ConcreteDark", (w * 0.5 + 1.35, 0.82, 0.0), (0.42, 0.55, d + 2.4), bevel=0.03)

    col_xs = [-w * 0.44, -w * 0.15, w * 0.15, w * 0.44]
    col_zs = [-d * 0.42, 0.0, d * 0.42]
    for cx in col_xs:
        for cz in col_zs:
            s1.add_box("ConcreteDark", (cx, 1.20, cz), (1.22, 0.34, 1.22), bevel=0.035)
            # Bolted steel column baseplate
            s1.add_box("SteelDark", (cx, 1.40, cz), (0.86, 0.06, 0.86), bevel=0.01)
            for rx in (-0.28, 0.28):
                for rz in (-0.28, 0.28):
                    s1.add_cylinder("SteelCorten", (cx + rx, 1.72, cz + rz), 0.032, 0.032, 0.58, segments=8)
    # Concrete access ramp with flanking curbs
    s1.add_box("ConcreteDark", (0.0, 0.38, d * 0.5 + 1.85), (5.2, 0.42, 2.3), bevel=0.03, rot_x=0.17)
    for rx in (-2.45, 2.45):
        s1.add_box("ConcreteLight", (rx, 0.62, d * 0.5 + 1.85), (0.32, 0.36, 2.3), bevel=0.025, rot_x=0.17)

    # --- STAGE 2: TWIN JUMP-FORMED SHEAR CORE & GRAND PODIUM ---
    core_h = podium_h + 13 * floor_h + 1.9
    # Twin board-formed elevator shear shafts with vertical architectural reveals
    s2.add_box("ConcreteLight", (-1.58, 1.0 + core_h * 0.5, -0.4), (2.68, core_h, 4.2), bevel=0.04, uv_scale=0.14)
    s2.add_box("ConcreteLight", (1.58, 1.0 + core_h * 0.5, -0.4), (2.68, core_h, 4.2), bevel=0.04, uv_scale=0.14)
    # Recessed elevator lobby portals + structural coupling link beams per floor
    for fl in range(14):
        y_beam = 1.0 + podium_h + fl * floor_h - 0.28
        s2.add_box("ConcreteDark", (0.0, y_beam, -0.4), (0.98, 0.56, 4.26), bevel=0.025)
        # Dark recessed doorway threshold on +Z face of shear core
        s2.add_box("SteelDark", (-1.58, y_beam - 1.35, 1.72), (1.05, 2.15, 0.08), bevel=0.01)
        s2.add_box("SteelDark", (1.58, y_beam - 1.35, 1.72), (1.05, 2.15, 0.08), bevel=0.01)

    # Double-height grand podium perimeter chamfered columns
    for cx in col_xs:
        for cz in (col_zs[0], col_zs[-1]):
            s2.add_box("ConcreteLight", (cx, 1.0 + podium_h * 0.5, cz), (0.76, podium_h, 0.76), bevel=0.045)
    for cz in col_zs:
        for cx in (col_xs[0], col_xs[-1]):
            s2.add_box("ConcreteLight", (cx, 1.0 + podium_h * 0.5, cz), (0.76, podium_h, 0.76), bevel=0.045)

    # Cantilevered podium transfer deck slab + dark anodized steel edge fascia + bronze trim
    s2.add_box("ConcreteLight", (0.0, 1.0 + podium_h, 0.0), (w + 0.9, 0.52, d + 0.9), bevel=0.04, uv_scale=0.16)
    s2.add_box("SteelDark", (0.0, 1.0 + podium_h - 0.30, 0.0), (w + 0.98, 0.16, d + 0.98), bevel=0.015)
    s2.add_box("BronzeArchitectural", (0.0, 1.0 + podium_h + 0.28, 0.0), (w + 0.94, 0.07, d + 0.94), bevel=0.01)
    # Recessed grand entrance canopy on South (+Z) facade
    s2.add_box("SteelDark", (0.0, 4.25, d * 0.5 + 1.1), (6.4, 0.24, 2.2), bevel=0.02)
    s2.add_box("TimberFormwork", (0.0, 4.10, d * 0.5 + 1.05), (6.0, 0.08, 1.95), bevel=0.01, uv_scale=0.4)

    # --- STAGE 3: CONCRETE SLABS & UPPER BRACED STEEL SUPERSTRUCTURE ---
    for fl in range(1, 10):
        y_base = 1.0 + podium_h + (fl - 1) * floor_h
        y_top = y_base + floor_h
        fl_w = w if fl <= 7 else w - 2.2
        fl_d = d if fl <= 7 else d - 1.2
        x_off = 0.0 if fl <= 7 else -0.8

        # Chamfered post-tensioned slab + recessed drip edge soffit
        s3.add_box("ConcreteLight", (x_off, y_top, 0.0), (fl_w, 0.34, fl_d), bevel=0.03, uv_scale=0.18)
        s3.add_box("ConcreteDark", (x_off, y_top - 0.21, 0.0), (fl_w - 0.24, 0.12, fl_d - 0.24), bevel=0.015)

        cxs = [x_off - fl_w * 0.44, x_off - fl_w * 0.15, x_off + fl_w * 0.15, x_off + fl_w * 0.44]
        czs = [-fl_d * 0.42, fl_d * 0.42]
        for cx in cxs:
            for cz in czs:
                s3.add_box("ConcreteLight", (cx, y_base + floor_h * 0.5, cz), (0.54, floor_h - 0.32, 0.54), bevel=0.035)
        for cx in (cxs[0], cxs[-1]):
            s3.add_box("ConcreteLight", (cx, y_base + floor_h * 0.5, 0.0), (0.54, floor_h - 0.32, 0.54), bevel=0.035)

        # Level 7 stepped sky terrace concrete parapet wall on east setback
        if fl == 7:
            s3.add_box("ConcreteLight", (w * 0.5 - 0.14, y_top + 0.58, 0.0), (0.24, 0.92, d - 0.1), bevel=0.025)
            s3.add_box("SteelDark", (w * 0.5 - 0.14, y_top + 1.08, 0.0), (0.28, 0.08, d - 0.08), bevel=0.01)

    # Levels 10 to 13: Composite exposed H-beam steel frame + Corten wind bracing
    fl_w_top = w - 2.2
    fl_d_top = d - 1.2
    x_off_top = -0.8
    top_cxs = [
        x_off_top - fl_w_top * 0.44,
        x_off_top - fl_w_top * 0.15,
        x_off_top + fl_w_top * 0.15,
        x_off_top + fl_w_top * 0.44,
    ]
    top_czs = [-fl_d_top * 0.42, 0.0, fl_d_top * 0.42]

    for fl in range(10, 14):
        y_base = 1.0 + podium_h + (fl - 1) * floor_h
        y_top = y_base + floor_h
        # True H-section structural columns with splice plates
        for cx in top_cxs:
            for cz in (top_czs[0], top_czs[-1]):
                s3.add_ibeam("SteelDark", (cx, y_base + floor_h * 0.5, cz), floor_h, 0.38, 0.38, 0.065, axis="y")
                s3.add_box("SteelBright", (cx, y_base + 0.18, cz), (0.44, 0.12, 0.44), bevel=0.01)
        for cx in (top_cxs[0], top_cxs[-1]):
            s3.add_ibeam("SteelDark", (cx, y_base + floor_h * 0.5, 0.0), floor_h, 0.38, 0.38, 0.065, axis="y")

        # Perimeter & interior steel girders
        for cz in (top_czs[0], top_czs[-1]):
            s3.add_ibeam("SteelDark", (x_off_top, y_top - 0.18, cz), fl_w_top - 0.45, 0.40, 0.25, 0.055, axis="x")
        for cx in top_cxs:
            s3.add_ibeam("SteelDark", (cx, y_top - 0.18, 0.0), fl_d_top - 0.45, 0.38, 0.24, 0.055, axis="z")

        # Diagonal Corten wind bracing with corner gusset plates
        if fl in (10, 11, 12):
            s3.add_strut("SteelCorten", (top_cxs[0], y_base + 0.18, top_czs[-1]), (top_cxs[1], y_top - 0.22, top_czs[-1]), 0.12)
            s3.add_strut("SteelCorten", (top_cxs[1], y_base + 0.18, top_czs[-1]), (top_cxs[0], y_top - 0.22, top_czs[-1]), 0.12)
            s3.add_strut("SteelCorten", (top_cxs[2], y_base + 0.18, top_czs[0]), (top_cxs[3], y_top - 0.22, top_czs[0]), 0.12)
            s3.add_strut("SteelCorten", (top_cxs[3], y_base + 0.18, top_czs[0]), (top_cxs[2], y_top - 0.22, top_czs[0]), 0.12)

        if fl <= 11:
            s3.add_box("ConcreteLight", (x_off_top, y_top + 0.06, 0.0), (fl_w_top - 0.18, 0.24, fl_d_top - 0.18), bevel=0.025)
            # Edge safety guardrail posts & rails on active unglazed floors
            for px in top_cxs:
                s3.add_cylinder("SafetyOrange", (px, y_top + 0.65, top_czs[-1] + 0.2), 0.03, 0.03, 1.05, segments=6)
            s3.add_box("SafetyOrange", (x_off_top, y_top + 1.05, top_czs[-1] + 0.2), (fl_w_top - 0.6, 0.06, 0.06), bevel=0.008)
            s3.add_box("SafetyOrange", (x_off_top, y_top + 0.58, top_czs[-1] + 0.2), (fl_w_top - 0.6, 0.05, 0.05), bevel=0.006)
        elif fl == 12:
            # Active Douglas-fir timber pouring formwork + tubular steel shoring props
            s3.add_box("TimberFormwork", (x_off_top, y_top + 0.03, 0.0), (fl_w_top - 0.35, 0.15, fl_d_top - 0.35), bevel=0.015, uv_scale=0.35)
            for sx in (top_cxs[0] + 1.4, x_off_top, top_cxs[-1] - 1.4):
                for sz in (-fl_d_top * 0.24, fl_d_top * 0.24):
                    s3.add_cylinder("SteelBright", (sx, y_base + floor_h * 0.5, sz), 0.055, 0.055, floor_h - 0.18, segments=8)
                    s3.add_box("TimberFormwork", (sx, y_top - 0.10, sz), (0.22, 0.12, 1.6), bevel=0.01)
        elif fl == 13:
            for cx in top_cxs:
                for cz in (top_czs[0], top_czs[-1]):
                    s3.add_cylinder("SteelCorten", (cx, y_top + 0.62, cz), 0.038, 0.038, 1.25, segments=8)

    # --- STAGE 4: REAL UNITIZED CURTAIN WALL, SCAFFOLDING & EXTERIOR HOIST ---
    # Recessed grand podium structural curtain wall (all 4 faces with fine mullions)
    pod_cy = 1.0 + podium_h * 0.5
    s4.add_curtain_wall_strip((0.0, pod_cy, d * 0.5 - 0.52), w - 1.4, podium_h - 0.25, axis="z", facing=1, bays=8, spandrel_h=0.36, fin_depth=0.22)
    s4.add_curtain_wall_strip((0.0, pod_cy, -d * 0.5 + 0.52), w - 1.4, podium_h - 0.25, axis="z", facing=-1, bays=8, spandrel_h=0.36, fin_depth=0.22)
    s4.add_curtain_wall_strip((-w * 0.5 + 0.52, pod_cy, 0.0), d - 1.4, podium_h - 0.25, axis="x", facing=-1, bays=6, spandrel_h=0.36, fin_depth=0.22)
    s4.add_curtain_wall_strip((w * 0.5 - 0.52, pod_cy, 0.0), d - 1.4, podium_h - 0.25, axis="x", facing=1, bays=6, spandrel_h=0.36, fin_depth=0.22)
    # Recessed warm interior ceiling plane inside podium lobby (subtle depth, NOT glowing cube)
    s4.add_box("InteriorWarmGlow", (0.0, 1.0 + podium_h - 0.58, 0.0), (w - 3.0, 0.14, d - 3.0), bevel=0.0)

    # Progressive unitized curtain wall glazing on levels 1..6 (level 6 partially installed!)
    for fl in range(1, 7):
        y_mid = 1.0 + podium_h + (fl - 0.5) * floor_h
        gw = w - 0.24 if fl < 6 else w * 0.60
        gx = 0.0 if fl < 6 else -w * 0.19
        bays_x = 10 if fl < 6 else 6

        s4.add_curtain_wall_strip((gx, y_mid, d * 0.5 - 0.08), gw, floor_h - 0.04, axis="z", facing=1, bays=bays_x, spandrel_h=0.46, fin_depth=0.28, fin_every=2)
        s4.add_curtain_wall_strip((gx, y_mid, -d * 0.5 + 0.08), gw, floor_h - 0.04, axis="z", facing=-1, bays=bays_x, spandrel_h=0.46, fin_depth=0.28, fin_every=2)
        s4.add_curtain_wall_strip((-w * 0.5 + 0.08, y_mid, 0.0), d - 0.24, floor_h - 0.04, axis="x", facing=-1, bays=7, spandrel_h=0.46, fin_depth=0.26, fin_every=2)
        if fl < 6:
            s4.add_curtain_wall_strip((w * 0.5 - 0.08, y_mid, 0.0), d - 0.24, floor_h - 0.04, axis="x", facing=1, bays=7, spandrel_h=0.46, fin_depth=0.26, fin_every=2)

        # Warm recessed architectural office ceiling strips on select floors
        if fl in (2, 3, 5):
            for sz in (-2.4, 2.4):
                s4.add_box("InteriorWarmGlow", (gx, y_mid + 0.92, sz), (gw - 3.4, 0.08, 0.65), bevel=0.0)

    # Perimeter tubular steel scaffolding on mid-upper levels (6..11) on South (+Z) facade
    scaf_y0 = 1.0 + podium_h + 6 * floor_h
    scaf_y1 = 1.0 + podium_h + 11 * floor_h
    scaf_h = scaf_y1 - scaf_y0
    scaf_yc = (scaf_y0 + scaf_y1) * 0.5
    scaf_z = d * 0.5 + 0.52
    scaf_xs = [-6.2, -3.6, -1.0, 1.6, 4.2]
    for sx in scaf_xs:
        s4.add_cylinder("SteelBright", (sx, scaf_yc, scaf_z), 0.038, 0.038, scaf_h, segments=8)
        s4.add_cylinder("SteelBright", (sx, scaf_yc, scaf_z + 0.88), 0.038, 0.038, scaf_h, segments=8)
    for fl in range(6, 12):
        yl = 1.0 + podium_h + fl * floor_h
        s4.add_box("TimberFormwork", (-1.0, yl + 0.04, scaf_z + 0.44), (10.6, 0.08, 0.84), bevel=0.01, uv_scale=0.5)
        s4.add_box("SafetyOrange", (-1.0, yl + 1.02, scaf_z + 0.88), (10.6, 0.06, 0.06), bevel=0.008)
        s4.add_box("SafetyOrange", (-1.0, yl + 0.56, scaf_z + 0.88), (10.6, 0.05, 0.05), bevel=0.006)
        if fl < 11:
            # Diagonal ledger braces
            s4.add_strut("SteelBright", (scaf_xs[0], yl, scaf_z + 0.88), (scaf_xs[1], yl + floor_h, scaf_z + 0.88), 0.04, square=False, segments=6)
            s4.add_strut("SteelBright", (scaf_xs[3], yl, scaf_z + 0.88), (scaf_xs[4], yl + floor_h, scaf_z + 0.88), 0.04, square=False, segments=6)
    s4.add_box("ScaffoldMesh", (-1.0, scaf_yc, scaf_z + 0.92), (10.5, scaf_h - 0.3, 0.025), bevel=0.0)

    # Exterior rack-and-pinion twin-mast construction material hoist on East (+X) facade
    hoist_x = w * 0.5 + 1.08
    hoist_z = -1.6
    hoist_h = podium_h + 10.5 * floor_h
    for ox in (-0.42, 0.42):
        for oz in (-0.42, 0.42):
            s4.add_cylinder("SteelDark", (hoist_x + ox, 1.0 + hoist_h * 0.5, hoist_z + oz), 0.055, 0.055, hoist_h, segments=8)
    for yi in range(0, int(hoist_h), 3):
        y0, y1 = 1.0 + yi, min(1.0 + hoist_h, 1.0 + yi + 3.0)
        s4.add_strut("SteelDark", (hoist_x - 0.42, y0, hoist_z + 0.42), (hoist_x + 0.42, y1, hoist_z + 0.42), 0.055, square=False, segments=6)
        s4.add_strut("SteelDark", (hoist_x + 0.42, y0, hoist_z - 0.42), (hoist_x - 0.42, y1, hoist_z - 0.42), 0.055, square=False, segments=6)
        # Slab tie-in wall brackets every 6m
        if yi % 6 == 0 and yi > 3:
            s4.add_strut("SteelDark", (w * 0.5, y0, hoist_z - 0.42), (hoist_x - 0.42, y0, hoist_z - 0.42), 0.09)
            s4.add_strut("SteelDark", (w * 0.5, y0, hoist_z + 0.42), (hoist_x - 0.42, y0, hoist_z + 0.42), 0.09)
    # Detailed yellow hoist cage with roof railing & viewing window
    cage_y = 1.0 + podium_h + 5.5 * floor_h
    s4.add_box("CraneYellow", (hoist_x + 0.15, cage_y, hoist_z + 1.48), (1.88, 2.68, 2.18), bevel=0.04)
    s4.add_box("SteelDark", (hoist_x + 0.15, cage_y + 0.25, hoist_z + 2.58), (1.42, 1.44, 0.08), bevel=0.01)
    s4.add_box("GlassCab", (hoist_x + 0.15, cage_y + 0.25, hoist_z + 2.60), (1.28, 1.30, 0.04), bevel=0.0)
    s4.add_box("SafetyOrange", (hoist_x + 0.15, cage_y + 1.40, hoist_z + 1.48), (1.94, 0.14, 2.24), bevel=0.02)
    # Roof perimeter safety railing on hoist cab
    for rx in (-0.88, 0.88):
        for rz in (-1.02, 1.02):
            s4.add_cylinder("SteelBright", (hoist_x + 0.15 + rx, cage_y + 1.92, hoist_z + 1.48 + rz), 0.025, 0.025, 0.9, segments=6)

    # --- STAGE 5: ARCHITECTURAL BRONZE CROWN, MEP PENTHOUSE & LIGHTING ---
    crown_y = 1.0 + podium_h + 13 * floor_h
    s5.add_ibeam("SteelDark", (x_off_top, crown_y + 1.55, top_czs[-1]), fl_w_top + 0.5, 0.46, 0.30, 0.065, axis="x")
    s5.add_ibeam("SteelDark", (x_off_top, crown_y + 1.55, top_czs[0]), fl_w_top + 0.5, 0.46, 0.30, 0.065, axis="x")
    s5.add_ibeam("SteelDark", (top_cxs[0], crown_y + 1.55, 0.0), fl_d_top + 0.5, 0.46, 0.30, 0.065, axis="z")
    s5.add_ibeam("SteelDark", (top_cxs[-1], crown_y + 1.55, 0.0), fl_d_top + 0.5, 0.46, 0.30, 0.065, axis="z")

    # Sculpted patinated-bronze vertical architectural crown louver fins
    for i in range(11):
        fx = x_off_top - fl_w_top * 0.47 + i * (fl_w_top * 0.94 / 10)
        s5.add_box("BronzeArchitectural", (fx, crown_y + 0.85, top_czs[-1] + 0.22), (0.12, 2.2, 0.34), bevel=0.015)
        s5.add_box("BronzeArchitectural", (fx, crown_y + 0.85, top_czs[0] - 0.22), (0.12, 2.2, 0.34), bevel=0.015)

    # Rooftop concrete MEP penthouse + louvered chillers + dual aviation beacon masts
    core_top_y = 1.0 + core_h
    s5.add_box("ConcreteDark", (0.0, core_top_y + 0.45, -0.4), (6.1, 0.9, 4.65), bevel=0.04)
    s5.add_box("CorrugatedSteel", (0.0, core_top_y + 1.35, -0.4), (4.8, 1.05, 3.4), bevel=0.03, uv_scale=0.6)
    for bx in (-2.6, 2.6):
        s5.add_cylinder("SteelDark", (bx, core_top_y + 1.55, -0.4), 0.048, 0.036, 1.8, segments=10)
        s5.add_cylinder("BeaconRed", (bx, core_top_y + 2.55, -0.4), 0.14, 0.11, 0.24, segments=12)

    # Recessed architectural linear work-light fixtures on upper active decks
    for fl in (8, 10, 12):
        yl = 1.0 + podium_h + fl * floor_h - 0.24
        s5.add_box("SteelDark", (x_off_top, yl + 0.04, top_czs[-1] - 0.32), (6.6, 0.10, 0.20), bevel=0.01)
        s5.add_box("LedFloodlight", (x_off_top, yl - 0.03, top_czs[-1] - 0.32), (6.4, 0.07, 0.14), bevel=0.0)
        s5.add_box("LedFloodlight", (x_off_top, yl - 0.03, top_czs[0] + 0.32), (6.4, 0.07, 0.14), bevel=0.0)

    s1.to_object("Stage1_Foundation", mats)
    s2.to_object("Stage2_CoreAndPodium", mats)
    s3.to_object("Stage3_Superstructure", mats)
    s4.to_object("Stage4_Envelope", mats)
    s5.to_object("Stage5_CrownAndLights", mats)

    export_glb(os.path.join(out_dir, "hero_tower_stages.glb"))


def build_tower_crane(tex_dir: str, out_dir: str) -> None:
    """
    Liebherr-class top-slewing lattice tower crane split into 3 clean animatable GLBs:
      - tower_crane_mast.glb (ballast base + 44m lattice mast + climbing cage + slewing ring)
      - tower_crane_jib.glb (contoured cab + A-frame apex + 26m triangular jib + counterweights)
      - tower_crane_trolley.glb (wheeled carriage + cables + beveled hook block + rigged H-beam)
    """
    # 1. MAST
    mats, mm = _fresh_scene(tex_dir)
    mast = ArchBMesh(mm)
    mast_h = 44.0
    m_half = 0.95

    # Interlocking precast concrete ballast plinth blocks
    mast.add_box("ConcreteDark", (0.0, 0.45, 0.0), (5.5, 0.9, 5.5), bevel=0.05)
    for bx in (-1.35, 1.35):
        for bz in (-1.35, 1.35):
            mast.add_box("ConcreteLight", (bx, 1.25, bz), (2.25, 0.72, 2.25), bevel=0.04)
    mast.add_box("SteelDark", (0.0, 1.78, 0.0), (2.65, 0.32, 2.65), bevel=0.03)

    # 4 vertical mast corner chords
    for sx in (-m_half, m_half):
        for sz in (-m_half, m_half):
            mast.add_box("CraneYellow", (sx, 1.65 + (mast_h - 1.65) * 0.5, sz), (0.19, mast_h - 1.65, 0.19), bevel=0.02)

    # Lattice bays up full 44m mast
    bay_h = 2.4
    num_bays = int((mast_h - 1.8) // bay_h)
    for b in range(num_bays):
        y0 = 1.8 + b * bay_h
        y1 = y0 + bay_h
        mast.add_strut("CraneYellow", (-m_half, y1, -m_half), (m_half, y1, -m_half), 0.10, square=False, segments=8)
        mast.add_strut("CraneYellow", (-m_half, y1, m_half), (m_half, y1, m_half), 0.10, square=False, segments=8)
        mast.add_strut("CraneYellow", (-m_half, y1, -m_half), (-m_half, y1, m_half), 0.10, square=False, segments=8)
        mast.add_strut("CraneYellow", (m_half, y1, -m_half), (m_half, y1, m_half), 0.10, square=False, segments=8)
        if b % 2 == 0:
            mast.add_strut("CraneYellow", (-m_half, y0, m_half), (m_half, y1, m_half), 0.085, square=False, segments=8)
            mast.add_strut("CraneYellow", (m_half, y0, -m_half), (-m_half, y1, -m_half), 0.085, square=False, segments=8)
            mast.add_strut("CraneYellow", (m_half, y0, m_half), (m_half, y1, -m_half), 0.085, square=False, segments=8)
            mast.add_strut("CraneYellow", (-m_half, y0, -m_half), (-m_half, y1, m_half), 0.085, square=False, segments=8)
        else:
            mast.add_strut("CraneYellow", (m_half, y0, m_half), (-m_half, y1, m_half), 0.085, square=False, segments=8)
            mast.add_strut("CraneYellow", (-m_half, y0, -m_half), (m_half, y1, -m_half), 0.085, square=False, segments=8)
            mast.add_strut("CraneYellow", (m_half, y0, -m_half), (m_half, y1, m_half), 0.085, square=False, segments=8)
            mast.add_strut("CraneYellow", (-m_half, y0, m_half), (-m_half, y1, -m_half), 0.085, square=False, segments=8)

    # Hydraulic climbing cage collar near top of mast
    climb_y = mast_h - 4.2
    for sx in (-1.22, 1.22):
        for sz in (-1.22, 1.22):
            mast.add_box("SteelDark", (sx, climb_y, sz), (0.14, 4.4, 0.14), bevel=0.015)
    mast.add_box("SteelDark", (0.0, climb_y - 2.15, 0.0), (2.68, 0.16, 2.68), bevel=0.02)
    mast.add_box("SteelDark", (0.0, climb_y + 2.15, 0.0), (2.68, 0.16, 2.68), bevel=0.02)

    # Geared slewing turntable ring
    mast.add_cylinder("SteelDark", (0.0, mast_h - 0.12, 0.0), 1.32, 1.28, 0.68, segments=24, bevel_caps=0.04)
    mast.to_object("Crane_Mast", mats)
    export_glb(os.path.join(out_dir, "tower_crane_mast.glb"))

    # 2. JIB ASSEMBLY
    mats, mm = _fresh_scene(tex_dir)
    jib = ArchBMesh(mm)

    jib.add_box("SteelDark", (0.0, 0.32, 0.0), (2.45, 0.52, 2.45), bevel=0.04)

    # Contoured panoramic operator cabin (angled aerodynamic front profile)
    cab_profile = [
        (-1.15, 0.0),
        (1.05, 0.0),
        (1.38, 0.65),
        (1.12, 2.25),
        (-1.15, 2.25),
    ]
    jib.add_extruded_polygon("WhitePaint", cab_profile, 1.55, (0.65, 0.35, 1.72), plane="xy", bevel=0.05)
    # Recessed dark window frame & panoramic glass on front and +Z side
    jib.add_box("SteelDark", (1.82, 1.48, 1.72), (0.14, 1.45, 1.34), bevel=0.015, rot_z=0.14)
    jib.add_box("GlassCab", (1.88, 1.48, 1.72), (0.06, 1.32, 1.20), bevel=0.0, rot_z=0.14)
    jib.add_box("SteelDark", (0.82, 1.52, 2.50), (1.72, 1.32, 0.08), bevel=0.01)
    jib.add_box("GlassCab", (0.82, 1.52, 2.53), (1.58, 1.18, 0.04), bevel=0.0)
    jib.add_box("InteriorWarmGlow", (0.65, 1.25, 1.72), (0.75, 0.35, 0.55), bevel=0.0)

    # Tapered A-frame cathead apex tower
    apex = (0.0, 6.85, 0.0)
    for sx in (-0.95, 0.95):
        for sz in (-0.95, 0.95):
            jib.add_strut("CraneYellow", (sx, 0.52, sz), apex, 0.16, square=True, bevel=0.015)
    jib.add_cylinder("SteelDark", (0.0, 7.10, 0.0), 0.28, 0.24, 0.55, segments=14, bevel_caps=0.02)
    jib.add_cylinder("BeaconRed", (0.0, 7.62, 0.0), 0.18, 0.14, 0.30, segments=14)

    # 26m triangular tubular lattice main jib (+X)
    jib_len = 26.0
    j_w = 0.78
    j_h = 1.78
    j_y0 = 0.85
    jib.add_box("CraneYellow", (1.0 + jib_len * 0.5, j_y0, -j_w), (jib_len, 0.15, 0.15), bevel=0.018)
    jib.add_box("CraneYellow", (1.0 + jib_len * 0.5, j_y0, j_w), (jib_len, 0.15, 0.15), bevel=0.018)
    jib.add_box("CraneYellow", (1.0 + jib_len * 0.5, j_y0 + j_h, 0.0), (jib_len - 1.0, 0.16, 0.16), bevel=0.018)

    bay_x = 2.0
    for i in range(int(jib_len // bay_x)):
        x0 = 1.0 + i * bay_x
        x1 = x0 + bay_x
        xm = (x0 + x1) * 0.5
        jib.add_strut("CraneYellow", (x0, j_y0, -j_w), (x0, j_y0, j_w), 0.08, square=False, segments=8)
        jib.add_strut("CraneYellow", (x0, j_y0, -j_w), (xm, j_y0 + j_h, 0.0), 0.08, square=False, segments=8)
        jib.add_strut("CraneYellow", (x0, j_y0, j_w), (xm, j_y0 + j_h, 0.0), 0.08, square=False, segments=8)
        jib.add_strut("CraneYellow", (x1, j_y0, -j_w), (xm, j_y0 + j_h, 0.0), 0.08, square=False, segments=8)
        jib.add_strut("CraneYellow", (x1, j_y0, j_w), (xm, j_y0 + j_h, 0.0), 0.08, square=False, segments=8)

    # Counter-jib (-X) with safety walkways, winch housing & 5 beveled concrete counterweights
    cj_len = 9.8
    jib.add_box("CraneYellow", (-1.0 - cj_len * 0.5, j_y0 + 0.16, -0.88), (cj_len, 0.26, 0.18), bevel=0.02)
    jib.add_box("CraneYellow", (-1.0 - cj_len * 0.5, j_y0 + 0.16, 0.88), (cj_len, 0.26, 0.18), bevel=0.02)
    jib.add_box("SteelDark", (-1.0 - cj_len * 0.5, j_y0 + 0.08, 0.0), (cj_len, 0.12, 1.72), bevel=0.015)
    # Hoist winch motor drum housing
    jib.add_box("SteelDark", (-4.1, j_y0 + 0.90, 0.0), (2.25, 1.25, 1.48), bevel=0.04)
    jib.add_cylinder("SteelBright", (-4.1, j_y0 + 0.90, 0.0), 0.45, 0.45, 1.68, segments=16, rot_x=math.pi * 0.5)
    for ci in range(5):
        cx = -6.4 - ci * 0.84
        jib.add_box("ConcreteLight", (cx, j_y0 + 1.02, 0.0), (0.64, 2.45, 2.02), bevel=0.04)
    # Tensioned steel pendant tie-bars
    jib.add_strut("SteelBright", apex, (12.0, j_y0 + j_h, 0.0), 0.075, square=False, segments=8)
    jib.add_strut("SteelBright", apex, (22.5, j_y0 + j_h, 0.0), 0.075, square=False, segments=8)
    jib.add_strut("SteelBright", apex, (-9.8, j_y0 + 0.35, -0.78), 0.075, square=False, segments=8)
    jib.add_strut("SteelBright", apex, (-9.8, j_y0 + 0.35, 0.78), 0.075, square=False, segments=8)
    jib.add_cylinder("BeaconRed", (26.8, j_y0 + 0.65, 0.0), 0.14, 0.11, 0.24, segments=12)

    jib.to_object("Crane_Jib", mats)
    export_glb(os.path.join(out_dir, "tower_crane_jib.glb"))

    # 3. TROLLEY + SUSPENDED H-BEAM
    mats, mm = _fresh_scene(tex_dir)
    trolley = ArchBMesh(mm)
    trolley.add_box("SteelDark", (0.0, 0.0, 0.0), (1.48, 0.44, 1.78), bevel=0.03)
    for wx in (-0.52, 0.52):
        for wz in (-0.82, 0.82):
            trolley.add_cylinder("SteelBright", (wx, 0.18, wz), 0.15, 0.15, 0.12, segments=12, rot_x=math.pi * 0.5)
    trolley.add_box("SafetyOrange", (0.0, -0.28, 0.0), (1.12, 0.26, 1.26), bevel=0.025)
    cable_len = 14.0
    trolley.add_cylinder("SteelBright", (0.0, -cable_len * 0.5, -0.22), 0.028, 0.028, cable_len, segments=8)
    trolley.add_cylinder("SteelBright", (0.0, -cable_len * 0.5, 0.22), 0.028, 0.028, cable_len, segments=8)

    hook_y = -cable_len - 0.45
    trolley.add_box("HazardStripe", (0.0, hook_y, 0.0), (0.58, 0.88, 0.74), bevel=0.04)
    trolley.add_cylinder("SteelDark", (0.0, hook_y - 0.62, 0.0), 0.13, 0.11, 0.48, segments=12)
    # Forged curved steel hook profile
    hook_pts = [(-0.08, 0.0), (0.08, 0.0), (0.14, -0.28), (0.28, -0.45), (0.14, -0.62), (-0.16, -0.58), (-0.24, -0.35), (-0.10, -0.40), (0.05, -0.44), (0.06, -0.28)]
    trolley.add_extruded_polygon("SteelDark", hook_pts, 0.14, (0.0, hook_y - 0.80, 0.0), plane="xy", bevel=0.015)

    beam_y = hook_y - 2.45
    trolley.add_strut("SteelBright", (0.0, hook_y - 1.15, 0.0), (-2.15, beam_y + 0.24, 0.0), 0.032, square=False, segments=8)
    trolley.add_strut("SteelBright", (0.0, hook_y - 1.15, 0.0), (2.15, beam_y + 0.24, 0.0), 0.032, square=False, segments=8)
    trolley.add_ibeam("SteelCorten", (0.0, beam_y, 0.0), 6.2, 0.46, 0.30, 0.065, axis="x")

    trolley.to_object("Crane_Trolley", mats)
    export_glb(os.path.join(out_dir, "tower_crane_trolley.glb"))


def build_excavator(tex_dir: str, out_dir: str) -> None:
    """30-tonne Hydraulic Crawler Excavator with contoured counterweight, dog-leg boom & curved bucket."""
    mats, mm = _fresh_scene(tex_dir)
    tracks = ArchBMesh(mm)
    body = ArchBMesh(mm)

    # --- TRACKED UNDERCARRIAGE ---
    for tz in (-1.24, 1.24):
        # Tapered stadium crawler belt profile
        belt_pts = [
            (-1.92, -0.38),
            (1.92, -0.38),
            (2.22, -0.14),
            (2.22, 0.18),
            (1.92, 0.42),
            (-1.92, 0.42),
            (-2.22, 0.18),
            (-2.22, -0.14),
        ]
        tracks.add_extruded_polygon("RubberTire", belt_pts, 0.68, (0.0, 0.44, tz), plane="xy", bevel=0.04)
        # Heavy steel side track frame & recessed drive sprockets/rollers
        tracks.add_box("SteelDark", (0.0, 0.44, tz), (3.35, 0.42, 0.74), bevel=0.03)
        tracks.add_cylinder("SteelDark", (-1.92, 0.44, tz), 0.38, 0.38, 0.76, segments=18, bevel_caps=0.03, rot_x=math.pi * 0.5)
        tracks.add_cylinder("SteelDark", (1.92, 0.44, tz), 0.36, 0.36, 0.76, segments=18, bevel_caps=0.03, rot_x=math.pi * 0.5)
        # Track shoe grouser ribs along top & bottom
        for gx in range(-9, 10):
            x_g = gx * 0.21
            tracks.add_box("SteelDark", (x_g, 0.87, tz), (0.09, 0.05, 0.70), bevel=0.008)
            tracks.add_box("SteelDark", (x_g, 0.04, tz), (0.09, 0.05, 0.70), bevel=0.008)
    tracks.add_box("SteelDark", (0.0, 0.68, 0.0), (2.45, 0.42, 2.25), bevel=0.04)
    tracks.add_cylinder("SteelDark", (0.0, 1.04, 0.0), 0.88, 0.88, 0.36, segments=22, bevel_caps=0.03)

    # --- REVOLVING UPPER HOUSE ---
    # Sloped upper machine deck
    hood_pts = [
        (-2.15, 0.0),
        (1.35, 0.0),
        (1.35, 0.88),
        (0.45, 1.24),
        (-1.85, 1.24),
        (-2.15, 0.92),
    ]
    body.add_extruded_polygon("CraneYellow", hood_pts, 2.52, (-0.15, 1.22, 0.0), plane="xy", bevel=0.06)
    # Heavy cast-iron rounded rear counterweight + hazard stripe
    cw_pts = [(-0.45, 0.0), (0.28, 0.0), (0.28, 1.15), (-0.25, 1.15), (-0.52, 0.72), (-0.52, 0.28)]
    body.add_extruded_polygon("SteelDark", cw_pts, 2.58, (-2.32, 1.24, 0.0), plane="xy", bevel=0.07)
    body.add_box("HazardStripe", (-2.84, 1.72, 0.0), (0.06, 0.48, 2.28), bevel=0.01)

    # Engine louver deck, exhaust stack & safety handrails
    body.add_box("SteelDark", (-0.95, 2.50, -0.15), (1.85, 0.14, 1.65), bevel=0.02)
    body.add_cylinder("SteelDark", (-1.55, 2.88, -0.68), 0.09, 0.075, 0.95, segments=12)
    body.add_cylinder("SteelDark", (-1.62, 3.36, -0.68), 0.075, 0.075, 0.26, segments=10, rot_z=0.55)
    for hx in (-1.85, -0.45):
        body.add_cylinder("SteelDark", (hx, 2.85, -1.16), 0.025, 0.025, 0.72, segments=8)
    body.add_strut("SteelDark", (-1.85, 3.18, -1.16), (-0.45, 3.18, -1.16), 0.04, square=False, segments=8)

    # Sculpted contoured ROPS Operator Cab on left (+Z) front
    cab_pts = [
        (-0.92, 0.0),
        (0.92, 0.0),
        (1.06, 0.62),
        (0.84, 1.72),
        (-0.88, 1.72),
    ]
    body.add_extruded_polygon("SteelDark", cab_pts, 1.14, (0.58, 1.44, 0.78), plane="xy", bevel=0.05)
    # Front sloped windshield & side panoramic glazing
    body.add_box("GlassCab", (1.52, 2.48, 0.78), (0.06, 1.18, 0.92), bevel=0.0, rot_z=0.18)
    body.add_box("GlassCab", (0.58, 2.46, 1.36), (1.42, 1.12, 0.05), bevel=0.0)
    body.add_box("CraneYellow", (0.56, 3.22, 0.78), (1.82, 0.13, 1.18), bevel=0.03)
    body.add_box("LedFloodlight", (1.46, 3.12, 0.78), (0.08, 0.11, 0.56), bevel=0.01)

    # --- TRUE CURVED DOG-LEG HYDRAULIC BOOM, STICK & CURVED DIGGING BUCKET ---
    # Dog-leg tapered excavator boom profile (authentic arched silhouette!)
    boom_pts = [
        (0.70, 1.72),
        (1.92, 3.45),
        (3.48, 4.42),
        (3.62, 4.02),
        (2.25, 2.98),
        (1.12, 1.48),
    ]
    body.add_extruded_polygon("CraneYellow", boom_pts, 0.44, (0.0, 0.0, -0.35), plane="xy", bevel=0.035)
    # Tapered stick arm (dipper)
    stick_pts = [
        (3.38, 4.48),
        (3.72, 4.48),
        (5.52, 2.25),
        (5.26, 2.08),
    ]
    body.add_extruded_polygon("CraneYellow", stick_pts, 0.34, (0.0, 0.0, -0.35), plane="xy", bevel=0.03)

    # Circular heavy steel pivot pin bosses at boom foot, elbow & wrist
    for px, py in ((0.92, 1.65), (3.52, 4.28), (5.38, 2.18)):
        body.add_cylinder("SteelDark", (px, py, -0.35), 0.22, 0.22, 0.54, segments=16, bevel_caps=0.02, rot_x=math.pi * 0.5)

    # Twin main hydraulic boom lift cylinders + chrome piston rods
    for cz in (-0.56, -0.14):
        body.add_strut("SteelDark", (1.05, 1.38, cz), (1.88, 2.38, cz), 0.16, square=False, segments=12)
        body.add_strut("SteelBright", (1.88, 2.38, cz), (2.38, 2.98, cz), 0.09, square=False, segments=12)
    # Stick crowd hydraulic cylinder on top of boom
    body.add_strut("SteelDark", (2.15, 3.55, -0.35), (3.18, 4.38, -0.35), 0.17, square=False, segments=12)
    body.add_strut("SteelBright", (3.18, 4.38, -0.35), (3.58, 4.62, -0.35), 0.095, square=False, segments=12)
    # Bucket curl hydraulic cylinder along stick
    body.add_strut("SteelDark", (3.85, 4.35, -0.35), (4.65, 3.35, -0.35), 0.14, square=False, segments=12)
    body.add_strut("SteelBright", (4.65, 3.35, -0.35), (5.25, 2.60, -0.35), 0.08, square=False, segments=12)

    # Curved C-profile heavy steel digging bucket + side cutters + 5 forged teeth
    bucket_pts = [
        (5.22, 2.12),
        (5.78, 1.88),
        (6.22, 1.32),
        (6.48, 0.88),
        (6.32, 0.72),
        (5.72, 0.85),
        (5.28, 1.18),
        (5.05, 1.68),
    ]
    body.add_extruded_polygon("SteelDark", bucket_pts, 1.24, (0.0, 0.0, -0.35), plane="xy", bevel=0.03)
    for tz in (-0.82, -0.58, -0.35, -0.12, 0.12):
        tooth_pts = [(0.0, 0.08), (0.34, 0.02), (0.34, -0.05), (0.0, -0.08)]
        body.add_extruded_polygon("SteelBright", tooth_pts, 0.09, (6.42, 0.82, tz), plane="xy", bevel=0.01)

    tracks.to_object("Excavator_Tracks", mats)
    body.to_object("Excavator_Body", mats)
    export_glb(os.path.join(out_dir, "excavator.glb"))


def build_concrete_mixer(tex_dir: str, out_dir: str) -> None:
    """Heavy 6x4 European Concrete Transit Mixer with aero cab, dual rear axles & helical drum."""
    mats, mm = _fresh_scene(tex_dir)
    truck = ArchBMesh(mm)
    drum = ArchBMesh(mm)

    # Twin chassis rails + heavy front bumper with recessed headlamps
    for cz in (-0.52, 0.52):
        truck.add_box("SteelDark", (0.0, 0.88, cz), (7.65, 0.32, 0.24), bevel=0.02)
    truck.add_box("SteelDark", (0.0, 0.88, 0.0), (7.45, 0.26, 1.25), bevel=0.02)
    truck.add_box("SteelDark", (3.88, 0.74, 0.0), (0.38, 0.48, 2.38), bevel=0.04)
    truck.add_box("LedFloodlight", (4.08, 0.78, -0.82), (0.06, 0.18, 0.36), bevel=0.01)
    truck.add_box("LedFloodlight", (4.08, 0.78, 0.82), (0.06, 0.18, 0.36), bevel=0.01)

    # Aerodynamic European truck cab (contoured windshield rake)
    cab_pts = [
        (1.75, 1.02),
        (3.92, 1.02),
        (3.96, 1.85),
        (3.72, 2.92),
        (3.38, 3.06),
        (1.75, 3.06),
    ]
    truck.add_extruded_polygon("WhitePaint", cab_pts, 2.28, (0.0, 0.0, 0.0), plane="xy", bevel=0.06)
    # Recessed windshield + side windows + radiator grille slats
    truck.add_box("GlassCab", (3.86, 2.36, 0.0), (0.08, 0.92, 1.98), bevel=0.0, rot_z=0.22)
    for sz in (-1.15, 1.15):
        truck.add_box("GlassCab", (2.85, 2.38, sz), (1.18, 0.78, 0.05), bevel=0.0)
        # Side mirror assembly
        truck.add_box("SteelDark", (3.65, 2.25, sz * 1.15), (0.14, 0.42, 0.12), bevel=0.015)
        truck.add_strut("SteelDark", (3.55, 2.48, sz), (3.65, 2.42, sz * 1.15), 0.035, square=False, segments=6)
    # Horizontal radiator grille bars
    for gy in (1.24, 1.40, 1.56, 1.72):
        truck.add_box("SteelDark", (3.96, gy, 0.0), (0.08, 0.08, 1.62), bevel=0.01)
    truck.add_box("SafetyOrange", (2.68, 3.16, 0.0), (0.36, 0.16, 0.92), bevel=0.02)

    # Side fuel tank & mudguards
    truck.add_cylinder("SteelBright", (0.95, 0.92, 0.92), 0.30, 0.30, 1.25, segments=16, rot_z=math.pi * 0.5)
    for rz in (-1.08, 1.08):
        truck.add_box("SteelDark", (-2.20, 1.20, rz), (2.75, 0.10, 0.62), bevel=0.015)

    # 6 Heavy tires (single front steer + dual tandem rear axles) with recessed rims & lug hubs
    for wx in (2.82, -1.55, -2.85):
        for wz in (-1.08, 1.08):
            is_rear = wx < 0
            tire_w = 0.54 if is_rear else 0.40
            truck.add_cylinder("RubberTire", (wx, 0.55, wz), 0.55, 0.55, tire_w, segments=22, bevel_caps=0.06, rot_x=math.pi * 0.5)
            truck.add_cylinder("SteelBright", (wx, 0.55, wz), 0.30, 0.30, tire_w + 0.04, segments=16, bevel_caps=0.02, rot_x=math.pi * 0.5)
            truck.add_cylinder("SteelDark", (wx, 0.55, wz), 0.14, 0.14, tire_w + 0.09, segments=12, rot_x=math.pi * 0.5)

    # Rear mixing pedestal, charge hopper, water tank & articulated discharge chute
    truck.add_box("SteelDark", (-3.55, 1.88, 0.0), (0.58, 1.85, 1.58), bevel=0.03)
    truck.add_cylinder("SteelDark", (-3.58, 3.12, 0.0), 0.24, 0.58, 0.68, segments=16)  # charge hopper cone
    truck.add_box("CraneYellow", (-4.22, 1.48, 0.0), (1.45, 0.22, 0.48), bevel=0.025, rot_z=0.38)
    truck.add_cylinder("WhitePaint", (1.28, 2.38, 0.0), 0.40, 0.40, 1.62, segments=16, bevel_caps=0.04, rot_x=math.pi * 0.5)

    # --- SMOOTH LOFTED MIXING DRUM (local origin for clean rotation around X) ---
    drum.add_cylinder("WhitePaint", (-1.18, 0.0, 0.0), 0.86, 1.26, 1.68, segments=28, rot_z=-math.pi * 0.5)
    drum.add_cylinder("CraneYellow", (0.16, 0.0, 0.0), 1.26, 1.20, 1.06, segments=28, rot_z=-math.pi * 0.5)
    drum.add_cylinder("WhitePaint", (1.26, 0.0, 0.0), 1.20, 0.66, 1.26, segments=28, rot_z=-math.pi * 0.5)
    # Raised bolted steel roller ring + drive collar ribs
    for rx, rr in ((-0.88, 1.25), (0.16, 1.28), (0.98, 1.23)):
        drum.add_cylinder("SteelDark", (rx, 0.0, 0.0), rr, rr, 0.14, segments=28, bevel_caps=0.02, rot_z=-math.pi * 0.5)

    truck.to_object("Mixer_Truck", mats)
    drum.to_object("Mixer_Drum", mats)
    export_glb(os.path.join(out_dir, "concrete_mixer.glb"))


def build_aurelia_pavilion(tex_dir: str, out_dir: str) -> None:
    """
    Signature Showcase #2: Aurelia Cultural Pavilion.
    Cantilevered board-formed concrete slabs, real mullioned curtain-wall atrium,
    26 vertical Douglas-fir brise-soleil louvers, glass sky terrace & organic branching trees.
    """
    mats, mm = _fresh_scene(tex_dir)
    b = ArchBMesh(mm)

    # Broad stepped architectural travertine/concrete plinth + entrance stairs
    b.add_box("ConcreteDark", (0.0, 0.30, 0.0), (18.4, 0.60, 13.4), bevel=0.05, uv_scale=0.16)
    b.add_box("ConcreteLight", (0.0, 0.72, 0.35), (16.6, 0.32, 11.6), bevel=0.04, uv_scale=0.18)
    for si in range(3):
        b.add_box("ConcreteLight", (0.0, 0.22 + si * 0.20, 6.25 - si * 0.42), (6.4, 0.20, 0.48), bevel=0.015)

    # Ground gallery board-formed shear walls + real mullioned curtain-wall facades
    b.add_box("ConcreteLight", (-7.15, 3.25, 0.0), (0.68, 4.85, 10.2), bevel=0.045, uv_scale=0.14)
    b.add_box("ConcreteLight", (7.15, 3.25, -1.8), (0.68, 4.85, 6.4), bevel=0.045, uv_scale=0.14)
    b.add_curtain_wall_strip((0.0, 3.12, 4.65), 13.8, 4.55, axis="z", facing=1, bays=9, spandrel_h=0.35, fin_depth=0.18)
    b.add_curtain_wall_strip((0.0, 3.12, -4.65), 13.8, 4.55, axis="z", facing=-1, bays=9, spandrel_h=0.35, fin_depth=0.18)
    b.add_curtain_wall_strip((6.78, 3.12, 2.7), 3.9, 4.55, axis="x", facing=1, bays=3, spandrel_h=0.35, fin_depth=0.16)
    # Recessed warm acoustic timber ceiling + subtle warm interior lighting
    b.add_box("TimberFormwork", (0.0, 5.28, 0.0), (13.4, 0.14, 8.6), bevel=0.01, uv_scale=0.35)
    b.add_box("InteriorWarmGlow", (0.0, 5.16, 0.0), (10.8, 0.08, 2.2), bevel=0.0)

    # Dramatic cantilevered upper concrete box shifted +1.6m on +X
    b.add_box("ConcreteLight", (1.6, 5.75, 0.0), (18.0, 0.66, 10.9), bevel=0.05, uv_scale=0.14)
    b.add_box("BronzeArchitectural", (1.6, 5.40, 0.0), (17.9, 0.08, 10.8), bevel=0.01)
    b.add_curtain_wall_strip((1.8, 8.02, 4.56), 16.0, 3.92, axis="z", facing=1, bays=10, spandrel_h=0.32, fin_depth=0.14)
    b.add_curtain_wall_strip((1.8, 8.02, -4.56), 16.0, 3.92, axis="z", facing=-1, bays=10, spandrel_h=0.32, fin_depth=0.14)
    b.add_curtain_wall_strip((-6.2, 8.02, 0.0), 9.1, 3.92, axis="x", facing=-1, bays=6, spandrel_h=0.32, fin_depth=0.14)
    b.add_curtain_wall_strip((9.8, 8.02, 0.0), 9.1, 3.92, axis="x", facing=1, bays=6, spandrel_h=0.32, fin_depth=0.14)
    b.add_box("InteriorWarmGlow", (1.8, 9.72, 0.0), (12.8, 0.08, 2.6), bevel=0.0)
    b.add_box("ConcreteLight", (1.6, 10.28, 0.0), (18.6, 0.68, 11.4), bevel=0.05, uv_scale=0.14)

    # 25 precision Douglas-fir architectural brise-soleil louvers across upper facade
    for i in range(25):
        lx = -6.0 + i * 0.65
        b.add_box("TimberFormwork", (lx, 8.02, 4.86), (0.11, 3.92, 0.42), bevel=0.015, rot_y=0.22, uv_scale=0.4)
        b.add_box("TimberFormwork", (lx, 8.02, -4.86), (0.11, 3.92, 0.42), bevel=0.015, rot_y=-0.22, uv_scale=0.4)

    # Third-tier recessed penthouse pavilion + laminated glass sky terrace balustrade
    b.add_curtain_wall_strip((-1.5, 12.15, 2.82), 9.8, 3.12, axis="z", facing=1, bays=6, spandrel_h=0.28, fin_depth=0.14)
    b.add_curtain_wall_strip((-1.5, 12.15, -3.82), 9.8, 3.12, axis="z", facing=-1, bays=6, spandrel_h=0.28, fin_depth=0.14)
    b.add_curtain_wall_strip((-6.4, 12.15, -0.5), 6.64, 3.12, axis="x", facing=-1, bays=4, spandrel_h=0.28, fin_depth=0.14)
    b.add_curtain_wall_strip((3.4, 12.15, -0.5), 6.64, 3.12, axis="x", facing=1, bays=4, spandrel_h=0.28, fin_depth=0.14)
    b.add_box("ConcreteLight", (-1.5, 13.98, -0.5), (11.4, 0.56, 8.0), bevel=0.045, uv_scale=0.16)

    # Glass sky terrace balustrade around east roof deck
    b.add_box("GlassCurtain", (6.8, 11.15, 5.45), (7.6, 1.05, 0.04), bevel=0.0)
    b.add_box("GlassCurtain", (10.6, 11.15, 0.0), (0.04, 1.05, 10.9), bevel=0.0)
    b.add_box("SteelDark", (6.8, 11.68, 5.45), (7.65, 0.05, 0.07), bevel=0.008)
    b.add_box("SteelDark", (10.6, 11.68, 0.0), (0.07, 0.05, 10.95), bevel=0.008)

    # Chamfered courtyard planter & sculpted organic branching architectural trees
    b.add_box("ConcreteDark", (6.5, 10.96, 0.0), (4.6, 0.72, 7.2), bevel=0.04)
    for idx, tz in enumerate((-2.15, 0.0, 2.15)):
        b.add_organic_tree((6.5, 11.30, tz), height=3.35 + (idx % 2) * 0.45, crown_radius=1.08, seed=idx + 3)

    b.to_object("Aurelia_Pavilion", mats)
    export_glb(os.path.join(out_dir, "aurelia_pavilion.glb"))


def build_vanguard_hub(tex_dir: str, out_dir: str) -> None:
    """
    Signature Showcase #3: Vanguard Diagrid Transit Hub.
    Sculpted tapered concrete V-piers with steel pin clevises, exposed tubular diagrid truss
    with circular node gusset rings, arched skylight vault & mullioned low-iron concourse.
    """
    mats, mm = _fresh_scene(tex_dir)
    b = ArchBMesh(mm)
    span_x = 20.0
    width_z = 9.2
    deck_y = 3.8
    roof_y = 9.4

    # Beveled granite/concrete transit plinth
    b.add_box("ConcreteDark", (0.0, 0.25, 0.0), (span_x + 2.8, 0.50, width_z + 2.8), bevel=0.05, uv_scale=0.16)

    # 8 sculpted tapered concrete V-piers + heavy steel pin-clevis bridge bearings
    for px in (-7.2, 7.2):
        for pz in (-width_z * 0.40, width_z * 0.40):
            b.add_box("ConcreteDark", (px, 0.62, pz), (1.45, 0.36, 1.35), bevel=0.04)
            b.add_strut("ConcreteLight", (px, 0.65, pz), (px - 1.45, deck_y - 0.15, pz), 0.72, square=True, bevel=0.05)
            b.add_strut("ConcreteLight", (px, 0.65, pz), (px + 1.45, deck_y - 0.15, pz), 0.72, square=True, bevel=0.05)
            # Pin clevis steel bearings at V-pier heads
            for ox in (-1.45, 1.45):
                b.add_cylinder("SteelBright", (px + ox, deck_y - 0.22, pz), 0.24, 0.24, 0.84, segments=14, rot_x=math.pi * 0.5)

    # Elevated cantilevered concourse deck + ribbed soffit + warm recessed linear light strip
    b.add_box("ConcreteLight", (0.0, deck_y, 0.0), (span_x, 0.56, width_z), bevel=0.045, uv_scale=0.16)
    b.add_box("LedFloodlight", (0.0, deck_y - 0.31, 0.0), (span_x - 3.6, 0.08, 0.48), bevel=0.0)

    # Longitudinal top & bottom H-section chord girders
    for sz in (-width_z * 0.48, width_z * 0.48):
        b.add_ibeam("SteelDark", (0.0, deck_y + 0.40, sz), span_x + 0.2, 0.42, 0.28, 0.065, axis="x")
        b.add_ibeam("SteelDark", (0.0, roof_y, sz), span_x + 0.2, 0.42, 0.28, 0.065, axis="x")

    # Exposed architectural tubular steel diagrid truss bays + circular welded gusset nodes
    n_bays = 6
    bx_step = span_x / n_bays
    for i in range(n_bays):
        x0 = -span_x * 0.5 + i * bx_step
        x1 = x0 + bx_step
        xm = (x0 + x1) * 0.5
        for sz in (-width_z * 0.48, width_z * 0.48):
            b.add_strut("SteelDark", (x0, deck_y + 0.40, sz), (xm, roof_y, sz), 0.24, square=False, segments=12)
            b.add_strut("SteelDark", (x1, deck_y + 0.40, sz), (xm, roof_y, sz), 0.24, square=False, segments=12)
            b.add_strut("SteelDark", (x0, roof_y, sz), (xm, deck_y + 0.40, sz), 0.18, square=False, segments=10)
            b.add_strut("SteelDark", (x1, roof_y, sz), (xm, deck_y + 0.40, sz), 0.18, square=False, segments=10)
            # Welded circular steel node gusset discs at mid-crossing & apex
            b.add_cylinder("SteelBright", (xm, roof_y, sz), 0.26, 0.26, 0.28, segments=16, rot_x=math.pi * 0.5)
            b.add_cylinder("SteelDark", (x0, deck_y + 0.40, sz), 0.24, 0.24, 0.28, segments=16, rot_x=math.pi * 0.5)
        # Vaulted arched roof ribs
        b.add_strut("SteelDark", (x0, roof_y, -width_z * 0.48), (x0, roof_y + 0.78, 0.0), 0.20, square=True, bevel=0.02)
        b.add_strut("SteelDark", (x0, roof_y, width_z * 0.48), (x0, roof_y + 0.78, 0.0), 0.20, square=True, bevel=0.02)
    b.add_strut("SteelDark", (span_x * 0.5, roof_y, -width_z * 0.48), (span_x * 0.5, roof_y + 0.78, 0.0), 0.20)
    b.add_strut("SteelDark", (span_x * 0.5, roof_y, width_z * 0.48), (span_x * 0.5, roof_y + 0.78, 0.0), 0.20)
    b.add_box("SteelDark", (0.0, roof_y + 0.78, 0.0), (span_x, 0.22, 0.26), bevel=0.02)
    # Vaulted skylight glass roof planes
    b.add_box("GlassCurtain", (0.0, roof_y + 0.36, -width_z * 0.23), (span_x - 0.6, 0.05, width_z * 0.48), bevel=0.0, rot_x=-0.17)
    b.add_box("GlassCurtain", (0.0, roof_y + 0.36, width_z * 0.23), (span_x - 0.6, 0.05, width_z * 0.48), bevel=0.0, rot_x=0.17)

    # Recessed mullioned concourse glazing + warm timber acoustic ceiling strip
    cy_conc = (deck_y + roof_y) * 0.5 + 0.1
    ch_conc = roof_y - deck_y - 0.65
    b.add_curtain_wall_strip((0.0, cy_conc, width_z * 0.44), span_x - 0.9, ch_conc, axis="z", facing=1, bays=12, spandrel_h=0.35, fin_depth=0.12)
    b.add_curtain_wall_strip((0.0, cy_conc, -width_z * 0.44), span_x - 0.9, ch_conc, axis="z", facing=-1, bays=12, spandrel_h=0.35, fin_depth=0.12)
    b.add_curtain_wall_strip((-span_x * 0.48, cy_conc, 0.0), width_z - 0.9, ch_conc, axis="x", facing=-1, bays=5, spandrel_h=0.35, fin_depth=0.12)
    b.add_curtain_wall_strip((span_x * 0.48, cy_conc, 0.0), width_z - 0.9, ch_conc, axis="x", facing=1, bays=5, spandrel_h=0.35, fin_depth=0.12)
    b.add_box("InteriorWarmGlow", (0.0, roof_y - 0.48, 0.0), (span_x - 3.4, 0.10, 1.8), bevel=0.0)

    # Patinated architectural bronze portal ribs at both ends
    for px in (-span_x * 0.5, span_x * 0.5):
        b.add_box("BronzeArchitectural", (px, (deck_y + roof_y) * 0.5, -width_z * 0.48), (0.30, roof_y - deck_y, 0.36), bevel=0.03)
        b.add_box("BronzeArchitectural", (px, (deck_y + roof_y) * 0.5, width_z * 0.48), (0.30, roof_y - deck_y, 0.36), bevel=0.03)

    b.to_object("Vanguard_Hub", mats)
    export_glb(os.path.join(out_dir, "vanguard_hub.glb"))


def build_site_props_and_context(tex_dir: str, out_dir: str) -> None:
    """Modular site architecture, instanced street furniture, and metropolitan context towers."""
    # 1. TWO-STORY CORRUGATED STEEL BIM FIELD COMMAND OFFICE
    mats, mm = _fresh_scene(tex_dir)
    office = ArchBMesh(mm)
    office.add_box("ConcreteDark", (0.0, 0.16, 0.0), (8.4, 0.32, 3.8), bevel=0.03)
    office.add_box("CorrugatedSteel", (0.0, 1.72, 0.0), (7.6, 2.8, 3.1), bevel=0.04, uv_scale=0.55)
    office.add_box("CorrugatedSteel", (0.4, 4.58, 0.0), (6.8, 2.8, 3.1), bevel=0.04, uv_scale=0.55)
    # Corner structural steel frame posts + patinated bronze architectural fascia
    for cx in (-3.78, 3.78):
        for cz in (-1.53, 1.53):
            office.add_box("SteelDark", (cx, 1.72, cz), (0.18, 2.84, 0.18), bevel=0.02)
    office.add_box("BronzeArchitectural", (0.0, 3.16, 0.0), (7.78, 0.16, 3.28), bevel=0.02)
    office.add_box("BronzeArchitectural", (0.4, 6.02, 0.0), (6.98, 0.16, 3.28), bevel=0.02)
    # Recessed mullioned observation windows
    office.add_curtain_wall_strip((0.0, 1.88, 1.56), 5.2, 1.48, axis="z", facing=1, bays=4, spandrel_h=0.14, fin_depth=0.08)
    office.add_box("InteriorWarmGlow", (0.0, 2.28, 1.25), (4.6, 0.08, 0.45), bevel=0.0)
    office.add_curtain_wall_strip((0.4, 4.68, 1.56), 4.6, 1.48, axis="z", facing=1, bays=4, spandrel_h=0.14, fin_depth=0.08)
    office.add_box("InteriorWarmGlow", (0.4, 5.08, 1.25), (4.0, 0.08, 0.45), bevel=0.0)
    # Roof HVAC condensers
    for hx in (-1.6, 1.4):
        office.add_box("SteelDark", (hx, 6.45, -0.45), (1.05, 0.72, 0.85), bevel=0.03)
    # Detailed exterior steel staircase with individual treads, stringers & tubular handrails
    office.add_box("SteelDark", (-3.95, 3.16, 0.85), (1.45, 0.14, 1.45), bevel=0.015)
    office.add_strut("SteelDark", (-4.65, 0.30, 1.38), (-3.55, 3.16, 1.38), 0.16)
    office.add_strut("SteelDark", (-4.65, 0.30, 0.36), (-3.55, 3.16, 0.36), 0.16)
    for st in range(10):
        frac = (st + 0.5) / 10.0
        sx = -4.60 + frac * 1.05
        sy = 0.36 + frac * 2.75
        office.add_box("SteelBright", (sx, sy, 0.87), (0.28, 0.05, 0.96), bevel=0.008)
    # Handrail along stair + upper landing
    office.add_strut("SteelBright", (-4.65, 1.25, 1.42), (-3.55, 4.12, 1.42), 0.045, square=False, segments=8)
    office.add_strut("SteelBright", (-4.65, 3.16, 1.54), (-4.65, 4.12, 1.54), 0.045, square=False, segments=8)
    office.add_strut("SteelBright", (-4.65, 4.12, 1.54), (-3.25, 4.12, 1.54), 0.045, square=False, segments=8)
    office.to_object("Site_Office", mats)
    export_glb(os.path.join(out_dir, "site_office.glb"))

    # 2. STACKED STEEL H-BEAMS ON TIMBER DUNNAGE
    mats, mm = _fresh_scene(tex_dir)
    beams = ArchBMesh(mm)
    for dx in (-2.2, 0.0, 2.2):
        beams.add_box("TimberFormwork", (dx, 0.12, 0.0), (0.26, 0.24, 2.65), bevel=0.02, uv_scale=0.5)
    for row in range(2):
        for bi in range(4):
            bz = -0.92 + bi * 0.61
            by = 0.45 + row * 0.46
            beams.add_ibeam("SteelCorten" if (row + bi) % 2 == 0 else "SteelDark", (0.0, by, bz), 6.4, 0.40, 0.26, 0.055, axis="x")
    beams.to_object("Beam_Stack", mats)
    export_glb(os.path.join(out_dir, "beam_stack.glb"))

    # 3. AUTHENTIC SLOPED NEW JERSEY CONCRETE BARRIER
    mats, mm = _fresh_scene(tex_dir)
    barrier = ArchBMesh(mm)
    nj_pts = [
        (-0.34, 0.0),
        (0.34, 0.0),
        (0.34, 0.14),
        (0.18, 0.36),
        (0.12, 0.92),
        (-0.12, 0.92),
        (-0.18, 0.36),
        (-0.34, 0.14),
    ]
    barrier.add_extruded_polygon("ConcreteLight", nj_pts, 2.82, (0.0, 0.0, 0.0), plane="zy", bevel=0.025, uv_scale=0.35)
    barrier.add_box("HazardStripe", (0.0, 0.96, 0.0), (2.76, 0.10, 0.22), bevel=0.015)
    barrier.to_object("Jersey_Barrier", mats)
    export_glb(os.path.join(out_dir, "jersey_barrier.glb"))

    # 4. PORTABLE TOWED LED FLOODLIGHT TOWER
    mats, mm = _fresh_scene(tex_dir)
    light = ArchBMesh(mm)
    light.add_box("CraneYellow", (0.0, 0.72, 0.0), (1.72, 0.92, 1.08), bevel=0.05)
    light.add_box("SteelDark", (0.0, 0.28, 0.0), (2.05, 0.16, 1.12), bevel=0.02)
    light.add_strut("SteelDark", (1.02, 0.28, 0.0), (1.72, 0.36, 0.0), 0.09)
    for wz in (-0.64, 0.64):
        light.add_cylinder("RubberTire", (0.0, 0.34, wz), 0.34, 0.34, 0.22, segments=16, bevel_caps=0.03, rot_x=math.pi * 0.5)
        light.add_cylinder("SteelBright", (0.0, 0.34, wz), 0.16, 0.16, 0.25, segments=12, rot_x=math.pi * 0.5)
    # Telescoping 2-stage chrome mast
    light.add_cylinder("SteelDark", (0.0, 2.35, 0.0), 0.085, 0.080, 2.75, segments=12)
    light.add_cylinder("SteelBright", (0.0, 5.15, 0.0), 0.062, 0.055, 3.15, segments=12)
    light.add_box("SteelDark", (0.0, 6.72, 0.0), (1.42, 0.10, 0.10), bevel=0.01)
    for fx in (-0.42, 0.42):
        light.add_box("SteelDark", (fx, 6.84, 0.0), (0.56, 0.36, 0.20), bevel=0.025, rot_x=0.18)
        light.add_box("LedFloodlight", (fx, 6.82, 0.11), (0.48, 0.28, 0.04), bevel=0.0, rot_x=0.18)
    light.to_object("Light_Tower", mats)
    export_glb(os.path.join(out_dir, "light_tower.glb"))

    # 5. ARCHITECTURAL URBAN BOULEVARD STREETLAMP
    mats, mm = _fresh_scene(tex_dir)
    lamp = ArchBMesh(mm)
    lamp.add_cylinder("SteelDark", (0.0, 0.32, 0.0), 0.22, 0.16, 0.64, segments=14, bevel_caps=0.02)
    lamp.add_cylinder("SteelDark", (0.0, 4.10, 0.0), 0.105, 0.068, 7.15, segments=14)
    # Tapered cantilever luminaire arm + slimline LED head
    arm_pts = [(-0.06, 0.0), (1.85, 0.22), (1.85, 0.32), (-0.06, 0.18)]
    lamp.add_extruded_polygon("SteelDark", arm_pts, 0.14, (0.0, 7.50, 0.0), plane="xy", bevel=0.015)
    lamp.add_box("SteelDark", (1.48, 7.72, 0.0), (0.86, 0.10, 0.30), bevel=0.02)
    lamp.add_box("LedFloodlight", (1.48, 7.66, 0.0), (0.68, 0.04, 0.22), bevel=0.0)
    lamp.to_object("Street_Lamp", mats)
    export_glb(os.path.join(out_dir, "street_lamp.glb"))

    # 6. ARCHITECTURAL METROPOLITAN CONTEXT TOWERS (FOR INSTANCING — REPLACES PLAIN BOX SKYLINE!)
    for variant, fname in (("A", "context_tower_a.glb"), ("B", "context_tower_b.glb")):
        mats, mm = _fresh_scene(tex_dir)
        ct = ArchBMesh(mm)
        # Normalized 16m x 36m x 16m refined architectural massing with setbacks, recessed glass & pilasters
        w_c, d_c = 16.0, 14.0
        h_lower = 24.0 if variant == "A" else 18.0
        h_upper = 12.0 if variant == "A" else 18.0

        # Lower podium-tower mass with vertical stone pilasters & recessed spandrel glass
        ct.add_box("ContextGlass", (0.0, h_lower * 0.5, 0.0), (w_c - 0.55, h_lower - 0.4, d_c - 0.55), bevel=0.0)
        # Horizontal floor slab bands
        n_low = int(h_lower // 3.5)
        for fi in range(n_low + 1):
            fy = fi * (h_lower / n_low)
            ct.add_box("ContextFacade", (0.0, fy + 0.22, 0.0), (w_c, 0.48, d_c), bevel=0.03, uv_scale=0.14)
        # Vertical architectural piers on all 4 sides
        for px in (-w_c * 0.48, -w_c * 0.16, w_c * 0.16, w_c * 0.48):
            ct.add_box("ContextFacade", (px, h_lower * 0.5, d_c * 0.48), (0.58, h_lower, 0.52), bevel=0.03)
            ct.add_box("ContextFacade", (px, h_lower * 0.5, -d_c * 0.48), (0.58, h_lower, 0.52), bevel=0.03)
        for pz in (-d_c * 0.48, 0.0, d_c * 0.48):
            ct.add_box("ContextFacade", (-w_c * 0.48, h_lower * 0.5, pz), (0.52, h_lower, 0.58), bevel=0.03)
            ct.add_box("ContextFacade", (w_c * 0.48, h_lower * 0.5, pz), (0.52, h_lower, 0.58), bevel=0.03)

        # Stepped upper crown volume
        uw = w_c * (0.76 if variant == "A" else 0.84)
        ud = d_c * (0.78 if variant == "A" else 0.82)
        uy0 = h_lower
        ct.add_box("ContextGlass", (0.0, uy0 + h_upper * 0.5, 0.0), (uw - 0.48, h_upper - 0.3, ud - 0.48), bevel=0.0)
        n_up = max(2, int(h_upper // 3.5))
        for fi in range(n_up + 1):
            fy = uy0 + fi * (h_upper / n_up)
            ct.add_box("ContextFacade", (0.0, fy + 0.2, 0.0), (uw, 0.44, ud), bevel=0.03, uv_scale=0.14)
        for px in (-uw * 0.48, 0.0, uw * 0.48):
            ct.add_box("ContextFacade", (px, uy0 + h_upper * 0.5, ud * 0.48), (0.48, h_upper, 0.44), bevel=0.025)
            ct.add_box("ContextFacade", (px, uy0 + h_upper * 0.5, -ud * 0.48), (0.48, h_upper, 0.44), bevel=0.025)
        # Rooftop parapet & mechanical penthouse
        ct.add_box("ContextFacade", (0.0, uy0 + h_upper + 1.1, 0.0), (uw * 0.52, 2.2, ud * 0.52), bevel=0.04)

        ct.to_object(f"Context_Tower_{variant}", mats)
        export_glb(os.path.join(out_dir, fname))

    # 7. ARCHITECTURAL BOULEVARD TREE (FOR INSTANCING ALONG AVENUES & PLAZA)
    mats, mm = _fresh_scene(tex_dir)
    tree = ArchBMesh(mm)
    tree.add_box("ConcreteDark", (0.0, 0.08, 0.0), (1.75, 0.16, 1.75), bevel=0.025)
    tree.add_box("SteelDark", (0.0, 0.16, 0.0), (1.42, 0.04, 1.42), bevel=0.008)
    tree.add_organic_tree((0.0, 0.16, 0.0), height=5.8, crown_radius=1.85, seed=7)
    tree.to_object("Street_Tree", mats)
    export_glb(os.path.join(out_dir, "street_tree.glb"))


def main() -> None:
    root = os.path.dirname(SCRIPT_DIR)
    tex_dir = os.path.join(root, "scripts", "textures")
    out_dir = os.path.join(root, "public", "models")
    os.makedirs(out_dir, exist_ok=True)

    print("Building STRATA architectural 3D assets with Blender 5.3 + Draco + WebP PBR...")
    build_hero_tower(tex_dir, out_dir)
    build_tower_crane(tex_dir, out_dir)
    build_excavator(tex_dir, out_dir)
    build_concrete_mixer(tex_dir, out_dir)
    build_aurelia_pavilion(tex_dir, out_dir)
    build_vanguard_hub(tex_dir, out_dir)
    build_site_props_and_context(tex_dir, out_dir)

    files = sorted(f for f in os.listdir(out_dir) if f.endswith(".glb"))
    total_kb = 0.0
    print(f"\nExported {len(files)} Blender 5.3 Draco-compressed PBR glTF 2.0 assets:")
    for f in files:
        kb = os.path.getsize(os.path.join(out_dir, f)) / 1024.0
        total_kb += kb
        print(f"  - {f:28s} {kb:7.1f} KB")
    print(f"Total compressed 3D asset payload: {total_kb / 1024.0:.2f} MB")


if __name__ == "__main__":
    main()
