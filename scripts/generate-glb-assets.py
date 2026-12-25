"""
Refined Procedural glTF 2.0 (.glb) Asset Generator for PROJECT: BELOW THE SURFACE.
Generates genuine binary .glb models into public/models/ with smooth normals,
proper UVs, named articulated sub-nodes (e.g., turtle flippers), and PBR materials:

  - coastal-shell.glb          : Logarithmic fluted spiral sea shell
  - sea-turtle.glb             : Anatomically proportioned sea turtle with named
                                 articulated front flippers for natural swimming strokes
  - manta-ray.glb              : Graceful wide-winged pelagic reef manta ray
  - coral-cluster.glb          : Multi-branching organic staghorn coral cluster
  - mediterranean-rotunda.glb  : Beveled fluted colonnade & ribbed mosaic dome shrine
  - robotics-artifact.glb      : Articulated multi-axis robotic manipulator & optical head
  - message-bottle.glb         : Curved antique sea-glass bottle, tapered cork & rolled scroll
"""

import json
import math
import os
import struct
from typing import List, Tuple

Vec3 = Tuple[float, float, float]
Vec2 = Tuple[float, float]


class MeshBuilder:
    def __init__(
        self,
        name: str,
        base_color: Tuple[float, float, float, float],
        roughness: float = 0.7,
        metallic: float = 0.05,
        emissive: Tuple[float, float, float] = (0.0, 0.0, 0.0),
        pivot: Vec3 = (0.0, 0.0, 0.0),
    ):
        self.name = name
        self.base_color = base_color
        self.roughness = roughness
        self.metallic = metallic
        self.emissive = emissive
        self.pivot = pivot
        self.positions: List[Vec3] = []
        self.normals: List[Vec3] = []
        self.uvs: List[Vec2] = []
        self.indices: List[int] = []

    def add_mesh(
        self, verts: List[Vec3], uvs: List[Vec2], tris: List[Tuple[int, int, int]]
    ):
        offset = len(self.positions)
        n_verts = len(verts)
        acc_normals = [[0.0, 0.0, 0.0] for _ in range(n_verts)]

        for a, b, c in tris:
            va, vb, vc = verts[a], verts[b], verts[c]
            ux, uy, uz = vb[0] - va[0], vb[1] - va[1], vb[2] - va[2]
            vx, vy, vz = vc[0] - va[0], vc[1] - va[1], vc[2] - va[2]
            nx = uy * vz - uz * vy
            ny = uz * vx - ux * vz
            nz = ux * vy - uy * vx
            for idx in (a, b, c):
                acc_normals[idx][0] += nx
                acc_normals[idx][1] += ny
                acc_normals[idx][2] += nz

        for i in range(n_verts):
            self.positions.append(verts[i])
            self.uvs.append(uvs[i])
            nx, ny, nz = acc_normals[i]
            length = math.sqrt(nx * nx + ny * ny + nz * nz) or 1.0
            self.normals.append((nx / length, ny / length, nz / length))

        for a, b, c in tris:
            self.indices.extend([offset + a, offset + b, offset + c])

    def add_lathe(
        self,
        profile: List[Tuple[float, float]],
        segments: int = 28,
        y_offset: float = 0.0,
        x_offset: float = 0.0,
        z_offset: float = 0.0,
        flute_amp: float = 0.0,
        flute_freq: int = 12,
    ):
        verts: List[Vec3] = []
        uvs: List[Vec2] = []
        tris: List[Tuple[int, int, int]] = []
        rings = len(profile)
        for r_idx, (radius, y) in enumerate(profile):
            v = r_idx / max(1, rings - 1)
            for s in range(segments + 1):
                u = s / segments
                theta = u * math.pi * 2.0
                flute = (
                    1.0 + flute_amp * math.cos(theta * flute_freq)
                    if radius > 0.01
                    else 1.0
                )
                rr = max(0.0, radius * flute)
                verts.append(
                    (
                        x_offset + math.cos(theta) * rr,
                        y_offset + y,
                        z_offset + math.sin(theta) * rr,
                    )
                )
                uvs.append((u * 2.0, v * 2.0))

        stride = segments + 1
        for r in range(rings - 1):
            for s in range(segments):
                a = r * stride + s
                b = a + 1
                c = a + stride
                d = c + 1
                tris.append((a, c, b))
                tris.append((b, c, d))
        self.add_mesh(verts, uvs, tris)

    def add_tube(
        self,
        points: List[Tuple[float, float, float, float]],
        radial_segs: int = 10,
    ):
        """Sweeps a smooth tapered circular tube along a list of (x, y, z, radius) control points."""
        verts: List[Vec3] = []
        uvs: List[Vec2] = []
        tris: List[Tuple[int, int, int]] = []
        n = len(points)
        for i, (px, py, pz, r) in enumerate(points):
            if i < n - 1:
                tx = points[i + 1][0] - px
                ty = points[i + 1][1] - py
                tz = points[i + 1][2] - pz
            else:
                tx = px - points[i - 1][0]
                ty = py - points[i - 1][1]
                tz = pz - points[i - 1][2]
            tlen = math.sqrt(tx * tx + ty * ty + tz * tz) or 1.0
            tx, ty, tz = tx / tlen, ty / tlen, tz / tlen

            # Pick an orthonormal frame around tangent
            upx, upy, upz = (0.0, 1.0, 0.0) if abs(ty) < 0.92 else (1.0, 0.0, 0.0)
            bx = ty * upz - tz * upy
            by = tz * upx - tx * upz
            bz = tx * upy - ty * upx
            blen = math.sqrt(bx * bx + by * by + bz * bz) or 1.0
            bx, by, bz = bx / blen, by / blen, bz / blen

            nx = by * tz - bz * ty
            ny = bz * tx - bx * tz
            nz = bx * ty - by * tx

            v = i / max(1, n - 1)
            for s in range(radial_segs + 1):
                u = s / radial_segs
                ang = u * math.pi * 2.0
                ca, sa = math.cos(ang), math.sin(ang)
                vx = px + (bx * ca + nx * sa) * r
                vy = py + (by * ca + ny * sa) * r
                vz = pz + (bz * ca + nz * sa) * r
                verts.append((vx, vy, vz))
                uvs.append((u, v))

        stride = radial_segs + 1
        for i in range(n - 1):
            for s in range(radial_segs):
                a = i * stride + s
                b = a + 1
                c = a + stride
                d = c + 1
                tris.append((a, b, c))
                tris.append((b, d, c))
        self.add_mesh(verts, uvs, tris)

    def add_box(
        self, cx: float, cy: float, cz: float, sx: float, sy: float, sz: float
    ):
        hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
        faces = [
            ([(-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz)], [(0, 0), (1, 0), (1, 1), (0, 1)]),
            ([(hx, -hy, -hz), (-hx, -hy, -hz), (-hx, hy, -hz), (hx, hy, -hz)], [(0, 0), (1, 0), (1, 1), (0, 1)]),
            ([(hx, -hy, hz), (hx, -hy, -hz), (hx, hy, -hz), (hx, hy, hz)], [(0, 0), (1, 0), (1, 1), (0, 1)]),
            ([(-hx, -hy, -hz), (-hx, -hy, hz), (-hx, hy, hz), (-hx, hy, -hz)], [(0, 0), (1, 0), (1, 1), (0, 1)]),
            ([(-hx, hy, hz), (hx, hy, hz), (hx, hy, -hz), (-hx, hy, -hz)], [(0, 0), (1, 0), (1, 1), (0, 1)]),
            ([(-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy, hz), (-hx, -hy, hz)], [(0, 0), (1, 0), (1, 1), (0, 1)]),
        ]
        for pts, uvs in faces:
            verts = [(cx + x, cy + y, cz + z) for (x, y, z) in pts]
            self.add_mesh(verts, uvs, [(0, 1, 2), (0, 2, 3)])

    def add_ellipsoid(
        self,
        cx: float,
        cy: float,
        cz: float,
        rx: float,
        ry: float,
        rz: float,
        seg_u: int = 22,
        seg_v: int = 16,
        ridge_amp: float = 0.0,
        flatten_bottom: float = 0.0,
    ):
        verts: List[Vec3] = []
        uvs: List[Vec2] = []
        tris: List[Tuple[int, int, int]] = []
        for iv in range(seg_v + 1):
            v = iv / seg_v
            phi = v * math.pi
            for iu in range(seg_u + 1):
                u = iu / seg_u
                theta = u * math.pi * 2.0
                ridge = (
                    1.0
                    + ridge_amp * math.sin(phi * 6.0) * math.cos(theta * 6.0)
                )
                x = math.sin(phi) * math.cos(theta) * rx * ridge
                y = math.cos(phi) * ry * ridge
                if y < 0 and flatten_bottom > 0:
                    y *= 1.0 - flatten_bottom
                z = math.sin(phi) * math.sin(theta) * rz * ridge
                verts.append((cx + x, cy + y, cz + z))
                uvs.append((u, v))
        stride = seg_u + 1
        for iv in range(seg_v):
            for iu in range(seg_u):
                a = iv * stride + iu
                b = a + 1
                c = a + stride
                d = c + 1
                tris.append((a, b, c))
                tris.append((b, d, c))
        self.add_mesh(verts, uvs, tris)


