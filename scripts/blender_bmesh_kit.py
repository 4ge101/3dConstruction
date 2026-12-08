"""
Professional Blender 5.3 BMesh Architectural & Hard-Surface Modeling Toolkit for STRATA.
All geometry coordinates are authored in Three.js Y-up meters (X right, Y up, Z forward)
and transformed exactly into Blender Z-up space via proper +90° X rotation so glTF export
(export_yup=True) aligns to the millimeter with the Three.js scene.
"""

from __future__ import annotations

import math
import os
from typing import Dict, List, Optional, Sequence, Tuple

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


def to_bl_vec(x: float, y: float, z: float) -> Vector:
    """Convert Three.js Y-up (x, y, z) to Blender Z-up (x, -z, y)."""
    return Vector((x, -z, y))


def to_bl_rot(rot_x: float = 0.0, rot_y: float = 0.0, rot_z: float = 0.0) -> Matrix:
    """
    Convert Three.js Euler XYZ rotations (radians) into Blender Z-up rotation matrix.
    Since T = RotX(+pi/2), rx -> rx, ry (Three Y-up) -> rz (Blender Z-up), rz -> -ry.
    """
    # Apply in Three.js space then conjugate by T = RotX(+pi/2)
    m_three = Euler((rot_x, rot_y, rot_z), "XYZ").to_matrix().to_4x4()
    t_mat = Matrix.Rotation(math.pi * 0.5, 4, "X")
    return t_mat @ m_three @ t_mat.inverted()