def write_glb(filepath: str, builders: List[MeshBuilder]):
    bin_chunks = bytearray()
    buffer_views = []
    accessors = []
    materials = []
    meshes = []
    nodes = []

    def append_bytes(data: bytes, target: int) -> int:
        while len(bin_chunks) % 4 != 0:
            bin_chunks.append(0)
        offset = len(bin_chunks)
        bin_chunks.extend(data)
        bv_idx = len(buffer_views)
        buffer_views.append(
            {
                "buffer": 0,
                "byteOffset": offset,
                "byteLength": len(data),
                "target": target,
            }
        )
        return bv_idx

    for m_idx, mb in enumerate(builders):
        mat_idx = len(materials)
        materials.append(
            {
                "name": f"{mb.name}_mat",
                "pbrMetallicRoughness": {
                    "baseColorFactor": list(mb.base_color),
                    "metallicFactor": mb.metallic,
                    "roughnessFactor": mb.roughness,
                },
                "emissiveFactor": list(mb.emissive),
                "doubleSided": True,
            }
        )

        pos_bytes = b"".join(struct.pack("<3f", *p) for p in mb.positions)
        norm_bytes = b"".join(struct.pack("<3f", *n) for n in mb.normals)
        uv_bytes = b"".join(struct.pack("<2f", *t) for t in mb.uvs)
        idx_bytes = b"".join(struct.pack("<I", i) for i in mb.indices)

        pos_bv = append_bytes(pos_bytes, 34962)
        norm_bv = append_bytes(norm_bytes, 34962)
        uv_bv = append_bytes(uv_bytes, 34962)
        idx_bv = append_bytes(idx_bytes, 34963)

        xs = [p[0] for p in mb.positions]
        ys = [p[1] for p in mb.positions]
        zs = [p[2] for p in mb.positions]

        pos_acc = len(accessors)
        accessors.append(
            {
                "bufferView": pos_bv,
                "componentType": 5126,
                "count": len(mb.positions),
                "type": "VEC3",
                "min": [min(xs), min(ys), min(zs)],
                "max": [max(xs), max(ys), max(zs)],
            }
        )
        norm_acc = len(accessors)
        accessors.append(
            {
                "bufferView": norm_bv,
                "componentType": 5126,
                "count": len(mb.normals),
                "type": "VEC3",
            }
        )
        uv_acc = len(accessors)
        accessors.append(
            {
                "bufferView": uv_bv,
                "componentType": 5126,
                "count": len(mb.uvs),
                "type": "VEC2",
            }
        )
        idx_acc = len(accessors)
        accessors.append(
            {
                "bufferView": idx_bv,
                "componentType": 5125,
                "count": len(mb.indices),
                "type": "SCALAR",
            }
        )

        meshes.append(
            {
                "name": mb.name,
                "primitives": [
                    {
                        "attributes": {
                            "POSITION": pos_acc,
                            "NORMAL": norm_acc,
                            "TEXCOORD_0": uv_acc,
                        },
                        "indices": idx_acc,
                        "material": mat_idx,
                    }
                ],
            }
        )
        node = {"name": mb.name, "mesh": m_idx}
        if mb.pivot != (0.0, 0.0, 0.0):
            node["translation"] = list(mb.pivot)
        nodes.append(node)

    while len(bin_chunks) % 4 != 0:
        bin_chunks.append(0)

    gltf = {
        "asset": {
            "version": "2.0",
            "generator": "BelowTheSurface Procedural glTF Builder v2",
        },
        "scene": 0,
        "scenes": [{"nodes": list(range(len(nodes)))}],
        "nodes": nodes,
        "meshes": meshes,
        "materials": materials,
        "buffers": [{"byteLength": len(bin_chunks)}],
        "bufferViews": buffer_views,
        "accessors": accessors,
    }

    json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(json_bytes) % 4 != 0:
        json_bytes += b" "

    total_length = 12 + 8 + len(json_bytes) + 8 + len(bin_chunks)
    header = struct.pack("<3I", 0x46546C67, 2, total_length)
    json_header = struct.pack("<2I", len(json_bytes), 0x4E4F534A)
    bin_header = struct.pack("<2I", len(bin_chunks), 0x004E4942)

    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, "wb") as f:
        f.write(header)
        f.write(json_header)
        f.write(json_bytes)
        f.write(bin_header)
        f.write(bin_chunks)


def build_coastal_shell(out_path: str):
    shell = MeshBuilder(
        "CoastalShell", (0.91, 0.84, 0.74, 1.0), roughness=0.42, metallic=0.04
    )
    verts: List[Vec3] = []
    uvs: List[Vec2] = []
    tris: List[Tuple[int, int, int]] = []
    steps_u = 68
    steps_v = 20
    for iu in range(steps_u + 1):
        t = iu / steps_u
        angle = t * math.pi * 5.2
        r_center = 0.04 * math.exp(0.32 * angle)
        tube_r = 0.024 * math.exp(0.30 * angle)
        cx = math.cos(angle) * r_center
        cz = math.sin(angle) * r_center
        cy = -0.045 * angle + 0.32
        for iv in range(steps_v + 1):
            v = iv / steps_v
            phi = v * math.pi * 2.0
            rib = 1.0 + 0.12 * math.cos(phi * 11.0)
            rad = tube_r * rib
            ox = math.cos(angle) * (math.cos(phi) * rad)
            oz = math.sin(angle) * (math.cos(phi) * rad)
            oy = math.sin(phi) * rad
            verts.append((cx + ox, cy + oy, cz + oz))
            uvs.append((t * 3.0, v))
    stride = steps_v + 1
    for iu in range(steps_u):
        for iv in range(steps_v):
            a = iu * stride + iv
            b = a + 1
            c = a + stride
            d = c + 1
            tris.append((a, c, b))
            tris.append((b, c, d))
    shell.add_mesh(verts, uvs, tris)
    write_glb(out_path, [shell])