def _create_pbr_material(
    name: str,
    tex_dir: str,
    tex_prefix: Optional[str] = None,
    base_color: Tuple[float, float, float, float] = (1.0, 1.0, 1.0, 1.0),
    metallic: float = 0.0,
    roughness: float = 0.65,
    normal_strength: float = 1.0,
    alpha: float = 1.0,
    blend_mode: str = "OPAQUE",
    double_sided: bool = False,
    emissive: Optional[Tuple[float, float, float]] = None,
    emissive_strength: float = 1.0,
    ior: float = 1.5,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    mat.use_backface_culling = not double_sided

    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new("ShaderNodeOutputMaterial")
    out.location = (500, 0)

    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 0)
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["IOR"].default_value = ior
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha

    if emissive is not None:
        bsdf.inputs["Emission Color"].default_value = (*emissive, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emissive_strength

    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    if tex_prefix:
        base_path = os.path.join(tex_dir, f"{tex_prefix}_base.png")
        rgh_path = os.path.join(tex_dir, f"{tex_prefix}_roughness.png")
        nrm_path = os.path.join(tex_dir, f"{tex_prefix}_normal.png")
        ao_path = os.path.join(tex_dir, f"{tex_prefix}_ao.png")

        if os.path.exists(base_path):
            img_base = bpy.data.images.load(base_path, check_existing=True)
            img_base.colorspace_settings.name = "sRGB"
            tex_base = nodes.new("ShaderNodeTexImage")
            tex_base.image = img_base
            tex_base.location = (-360, 260)

            if base_color[:3] != (1.0, 1.0, 1.0):
                mix_tint = nodes.new("ShaderNodeMix")
                mix_tint.data_type = "RGBA"
                mix_tint.blend_type = "MULTIPLY"
                mix_tint.inputs["Factor"].default_value = 1.0
                mix_tint.inputs[7].default_value = base_color
                mix_tint.location = (-60, 240)
                links.new(tex_base.outputs["Color"], mix_tint.inputs[6])
                links.new(mix_tint.outputs[2], bsdf.inputs["Base Color"])
            else:
                links.new(tex_base.outputs["Color"], bsdf.inputs["Base Color"])

        if os.path.exists(rgh_path):
            img_rgh = bpy.data.images.load(rgh_path, check_existing=True)
            img_rgh.colorspace_settings.name = "Non-Color"
            tex_rgh = nodes.new("ShaderNodeTexImage")
            tex_rgh.image = img_rgh
            tex_rgh.location = (-360, -20)
            links.new(tex_rgh.outputs["Color"], bsdf.inputs["Roughness"])

        if os.path.exists(nrm_path):
            img_nrm = bpy.data.images.load(nrm_path, check_existing=True)
            img_nrm.colorspace_settings.name = "Non-Color"
            tex_nrm = nodes.new("ShaderNodeTexImage")
            tex_nrm.image = img_nrm
            tex_nrm.location = (-360, -320)

            nrm_map = nodes.new("ShaderNodeNormalMap")
            nrm_map.inputs["Strength"].default_value = normal_strength
            nrm_map.location = (-80, -320)
            links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
            links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

        if os.path.exists(ao_path):
            # Wire glTF Material Output node so Blender glTF exporter embeds real occlusionTexture
            img_ao = bpy.data.images.load(ao_path, check_existing=True)
            img_ao.colorspace_settings.name = "Non-Color"
            tex_ao = nodes.new("ShaderNodeTexImage")
            tex_ao.image = img_ao
            tex_ao.location = (-360, -600)

            grp = bpy.data.node_groups.get("glTF Material Output")
            if grp is None:
                grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
                grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
            ao_node = nodes.new("ShaderNodeGroup")
            ao_node.node_tree = grp
            ao_node.location = (180, -480)
            links.new(tex_ao.outputs["Color"], ao_node.inputs["Occlusion"])

    if blend_mode == "BLEND":
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
        if hasattr(mat, "surface_render_method"):
            mat.surface_render_method = "BLENDED"

    return mat


def build_material_library(tex_dir: str) -> Tuple[List[bpy.types.Material], Dict[str, int]]:
    """Build the curated architectural PBR material palette and return (materials, name->index)."""
    specs = [
        (
            "ConcreteLight",
            dict(
                tex_prefix="concrete_architectural",
                metallic=0.02,
                roughness=0.82,
                normal_strength=0.85,
            ),
        ),
        (
            "ConcreteDark",
            dict(
                tex_prefix="concrete_cast_dark",
                metallic=0.03,
                roughness=0.88,
                normal_strength=0.95,
            ),
        ),
        (
            "SteelDark",
            dict(
                tex_prefix="steel_structural",
                metallic=0.84,
                roughness=0.38,
                normal_strength=0.65,
            ),
        ),
        (
            "SteelBright",
            dict(
                base_color=(0.76, 0.78, 0.81, 1.0),
                metallic=0.94,
                roughness=0.20,
            ),
        ),
        (
            "SteelCorten",
            dict(
                tex_prefix="steel_corten",
                metallic=0.58,
                roughness=0.62,
                normal_strength=0.9,
            ),
        ),
        (
            "BronzeArchitectural",
            dict(
                base_color=(0.56, 0.41, 0.25, 1.0),
                metallic=0.86,
                roughness=0.32,
            ),
        ),
        (
            "CraneYellow",
            dict(
                tex_prefix="crane_enamel",
                metallic=0.28,
                roughness=0.42,
                normal_strength=0.55,
            ),
        ),
        (
            "SafetyOrange",
            dict(
                base_color=(0.74, 0.29, 0.14, 1.0),
                metallic=0.14,
                roughness=0.48,
            ),
        ),
        (
            "TimberFormwork",
            dict(
                tex_prefix="timber_douglas_fir",
                metallic=0.0,
                roughness=0.72,
                normal_strength=0.9,
            ),
        ),
        (
            "CorrugatedSteel",
            dict(
                tex_prefix="corrugated_steel",
                metallic=0.72,
                roughness=0.46,
                normal_strength=1.25,
            ),
        ),
        (
            "GlassCurtain",
            dict(
                base_color=(0.16, 0.23, 0.27, 1.0),
                metallic=0.22,
                roughness=0.07,
                alpha=0.72,
                blend_mode="BLEND",
                double_sided=True,
                ior=1.52,
            ),
        ),
        (
            "GlassSpandrel",
            dict(
                base_color=(0.08, 0.11, 0.14, 1.0),
                metallic=0.35,
                roughness=0.14,
                ior=1.52,
            ),
        ),
        (
            "GlassCab",
            dict(
                base_color=(0.10, 0.15, 0.19, 1.0),
                metallic=0.18,
                roughness=0.06,
                alpha=0.76,
                blend_mode="BLEND",
                ior=1.52,
            ),
        ),
        (
            "InteriorWarmGlow",
            dict(
                base_color=(0.94, 0.79, 0.56, 1.0),
                metallic=0.0,
                roughness=0.85,
                emissive=(0.95, 0.72, 0.42),
                emissive_strength=1.35,
            ),
        ),
        (
            "LedFloodlight",
            dict(
                base_color=(0.98, 0.95, 0.88, 1.0),
                metallic=0.0,
                roughness=0.2,
                emissive=(1.0, 0.92, 0.76),
                emissive_strength=1.6,
            ),
        ),
        (
            "BeaconRed",
            dict(
                base_color=(0.82, 0.14, 0.10, 1.0),
                metallic=0.1,
                roughness=0.25,
                emissive=(0.95, 0.16, 0.10),
                emissive_strength=2.0,
            ),
        ),
        (
            "ScaffoldMesh",
            dict(
                base_color=(0.19, 0.24, 0.28, 1.0),
                metallic=0.08,
                roughness=0.88,
                alpha=0.42,
                blend_mode="BLEND",
                double_sided=True,
            ),
        ),
        (
            "RubberTire",
            dict(
                base_color=(0.08, 0.085, 0.09, 1.0),
                metallic=0.04,
                roughness=0.90,
            ),
        ),
        (
            "WhitePaint",
            dict(
                base_color=(0.86, 0.85, 0.82, 1.0),
                metallic=0.18,
                roughness=0.34,
            ),
        ),
        (
            "HazardStripe",
            dict(
                tex_prefix="hazard_industrial",
                metallic=0.12,
                roughness=0.58,
                normal_strength=0.5,
            ),
        ),
        (
            "BarkTree",
            dict(
                base_color=(0.24, 0.20, 0.16, 1.0),
                metallic=0.0,
                roughness=0.92,
            ),
        ),
        (
            "FoliageArchitectural",
            dict(
                base_color=(0.19, 0.27, 0.17, 1.0),
                metallic=0.0,
                roughness=0.84,
            ),
        ),
        (
            "ContextFacade",
            dict(
                tex_prefix="concrete_cast_dark",
                base_color=(0.44, 0.47, 0.52, 1.0),
                metallic=0.12,
                roughness=0.72,
                normal_strength=0.6,
            ),
        ),
        (
            "ContextGlass",
            dict(
                base_color=(0.11, 0.15, 0.20, 1.0),
                metallic=0.55,
                roughness=0.16,
            ),
        ),
    ]

    mats: List[bpy.types.Material] = []
    idx: Dict[str, int] = {}
    for i, (mname, kwargs) in enumerate(specs):
        mats.append(_create_pbr_material(mname, tex_dir, **kwargs))
        idx[mname] = i
    return mats, idx


class ArchBMesh:
    """High-precision BMesh builder with bevels, extrusions, smooth normals, and world-scale UVs."""

    def __init__(self, mat_map: Dict[str, int]) -> None:
        self.bm = bmesh.new()
        self.mat_map = mat_map
        self.uv_layer = self.bm.loops.layers.uv.new("UVMap")

    def _m(self, name: str) -> int:
        return self.mat_map[name]

    def _assign_faces(
        self,
        faces: Sequence[bmesh.types.BMFace],
        mat_name: str,
        smooth: bool = False,
        uv_scale: float = 0.25,
    ) -> None:
        mi = self._m(mat_name)
        uv_layer = self.uv_layer
        for f in faces:
            f.material_index = mi
            f.smooth = smooth
            n = f.normal
            ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
            for loop in f.loops:
                co = loop.vert.co
                if az >= ax and az >= ay:
                    u, v = co.x * uv_scale, co.y * uv_scale
                elif ax >= ay:
                    u, v = co.y * uv_scale, co.z * uv_scale
                else:
                    u, v = co.x * uv_scale, co.z * uv_scale
                loop[uv_layer].uv = (u, v)

    def add_box(
        self,
        mat_name: str,
        center: Tuple[float, float, float],
        size: Tuple[float, float, float],
        bevel: float = 0.025,
        bevel_segments: int = 1,
        rot_x: float = 0.0,
        rot_y: float = 0.0,
        rot_z: float = 0.0,
        uv_scale: float = 0.25,
    ) -> None:
        sx, sy, sz = size[0], size[1], size[2]  # Three.js X, Y_height, Z_depth
        # Create unit cube scaled in Blender coords (X=sx, Y=sz, Z=sy)
        scale_m = Matrix.Diagonal((sx, sz, sy, 1.0))
        ret = bmesh.ops.create_cube(self.bm, size=1.0, matrix=scale_m)
        verts = ret["verts"]
        faces = list({f for v in verts for f in v.link_faces})
        edges = list({e for v in verts for e in v.link_edges})

        # Clamp bevel so it never self-intersects thin geometry
        max_bev = min(sx, sy, sz) * 0.22
        actual_bev = min(bevel, max_bev)
        if actual_bev > 0.002:
            bev_res = bmesh.ops.bevel(
                self.bm,
                geom=edges,
                offset=actual_bev,
                segments=bevel_segments,
                profile=0.5,
                affect="EDGES",
                clamp_overlap=True,
            )
            verts = list({v for v in verts if v.is_valid} | set(bev_res["verts"]))
            faces = list({f for v in verts for f in v.link_faces})

        # Transform to world position & rotation
        xform = Matrix.Translation(to_bl_vec(*center)) @ to_bl_rot(rot_x, rot_y, rot_z)
        bmesh.ops.transform(self.bm, matrix=xform, verts=verts)
        self.bm.normal_update()
        self._assign_faces(faces, mat_name, smooth=False, uv_scale=uv_scale)

    def add_cylinder(
        self,
        mat_name: str,
        center: Tuple[float, float, float],
        radius_bottom: float,
        radius_top: float,
        height: float,
        segments: int = 18,
        bevel_caps: float = 0.0,
        rot_x: float = 0.0,
        rot_y: float = 0.0,
        rot_z: float = 0.0,
        smooth: bool = True,
        uv_scale: float = 0.35,
    ) -> None:
        ret = bmesh.ops.create_cone(
            self.bm,
            cap_ends=True,
            cap_tris=False,
            segments=segments,
            radius1=radius_bottom,
            radius2=radius_top,
            depth=height,
        )
        verts = ret["verts"]
        faces = list({f for v in verts for f in v.link_faces})

        if bevel_caps > 0.002:
            cap_edges = [
                e
                for e in {e for v in verts for e in v.link_edges}
                if len(e.link_faces) == 2
                and abs(e.link_faces[0].normal.dot(e.link_faces[1].normal)) < 0.3
            ]
            max_b = min(radius_bottom, radius_top, height * 0.4) * 0.35
            b_amt = min(bevel_caps, max_b)
            if cap_edges and b_amt > 0.002:
                bev = bmesh.ops.bevel(
                    self.bm,
                    geom=cap_edges,
                    offset=b_amt,
                    segments=1,
                    profile=0.5,
                    affect="EDGES",
                    clamp_overlap=True,
                )
                verts = list({v for v in verts if v.is_valid} | set(bev["verts"]))
                faces = list({f for v in verts for f in v.link_faces})

        xform = Matrix.Translation(to_bl_vec(*center)) @ to_bl_rot(rot_x, rot_y, rot_z)
        bmesh.ops.transform(self.bm, matrix=xform, verts=verts)
        self.bm.normal_update()

        mi = self._m(mat_name)
        uv_layer = self.uv_layer
        for f in faces:
            f.material_index = mi
            # Keep flat end caps crisp while curving barrel stays smooth
            is_cap = abs(f.normal.dot(xform.to_3x3() @ Vector((0, 0, 1)))) > 0.92
            f.smooth = smooth and (not is_cap)
            n = f.normal
            ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
            for loop in f.loops:
                co = loop.vert.co
                if az >= ax and az >= ay:
                    u, v = co.x * uv_scale, co.y * uv_scale
                elif ax >= ay:
                    u, v = co.y * uv_scale, co.z * uv_scale
                else:
                    u, v = co.x * uv_scale, co.z * uv_scale
                loop[uv_layer].uv = (u, v)

    def add_extruded_polygon(
        self,
        mat_name: str,
        points_2d: Sequence[Tuple[float, float]],
        depth: float,
        center: Tuple[float, float, float],
        plane: str = "xy",  # 'xy' (extrude along Three Z), 'zy' (extrude along Three X), 'xz' (extrude along Three Y)
        bevel: float = 0.02,
        rot_x: float = 0.0,
        rot_y: float = 0.0,
        rot_z: float = 0.0,
        smooth: bool = False,
        uv_scale: float = 0.3,
    ) -> None:
        """Extrude an arbitrary 2D architectural/mechanical profile polygon with clean bevels."""
        hd = depth * 0.5
        base_verts = []
        for px, py in points_2d:
            if plane == "xy":
                v3 = to_bl_vec(px, py, -hd)
            elif plane == "zy":
                v3 = to_bl_vec(-hd, py, px)
            else:  # 'xz'
                v3 = to_bl_vec(px, -hd, py)
            base_verts.append(self.bm.verts.new(v3))

        f0 = self.bm.faces.new(base_verts)
        res = bmesh.ops.extrude_face_region(self.bm, geom=[f0])
        ext_verts = [g for g in res["geom"] if isinstance(g, bmesh.types.BMVert)]

        if plane == "xy":
            delta = to_bl_vec(0.0, 0.0, depth)
        elif plane == "zy":
            delta = to_bl_vec(depth, 0.0, 0.0)
        else:
            delta = to_bl_vec(0.0, depth, 0.0)
        bmesh.ops.translate(self.bm, verts=ext_verts, vec=delta)

        all_verts = list(set(base_verts) | set(ext_verts))
        all_faces = list({f for v in all_verts for f in v.link_faces})
        bmesh.ops.recalc_face_normals(self.bm, faces=all_faces)

        if bevel > 0.002:
            edges = list({e for v in all_verts for e in v.link_edges})
            bev = bmesh.ops.bevel(
                self.bm,
                geom=edges,
                offset=min(bevel, depth * 0.22),
                segments=1,
                profile=0.5,
                affect="EDGES",
                clamp_overlap=True,
            )
            all_verts = list({v for v in all_verts if v.is_valid} | set(bev["verts"]))
            all_faces = list({f for v in all_verts for f in v.link_faces})

        xform = Matrix.Translation(to_bl_vec(*center)) @ to_bl_rot(rot_x, rot_y, rot_z)
        bmesh.ops.transform(self.bm, matrix=xform, verts=all_verts)
        self.bm.normal_update()
        self._assign_faces(all_faces, mat_name, smooth=smooth, uv_scale=uv_scale)

    def add_strut(
        self,
        mat_name: str,
        p0: Tuple[float, float, float],
        p1: Tuple[float, float, float],
        thickness: float,
        square: bool = True,
        segments: int = 10,
        bevel: float = 0.008,
        uv_scale: float = 0.35,
    ) -> None:
        a = to_bl_vec(*p0)
        b = to_bl_vec(*p1)
        d = b - a
        length = d.length
        if length < 1e-4:
            return
        mid = (a + b) * 0.5
        quat = Vector((0.0, 0.0, 1.0)).rotation_difference(d.normalized())

        if square:
            scale_m = Matrix.Diagonal((thickness, thickness, length, 1.0))
            ret = bmesh.ops.create_cube(self.bm, size=1.0, matrix=scale_m)
            verts = ret["verts"]
            if bevel > 0.001 and thickness > 0.05:
                edges = list({e for v in verts for e in v.link_edges})
                bev = bmesh.ops.bevel(
                    self.bm,
                    geom=edges,
                    offset=min(bevel, thickness * 0.16),
                    segments=1,
                    affect="EDGES",
                    clamp_overlap=True,
                )
                verts = list({v for v in verts if v.is_valid} | set(bev["verts"]))
            smooth = False
        else:
            r = thickness * 0.5
            ret = bmesh.ops.create_cone(
                self.bm,
                cap_ends=True,
                cap_tris=False,
                segments=segments,
                radius1=r,
                radius2=r,
                depth=length,
            )
            verts = ret["verts"]
            smooth = True

        faces = list({f for v in verts for f in v.link_faces})
        xform = Matrix.Translation(mid) @ quat.to_matrix().to_4x4()
        bmesh.ops.transform(self.bm, matrix=xform, verts=verts)
        self.bm.normal_update()
        self._assign_faces(faces, mat_name, smooth=smooth, uv_scale=uv_scale)

    def add_ibeam(
        self,
        mat_name: str,
        center: Tuple[float, float, float],
        length: float,
        height: float,
        width: float,
        thickness: float,
        axis: str = "x",
        bevel: float = 0.008,
    ) -> None:
        """True architectural H/I-section steel girder with chamfered flanges."""
        cx, cy, cz = center
        hw = max(0.02, height - 2.0 * thickness)
        if axis == "x":
            self.add_box(mat_name, (cx, cy + height * 0.5 - thickness * 0.5, cz), (length, thickness, width), bevel=bevel)
            self.add_box(mat_name, (cx, cy - height * 0.5 + thickness * 0.5, cz), (length, thickness, width), bevel=bevel)
            self.add_box(mat_name, (cx, cy, cz), (length, hw, thickness * 0.85), bevel=bevel * 0.5)
        elif axis == "z":
            self.add_box(mat_name, (cx, cy + height * 0.5 - thickness * 0.5, cz), (width, thickness, length), bevel=bevel)
            self.add_box(mat_name, (cx, cy - height * 0.5 + thickness * 0.5, cz), (width, thickness, length), bevel=bevel)
            self.add_box(mat_name, (cx, cy, cz), (thickness * 0.85, hw, length), bevel=bevel * 0.5)
        else:  # 'y' vertical H-column
            self.add_box(mat_name, (cx - width * 0.5 + thickness * 0.5, cy, cz), (thickness, length, height), bevel=bevel)
            self.add_box(mat_name, (cx + width * 0.5 - thickness * 0.5, cy, cz), (thickness, length, height), bevel=bevel)
            self.add_box(mat_name, (cx, cy, cz), (max(0.02, width - 2.0 * thickness), length, thickness * 0.85), bevel=bevel * 0.5)

    def add_curtain_wall_strip(
        self,
        center: Tuple[float, float, float],
        width: float,
        height: float,
        axis: str = "z",  # 'z' means facade lies in XY plane facing +/-Z; 'x' lies in ZY plane
        facing: int = 1,
        bays: int = 6,
        spandrel_h: float = 0.42,
        fin_depth: float = 0.24,
        fin_every: int = 2,
        mat_glass: str = "GlassCurtain",
        mat_frame: str = "SteelDark",
        mat_spandrel: str = "GlassSpandrel",
    ) -> None:
        """
        True architectural unitized curtain wall with recessed glass, extruded mullions,
        horizontal transom rails, spandrel shadow-box band, and deep vertical fins.
        """
        cx, cy, cz = center
        y_bot = cy - height * 0.5
        y_top = cy + height * 0.5
        glass_h = height - spandrel_h
        glass_cy = y_bot + glass_h * 0.5
        spandrel_cy = y_top - spandrel_h * 0.5
        sign = 1.0 if facing >= 0 else -1.0

        if axis == "z":
            # Recessed low-iron glass pane
            self.add_box(mat_glass, (cx, glass_cy, cz - sign * 0.04), (width - 0.06, glass_h - 0.04, 0.04), bevel=0.0)
            # Dark spandrel shadow-box panel hiding slab edge
            self.add_box(mat_spandrel, (cx, spandrel_cy, cz - sign * 0.02), (width, spandrel_h, 0.08), bevel=0.008)
            # Top, bottom & transom horizontal anodized rails
            self.add_box(mat_frame, (cx, y_bot + 0.04, cz + sign * 0.03), (width, 0.08, 0.14), bevel=0.008)
            self.add_box(mat_frame, (cx, y_top - spandrel_h, cz + sign * 0.04), (width, 0.09, 0.16), bevel=0.008)
            self.add_box(mat_frame, (cx, y_top - 0.03, cz + sign * 0.03), (width, 0.07, 0.14), bevel=0.008)
            # Vertical extruded mullions + deep architectural solar fins
            for i in range(bays + 1):
                mx = cx - width * 0.5 + (width * i / bays)
                is_fin = (fin_depth > 0.05) and (i % fin_every == 0)
                m_depth = fin_depth if is_fin else 0.14
                m_w = 0.09 if is_fin else 0.065
                self.add_box(
                    mat_frame,
                    (mx, cy, cz + sign * (m_depth * 0.5 - 0.03)),
                    (m_w, height, m_depth),
                    bevel=0.008,
                )
        else:
            self.add_box(mat_glass, (cx - sign * 0.04, glass_cy, cz), (0.04, glass_h - 0.04, width - 0.06), bevel=0.0)
            self.add_box(mat_spandrel, (cx - sign * 0.02, spandrel_cy, cz), (0.08, spandrel_h, width), bevel=0.008)
            self.add_box(mat_frame, (cx + sign * 0.03, y_bot + 0.04, cz), (0.14, 0.08, width), bevel=0.008)
            self.add_box(mat_frame, (cx + sign * 0.04, y_top - spandrel_h, cz), (0.16, 0.09, width), bevel=0.008)
            self.add_box(mat_frame, (cx + sign * 0.03, y_top - 0.03, cz), (0.14, 0.07, width), bevel=0.008)
            for i in range(bays + 1):
                mz = cz - width * 0.5 + (width * i / bays)
                is_fin = (fin_depth > 0.05) and (i % fin_every == 0)
                m_depth = fin_depth if is_fin else 0.14
                m_w = 0.09 if is_fin else 0.065
                self.add_box(
                    mat_frame,
                    (cx + sign * (m_depth * 0.5 - 0.03), cy, mz),
                    (m_depth, height, m_w),
                    bevel=0.008,
                )

    def add_organic_tree(
        self,
        base_pos: Tuple[float, float, float],
        height: float = 4.2,
        crown_radius: float = 1.45,
        seed: int = 1,
    ) -> None:
        """Sculpted architectural courtyard/street tree with branching limbs & organic layered canopy."""
        bx, by, bz = base_pos
        trunk_h = height * 0.48
        # Tapered main trunk
        self.add_cylinder("BarkTree", (bx, by + trunk_h * 0.5, bz), 0.13, 0.075, trunk_h, segments=9, smooth=True)

        # 4 branching limbs reaching into canopy
        fork_y = by + trunk_h * 0.85
        limb_angles = [0.4 + seed * 0.7, 2.0 + seed * 0.7, 3.6 + seed * 0.7, 5.1 + seed * 0.7]
        canopy_centers: List[Tuple[float, float, float, float]] = [
            (bx, by + height * 0.76, bz, crown_radius * 0.78),
        ]
        for idx, ang in enumerate(limb_angles):
            reach = crown_radius * (0.55 + (idx % 2) * 0.18)
            tip_y = by + height * (0.64 + (idx % 3) * 0.08)
            tx = bx + math.cos(ang) * reach
            tz = bz + math.sin(ang) * reach
            self.add_strut("BarkTree", (bx, fork_y, bz), (tx, tip_y, tz), 0.09, square=False, segments=7)
            canopy_centers.append((tx, tip_y + 0.18, tz, crown_radius * (0.54 + (idx % 2) * 0.1)))

        # Organic sculpted foliage clusters (subdivided icosphere with deterministic organic bump)
        for ci, (cx, cy, cz, rad) in enumerate(canopy_centers):
            ret = bmesh.ops.create_icosphere(self.bm, subdivisions=2, radius=rad)
            verts = ret["verts"]
            for vi, v in enumerate(verts):
                # Subtle organic asymmetric crown sculpting (flatter base, irregular lobes)
                n = v.co.normalized()
                lobe = 1.0 + 0.16 * math.sin(n.x * 3.8 + seed + ci) * math.cos(n.y * 3.2 - ci) + 0.1 * math.sin(n.z * 4.5 + seed * 2)
                v.co.x *= lobe
                v.co.y *= lobe
                v.co.z *= lobe * 0.76
            xform = Matrix.Translation(to_bl_vec(cx, cy, cz))
            bmesh.ops.transform(self.bm, matrix=xform, verts=verts)
            faces = list({f for v in verts for f in v.link_faces})
            self.bm.normal_update()
            self._assign_faces(faces, "FoliageArchitectural", smooth=True, uv_scale=0.5)

    def to_object(self, name: str, materials: Sequence[bpy.types.Material]) -> bpy.types.Object:
        mesh = bpy.data.meshes.new(name)
        self.bm.normal_update()
        self.bm.to_mesh(mesh)
        self.bm.free()

        for mat in materials:
            mesh.materials.append(mat)

        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        return obj


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def export_glb(filepath: str, draco_level: int = 6) -> None:
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="WEBP",
        export_image_quality=85,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=draco_level,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
        export_draco_texcoord_quantization=12,
    )