def build_sea_turtle(out_path: str):
    """Anatomically proportioned sea turtle with shoulder-pivoted articulated flippers."""
    # Domed teardrop carapace with natural scute ridges
    carapace = MeshBuilder(
        "TurtleCarapace", (0.28, 0.37, 0.27, 1.0), roughness=0.48, metallic=0.05
    )
    verts: List[Vec3] = []
    uvs: List[Vec2] = []
    tris: List[Tuple[int, int, int]] = []
    seg_u, seg_v = 28, 18
    for iv in range(seg_v + 1):
        v = iv / seg_v
        phi = v * math.pi * 0.54
        for iu in range(seg_u + 1):
            u = iu / seg_u
            theta = u * math.pi * 2.0
            # Teardrop taper toward rear (-Z)
            z_norm = math.sin(phi) * math.sin(theta)
            rear_taper = 1.0 - max(0.0, -z_norm) * 0.24
            scute = 1.0 + 0.04 * math.cos(phi * 7.0) * math.cos(theta * 8.0)
            x = math.sin(phi) * math.cos(theta) * 0.72 * rear_taper * scute
            y = math.cos(phi) * 0.31 * scute + 0.04
            z = z_norm * 0.96 * scute
            verts.append((x, y, z))
            uvs.append((u, v))
    stride = seg_u + 1
    for iv in range(seg_v):
        for iu in range(seg_u):
            a = iv * stride + iu
            b = a + 1
            c = a + stride
            d = c + 1
            tris.append((a, b, c))
            tris.append((b, d, c))
    carapace.add_mesh(verts, uvs, tris)

    # Amber-olive flared shell rim
    rim = MeshBuilder(
        "TurtleShellRim", (0.58, 0.50, 0.32, 1.0), roughness=0.56, metallic=0.03
    )
    rim.add_ellipsoid(0.0, 0.03, 0.0, 0.75, 0.07, 0.98, seg_u=24, seg_v=10)

    # Cream plastron belly
    belly = MeshBuilder(
        "TurtlePlastron", (0.78, 0.74, 0.58, 1.0), roughness=0.65, metallic=0.02
    )
    belly.add_ellipsoid(0.0, -0.02, 0.0, 0.60, 0.11, 0.82, seg_u=18, seg_v=12)

    # Neck, sculpted head, eyes, tail, and hind rudder flippers
    skin = MeshBuilder(
        "TurtleBody", (0.39, 0.48, 0.37, 1.0), roughness=0.58, metallic=0.02
    )
    skin.add_tube(
        [(0, 0.04, 0.80, 0.15), (0, 0.06, 1.02, 0.13), (0, 0.07, 1.18, 0.15), (0, 0.04, 1.32, 0.09)],
        radial_segs=12,
    )
    skin.add_ellipsoid(0.0, 0.02, -0.96, 0.06, 0.045, 0.22, seg_u=10, seg_v=8)
    # Hind flippers swept back
    skin.add_ellipsoid(-0.42, -0.02, -0.88, 0.18, 0.04, 0.38, seg_u=14, seg_v=8)
    skin.add_ellipsoid(0.42, -0.02, -0.88, 0.18, 0.04, 0.38, seg_u=14, seg_v=8)

    eyes = MeshBuilder("TurtleEyes", (0.08, 0.09, 0.10, 1.0), roughness=0.15, metallic=0.1)
    eyes.add_ellipsoid(-0.11, 0.10, 1.22, 0.032, 0.032, 0.032, seg_u=10, seg_v=8)
    eyes.add_ellipsoid(0.11, 0.10, 1.22, 0.032, 0.032, 0.032, seg_u=10, seg_v=8)

    # Shoulder-pivoted hydrofoil front flippers (swept curved blades)
    def build_flipper(name: str, sign: float) -> MeshBuilder:
        mb = MeshBuilder(
            name,
            (0.35, 0.44, 0.34, 1.0),
            roughness=0.54,
            metallic=0.02,
            pivot=(sign * 0.56, 0.02, 0.44),
        )
        # Tapered curved wing swept outward & slightly backward
        pts = [
            (0.0, 0.0, 0.0, 0.14),
            (sign * 0.36, -0.01, 0.06, 0.13),
            (sign * 0.74, -0.02, -0.05, 0.11),
            (sign * 1.08, -0.02, -0.26, 0.075),
            (sign * 1.28, -0.01, -0.44, 0.03),
        ]
        # Flatten Y axis of tube into a hydrodynamic flipper blade
        verts_f: List[Vec3] = []
        uvs_f: List[Vec2] = []
        tris_f: List[Tuple[int, int, int]] = []
        rseg = 12
        for i, (px, py, pz, rad) in enumerate(pts):
            v = i / (len(pts) - 1)
            for s in range(rseg + 1):
                u = s / rseg
                ang = u * math.pi * 2.0
                # Cross-section: wide chord in Z, thin foil in Y
                vz = pz + math.cos(ang) * rad * 1.65
                vy = py + math.sin(ang) * rad * 0.34
                verts_f.append((px, vy, vz))
                uvs_f.append((u, v))
        st = rseg + 1
        for i in range(len(pts) - 1):
            for s in range(rseg):
                a = i * st + s
                b = a + 1
                c = a + st
                d = c + 1
                tris_f.append((a, b, c) if sign > 0 else (a, c, b))
                tris_f.append((b, d, c) if sign > 0 else (b, c, d))
        mb.add_mesh(verts_f, uvs_f, tris_f)
        return mb

    flip_l = build_flipper("FrontFlipperLeft", -1.0)
    flip_r = build_flipper("FrontFlipperRight", 1.0)

    write_glb(out_path, [carapace, rim, belly, skin, eyes, flip_l, flip_r])


def build_manta_ray(out_path: str):
    """Graceful pelagic reef manta ray with broad swept wings and whip tail."""
    body = MeshBuilder(
        "MantaBody", (0.16, 0.25, 0.34, 1.0), roughness=0.38, metallic=0.08
    )
    # Central streamlined torso
    body.add_ellipsoid(0.0, 0.02, 0.0, 0.55, 0.16, 0.95, seg_u=22, seg_v=14, flatten_bottom=0.5)
    # Slender whip tail
    body.add_tube(
        [(0, 0.0, -0.82, 0.09), (0, -0.02, -1.45, 0.045), (0, -0.04, -2.25, 0.018), (0, -0.05, -2.85, 0.008)],
        radial_segs=8,
    )
    # Cephalic horn fins at front
    body.add_tube(
        [(-0.22, 0.0, 0.80, 0.07), (-0.28, -0.02, 1.12, 0.045), (-0.24, -0.03, 1.32, 0.02)],
        radial_segs=8,
    )
    body.add_tube(
        [(0.22, 0.0, 0.80, 0.07), (0.28, -0.02, 1.12, 0.045), (0.24, -0.03, 1.32, 0.02)],
        radial_segs=8,
    )

    def build_wing(name: str, sign: float) -> MeshBuilder:
        mb = MeshBuilder(
            name,
            (0.18, 0.29, 0.39, 1.0),
            roughness=0.40,
            metallic=0.08,
            pivot=(sign * 0.35, 0.0, 0.05),
        )
        # Swept diamond pectoral wing profile
        stations = [
            (0.0, 0.72, -0.68, 0.13),
            (sign * 0.65, 0.52, -0.50, 0.09),
            (sign * 1.35, 0.22, -0.34, 0.055),
            (sign * 2.05, -0.14, -0.28, 0.022),
        ]
        verts: List[Vec3] = []
        uvs: List[Vec2] = []
        tris: List[Tuple[int, int, int]] = []
        c_segs = 10
        for i, (wx, z_lead, z_trail, thick) in enumerate(stations):
            v = i / (len(stations) - 1)
            z_mid = (z_lead + z_trail) * 0.5
            half_chord = max(0.05, (z_lead - z_trail) * 0.5)
            for s in range(c_segs + 1):
                u = s / c_segs
                ang = u * math.pi * 2.0
                vz = z_mid + math.cos(ang) * half_chord
                vy = math.sin(ang) * thick
                verts.append((wx, vy, vz))
                uvs.append((u, v))
        st = c_segs + 1
        for i in range(len(stations) - 1):
            for s in range(c_segs):
                a = i * st + s
                b = a + 1
                c = a + st
                d = c + 1
                tris.append((a, b, c) if sign > 0 else (a, c, b))
                tris.append((b, d, c) if sign > 0 else (b, c, d))
        mb.add_mesh(verts, uvs, tris)
        return mb

    wing_l = build_wing("MantaWingLeft", -1.0)
    wing_r = build_wing("MantaWingRight", 1.0)

    belly = MeshBuilder(
        "MantaUnderbelly", (0.82, 0.88, 0.90, 1.0), roughness=0.55, metallic=0.02
    )
    belly.add_ellipsoid(0.0, -0.05, 0.05, 0.50, 0.07, 0.82, seg_u=16, seg_v=10)

    write_glb(out_path, [body, belly, wing_l, wing_r])


def build_coral_cluster(out_path: str):
    """Organic multi-branching staghorn & table coral formation (no primitive knots)."""
    coral = MeshBuilder(
        "BranchingCoral", (0.82, 0.49, 0.43, 1.0), roughness=0.82, metallic=0.03
    )
    # Sculpted calcareous base mound
    coral.add_ellipsoid(0.0, 0.14, 0.0, 0.42, 0.20, 0.40, seg_u=14, seg_v=10, ridge_amp=0.12)

    # 7 organic forked branching arms
    branches = [
        [(0.0, 0.12, 0.0, 0.11), (0.08, 0.45, 0.06, 0.085), (0.22, 0.84, 0.16, 0.06), (0.34, 1.16, 0.24, 0.038)],
        [(0.08, 0.45, 0.06, 0.075), (-0.06, 0.78, 0.18, 0.055), (-0.18, 1.06, 0.28, 0.035)],
        [(-0.08, 0.12, 0.04, 0.10), (-0.24, 0.42, -0.08, 0.08), (-0.42, 0.76, -0.20, 0.055), (-0.52, 0.98, -0.26, 0.035)],
        [(-0.24, 0.42, -0.08, 0.07), (-0.18, 0.74, -0.30, 0.05), (-0.14, 0.98, -0.44, 0.032)],
        [(0.12, 0.14, -0.10, 0.095), (0.34, 0.44, -0.22, 0.072), (0.50, 0.74, -0.34, 0.048), (0.58, 0.96, -0.40, 0.03)],
        [(0.0, 0.14, 0.14, 0.09), (0.04, 0.40, 0.36, 0.065), (0.12, 0.68, 0.52, 0.042)],
        [(-0.14, 0.12, -0.14, 0.09), (-0.36, 0.38, 0.18, 0.065), (-0.54, 0.64, 0.32, 0.04)],
    ]
    for pts in branches:
        coral.add_tube(pts, radial_segs=8)
        tip = pts[-1]
        coral.add_ellipsoid(tip[0], tip[1], tip[2], tip[3] * 1.15, tip[3] * 1.15, tip[3] * 1.15, seg_u=8, seg_v=6)

    tips = MeshBuilder(
        "CoralPolyps", (0.94, 0.72, 0.56, 1.0), roughness=0.72, metallic=0.02
    )
    for pts in branches:
        tip = pts[-1]
        tips.add_ellipsoid(tip[0], tip[1] + 0.02, tip[2], tip[3] * 1.35, tip[3] * 1.05, tip[3] * 1.35, seg_u=10, seg_v=8)

    write_glb(out_path, [coral, tips])


def build_mediterranean_rotunda(out_path: str):
    """Beveled Mediterranean limestone & glazed-ceramic domed rotunda sanctuary."""
    stone = MeshBuilder(
        "TravertineStone", (0.81, 0.77, 0.68, 1.0), roughness=0.84, metallic=0.04
    )
    stone.add_lathe(
        [
            (3.95, 0.0), (3.92, 0.34), (3.56, 0.38), (3.54, 0.72),
            (3.22, 0.76), (3.18, 1.12), (2.95, 1.15), (0.02, 1.15),
        ],
        segments=36,
    )

    col_profile = [
        (0.34, 0.0), (0.34, 0.16), (0.28, 0.22), (0.25, 0.30),
        (0.23, 1.6), (0.195, 3.05), (0.26, 3.22), (0.33, 3.38), (0.31, 3.46),
    ]
    for i in range(8):
        ang = (i / 8.0) * math.pi * 2.0
        cx = math.cos(ang) * 2.68
        cz = math.sin(ang) * 2.68
        stone.add_lathe(
            col_profile,
            segments=20,
            y_offset=1.12,
            x_offset=cx,
            z_offset=cz,
            flute_amp=0.065,
            flute_freq=12,
        )

    # Molded frieze & cornice ring
    stone.add_lathe(
        [
            (2.42, 4.54), (3.02, 4.54), (3.14, 4.76), (3.24, 4.96),
            (3.18, 5.14), (2.85, 5.20), (2.42, 5.20),
        ],
        segments=36,
    )

    # Ribbed Aegean ceramic mosaic dome
    dome = MeshBuilder(
        "CeramicDome", (0.21, 0.49, 0.55, 1.0), roughness=0.30, metallic=0.14
    )
    dome_profile = []
    steps = 18
    for i in range(steps + 1):
        t = i / steps
        ang = t * (math.pi * 0.5)
        r = math.cos(ang) * 2.68
        y = 5.18 + math.sin(ang) * 2.35
        dome_profile.append((max(0.03, r), y))
    dome.add_lathe(dome_profile, segments=36, flute_amp=0.05, flute_freq=16)

    bronze = MeshBuilder(
        "OxidizedBronze", (0.42, 0.55, 0.48, 1.0), roughness=0.36, metallic=0.74
    )
    bronze.add_lathe(
        [
            (0.38, 7.45), (0.26, 7.68), (0.14, 8.15), (0.22, 8.35), (0.04, 9.05), (0.005, 9.4)
        ],
        segments=18,
    )

    lantern = MeshBuilder(
        "SanctuaryGlow",
        (0.98, 0.80, 0.48, 1.0),
        roughness=0.22,
        metallic=0.0,
        emissive=(0.95, 0.68, 0.30),
    )
    lantern.add_ellipsoid(0.0, 2.95, 0.0, 1.12, 1.55, 1.12, seg_u=22, seg_v=14)

    write_glb(out_path, [stone, dome, bronze, lantern])


def build_robotics_artifact(out_path: str):
    chassis = MeshBuilder(
        "ChassisMetal", (0.22, 0.34, 0.40, 1.0), roughness=0.35, metallic=0.78
    )
    chassis.add_lathe(
        [(0.72, 0.0), (0.72, 0.16), (0.58, 0.26), (0.52, 0.48), (0.34, 0.56)],
        segments=24,
    )
    chassis.add_box(0.0, 1.08, 0.0, 0.22, 0.96, 0.22)
    chassis.add_box(0.42, 1.72, 0.0, 0.92, 0.18, 0.18)

    brass = MeshBuilder(
        "MachinedBrass", (0.85, 0.66, 0.34, 1.0), roughness=0.28, metallic=0.88
    )
    brass.add_ellipsoid(0.0, 0.58, 0.0, 0.24, 0.24, 0.24, seg_u=18, seg_v=12)
    brass.add_ellipsoid(0.0, 1.62, 0.0, 0.21, 0.21, 0.21, seg_u=18, seg_v=12)
    brass.add_ellipsoid(0.92, 1.72, 0.0, 0.17, 0.17, 0.17, seg_u=16, seg_v=10)

    optics = MeshBuilder(
        "OpticsLens",
        (0.32, 0.88, 0.86, 1.0),
        roughness=0.12,
        metallic=0.1,
        emissive=(0.18, 0.72, 0.74),
    )
    optics.add_ellipsoid(1.12, 1.72, 0.0, 0.11, 0.14, 0.14, seg_u=16, seg_v=12)

    write_glb(out_path, [chassis, brass, optics])


def build_message_bottle(out_path: str):
    """Antique coastal sea-glass bottle with separate cork and rolled parchment nodes."""
    # Bottle outer silhouette with recessed punt bottom, rounded shoulder, pinched neck, flared lip
    glass = MeshBuilder(
        "GlassBottle", (0.78, 0.92, 0.89, 0.38), roughness=0.09, metallic=0.02
    )
    glass.add_lathe(
        [
            (0.01, 0.06), (0.14, 0.04), (0.24, 0.0), (0.31, 0.05),
            (0.33, 0.22), (0.33, 0.78), (0.31, 0.94), (0.24, 1.06),
            (0.14, 1.18), (0.115, 1.32), (0.115, 1.54), (0.148, 1.60),
            (0.145, 1.65), (0.105, 1.64),
        ],
        segments=32,
    )

    # Tapered natural cork stopper
    cork = MeshBuilder(
        "BottleCork", (0.64, 0.48, 0.31, 1.0), roughness=0.92, metallic=0.0
    )
    cork.add_lathe(
        [
            (0.01, 1.48), (0.088, 1.48), (0.102, 1.64), (0.112, 1.78), (0.01, 1.79)
        ],
        segments=20,
    )

    # Rolled antique parchment letter visible inside bottle
    scroll = MeshBuilder(
        "ParchmentScroll", (0.93, 0.87, 0.73, 1.0), roughness=0.86, metallic=0.0
    )
    scroll.add_lathe(
        [
            (0.03, 0.18), (0.125, 0.18), (0.132, 0.56), (0.125, 0.96), (0.03, 0.96)
        ],
        segments=24,
        flute_amp=0.04,
        flute_freq=5,
    )

    # Twine band tied around the rolled parchment
    twine = MeshBuilder(
        "ScrollTwine", (0.58, 0.27, 0.22, 1.0), roughness=0.82, metallic=0.0
    )
    twine.add_lathe(
        [(0.134, 0.52), (0.146, 0.55), (0.146, 0.59), (0.134, 0.62)],
        segments=20,
    )

    write_glb(out_path, [glass, cork, scroll, twine])


def build_scallop_shell(out_path: str):
    """Delicate fluted fan-shaped scallop seashell with ribbed ridges and hinge wings."""
    shell = MeshBuilder(
        "ScallopShell", (0.93, 0.85, 0.78, 1.0), roughness=0.48, metallic=0.04
    )
    verts: List[Vec3] = []
    uvs: List[Vec2] = []
    tris: List[Tuple[int, int, int]] = []
    rings = 18
    segs = 32
    for ir in range(rings + 1):
        r_frac = ir / rings
        for iseg in range(segs + 1):
            s_frac = iseg / segs
            # Fan spanning -68 deg to +68 deg
            ang = (s_frac - 0.5) * math.pi * 0.76
            rib = math.cos(s_frac * math.pi * 13.0)
            rad = (0.08 + 0.92 * r_frac) * (1.0 + 0.045 * rib * r_frac)
            x = math.sin(ang) * rad
            z = -math.cos(ang) * rad + 0.5
            # Natural arched scallop cup dome + fluted radial ribs
            cup = math.sin(r_frac * math.pi) * 0.24 * math.cos(ang * 0.9)
            ridge = rib * 0.028 * r_frac
            y = cup + ridge
            verts.append((x, y, z))
            uvs.append((s_frac, r_frac))
    stride = segs + 1
    for ir in range(rings):
        for iseg in range(segs):
            a = ir * stride + iseg
            b = a + 1
            c = a + stride
            d = c + 1
            tris.append((a, b, c))
            tris.append((b, d, c))
    shell.add_mesh(verts, uvs, tris)
    # Small hinge ears at base
    shell.add_box(0.0, 0.02, 0.44, 0.34, 0.04, 0.14)
    write_glb(out_path, [shell])


def build_auger_shell(out_path: str):
    """Slender tapered coastal turret/auger spiral shell."""
    shell = MeshBuilder(
        "AugerShell", (0.86, 0.77, 0.65, 1.0), roughness=0.50, metallic=0.03
    )
    profile = []
    steps = 44
    for i in range(steps + 1):
        t = i / steps
        whorl = 1.0 + 0.14 * abs(math.sin(t * math.pi * 8.0))
        r = max(0.005, (1.0 - t) * 0.24 * whorl)
        y = t * 1.45
        profile.append((r, y))
    shell.add_lathe(profile, segments=20, flute_amp=0.05, flute_freq=9)
    write_glb(out_path, [shell])


if __name__ == "__main__":
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    models_dir = os.path.join(root, "public", "models")
    build_coastal_shell(os.path.join(models_dir, "coastal-shell.glb"))
    build_scallop_shell(os.path.join(models_dir, "scallop-shell.glb"))
    build_auger_shell(os.path.join(models_dir, "auger-shell.glb"))
    build_sea_turtle(os.path.join(models_dir, "sea-turtle.glb"))
    build_manta_ray(os.path.join(models_dir, "manta-ray.glb"))
    build_coral_cluster(os.path.join(models_dir, "coral-cluster.glb"))
    build_mediterranean_rotunda(os.path.join(models_dir, "mediterranean-rotunda.glb"))
    build_robotics_artifact(os.path.join(models_dir, "robotics-artifact.glb"))
    build_message_bottle(os.path.join(models_dir, "message-bottle.glb"))
    print("Generated 9 glTF 2.0 .glb assets in", models_dir)
