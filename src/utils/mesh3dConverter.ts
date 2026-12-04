import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';

export interface ColoredShape {
  shape: THREE.Shape;
  color?: string;
}

export interface Image3DResult {
  shapes: ColoredShape[];
  imageWidth: number;
  imageHeight: number;
}

export interface MultiSideTextures {
  front?: string;
  back?: string;
  right?: string;
  left?: string;
}

export interface Mesh3DOptions {
  depth: number;
  bevelThickness: number;
  bevelSize: number;
  bevelSegments: number;
  color: string;
  metalness: number;
  roughness: number;
  emissive?: string;
  emissiveIntensity?: number;
  preserveColors?: boolean;
  textureDataUrl?: string;
  textureWidth?: number;
  textureHeight?: number;
  sideTextures?: MultiSideTextures;
}

export const BUILTIN_SVG_LOGOS: { id: string; nameAr: string; svg: string }[] = [
  {
    id: 'khatt-flame',
    nameAr: 'شعار ديزاينيشن',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50 8 C68 24, 86 42, 82 66 C78 84, 64 92, 50 92 C34 92, 20 82, 18 64 C16 48, 28 34, 38 24 C34 40, 44 48, 52 44 C56 32, 52 18, 50 8 Z"/></svg>`,
  },
  {
    id: 'star-badge',
    nameAr: 'نجمة هندسية',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="50,6 63,35 95,38 71,59 78,91 50,74 22,91 29,59 5,38 37,35"/></svg>`,
  },
  {
    id: 'crown-mark',
    nameAr: 'تاج ملكي',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M12 76 L10 30 L32 48 L50 18 L68 48 L90 30 L88 76 Z M14 82 L86 82 L86 90 L14 90 Z"/></svg>`,
  },
  {
    id: 'bolt-flash',
    nameAr: 'برق سريع',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon points="56,6 18,56 46,56 38,94 82,42 52,42"/></svg>`,
  },
  {
    id: 'hex-tech',
    nameAr: 'سداسي تقني',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50 6 L88 28 L88 72 L50 94 L12 72 L12 28 Z M50 26 L70 38 L70 62 L50 74 L30 62 L30 38 Z"/></svg>`,
  },
];

// Douglas-Peucker polyline simplification for clean, lightweight 3D meshes
function simplifyPoints(pts: [number, number][], eps: number): [number, number][] {
  if (pts.length <= 3) return pts;
  let maxDist = 0;
  let index = 0;
  const [x1, y1] = pts[0];
  const [x2, y2] = pts[pts.length - 1];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;

  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    let d: number;
    if (lenSq === 0) {
      d = Math.hypot(px - x1, py - y1);
    } else {
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      d = Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }
    if (d > maxDist) {
      maxDist = d;
      index = i;
    }
  }

  if (maxDist > eps) {
    const left = simplifyPoints(pts.slice(0, index + 1), eps);
    const right = simplifyPoints(pts.slice(index), eps);
    return [...left.slice(0, -1), ...right];
  }
  return [pts[0], pts[pts.length - 1]];
}

function polygonArea(pts: [number, number][]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}

function pointInPoly(pt: [number, number], poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// Marching-squares / Moore boundary contour tracer from binary alpha mask
function traceBinaryContours(grid: Uint8Array, w: number, h: number): [number, number][][] {
  // Pad by 1px so boundary never touches edge
  const pw = w + 2;
  const ph = h + 2;
  const visited = new Uint8Array(pw * ph);

  const get = (x: number, y: number) => {
    if (x <= 0 || y <= 0 || x >= pw - 1 || y >= ph - 1) return 0;
    return grid[(y - 1) * w + (x - 1)];
  };

  // 8-neighbor clockwise offsets starting from West (-1, 0)
  const dirs: [number, number][] = [
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
  ];

  const contours: [number, number][][] = [];

  for (let y = 1; y < ph - 1; y++) {
    for (let x = 1; x < pw - 1; x++) {
      const idx = y * pw + x;
      if (get(x, y) === 1 && get(x - 1, y) === 0 && !visited[idx]) {
        const poly: [number, number][] = [];
        let cx = x;
        let cy = y;
        let backtrackDir = 0; // entered from West
        let steps = 0;
        const maxSteps = pw * ph;

        do {
          visited[cy * pw + cx] = 1;
          poly.push([cx - 1, -(cy - 1)]); // flip Y for 3D space

          let found = false;
          for (let i = 0; i < 8; i++) {
            const d = (backtrackDir + i) % 8;
            const nx = cx + dirs[d][0];
            const ny = cy + dirs[d][1];
            if (get(nx, ny) === 1) {
              backtrackDir = (d + 5) % 8; // opposite + 1
              cx = nx;
              cy = ny;
              found = true;
              break;
            }
          }
          if (!found) break;
          steps++;
        } while ((cx !== x || cy !== y) && steps < maxSteps);

        if (poly.length >= 6) {
          const simplified = simplifyPoints(poly, 0.65);
          if (simplified.length >= 3 && Math.abs(polygonArea(simplified)) > 14) {
            contours.push(simplified);
          }
        }
      }
    }
  }

  return contours;
}

/**
 * Converts ANY Arabic or English text rendered in ANY Google Font into clean 3D Shapes
 * without breaking Arabic cursive ligatures!
 */
export function textTo3DShapes(text: string, fontFamily: string, fontWeight = 700): THREE.Shape[] {
  const cleanText = text.trim() || 'ديزاينيشن';
  const isAr = /[\u0600-\u06FF]/.test(cleanText);
  const w = 640;
  const h = 220;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = isAr ? 'rtl' : 'ltr';

  let fontSize = 128;
  ctx.font = `${fontWeight} ${fontSize}px "${fontFamily}", "IBM Plex Sans Arabic", "Inter", sans-serif`;
  const measured = ctx.measureText(cleanText).width;
  if (measured > w * 0.86) {
    fontSize = Math.max(36, Math.floor(fontSize * ((w * 0.86) / measured)));
    ctx.font = `${fontWeight} ${fontSize}px "${fontFamily}", "IBM Plex Sans Arabic", "Inter", sans-serif`;
  }
  ctx.fillText(cleanText, w / 2, h / 2);

  const imgData = ctx.getImageData(0, 0, w, h).data;
  const grid = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    grid[i] = imgData[i * 4 + 3] > 110 ? 1 : 0;
  }

  const rawContours = traceBinaryContours(grid, w, h);
  // Sort largest area first (outer boundaries before holes)
  rawContours.sort((a, b) => Math.abs(polygonArea(b)) - Math.abs(polygonArea(a)));

  const shapes: THREE.Shape[] = [];
  const outerPolys: { poly: [number, number][]; shape: THREE.Shape }[] = [];

  for (const poly of rawContours) {
    // Check if this contour lies inside an already-created outer shape (making it a hole)
    let parent: { poly: [number, number][]; shape: THREE.Shape } | null = null;
    for (const candidate of outerPolys) {
      if (pointInPoly(poly[0], candidate.poly)) {
        parent = candidate;
      }
    }

    if (parent) {
      const hole = new THREE.Path();
      hole.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) hole.lineTo(poly[i][0], poly[i][1]);
      hole.closePath();
      parent.shape.holes.push(hole);
    } else {
      const shape = new THREE.Shape();
      shape.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) shape.lineTo(poly[i][0], poly[i][1]);
      shape.closePath();
      shapes.push(shape);
      outerPolys.push({ poly, shape });
    }
  }

  return shapes;
}

/**
 * Converts any SVG string into extruded Three.js Shapes
 */
export function svgTo3DShapes(svgMarkup: string): THREE.Shape[] {
  const loader = new SVGLoader();
  const data = loader.parse(svgMarkup);
  const shapes: THREE.Shape[] = [];

  for (const path of data.paths) {
    const subShapes = SVGLoader.createShapes(path);
    for (const s of subShapes) {
      shapes.push(s);
    }
  }
  return shapes;
}

/**
 * Converts any PNG / JPG / WebP logo image (DataURL) into clean 3D Shapes
 * using alpha channel or luminance thresholding + contour tracing (Zero AI!).
 */
export async function imageTo3DShapes(
  dataUrl: string,
  threshold = 140,
  invert = false
): Promise<Image3DResult> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = dataUrl;
  });

  const maxDim = 560;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(32, Math.round(img.width * scale));
  const h = Math.max(32, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { shapes: [], imageWidth: w, imageHeight: h };

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h).data;
  let hasAlpha = false;
  for (let i = 3; i < imgData.length; i += 4) {
    if (imgData[i] < 245) {
      hasAlpha = true;
      break;
    }
  }

  // Detect background luminance from top-left corner if opaque
  const cornerLum = 0.299 * imgData[0] + 0.587 * imgData[1] + 0.114 * imgData[2];
  const bgIsLight = cornerLum > 128;

  const grid = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = imgData[i * 4];
    const g = imgData[i * 4 + 1];
    const b = imgData[i * 4 + 2];
    const a = imgData[i * 4 + 3];

    let active: boolean;
    if (hasAlpha) {
      active = a > 110;
    } else {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      active = bgIsLight ? lum < threshold : lum > 255 - threshold;
    }
    if (invert) active = !active;
    grid[i] = active ? 1 : 0;
  }

  const rawContours = traceBinaryContours(grid, w, h);
  rawContours.sort((a, b) => Math.abs(polygonArea(b)) - Math.abs(polygonArea(a)));

  // Sample average edge/fill color for each contour so extruded side walls match the logo!
  const sampleContourHex = (poly: [number, number][]): string => {
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    let count = 0;
    const step = Math.max(1, Math.floor(poly.length / 24));
    for (let k = 0; k < poly.length; k += step) {
      const px = Math.min(w - 1, Math.max(0, Math.round(poly[k][0])));
      const py = Math.min(h - 1, Math.max(0, Math.round(-poly[k][1])));
      const idx = (py * w + px) * 4;
      if (imgData[idx + 3] > 80) {
        rSum += imgData[idx];
        gSum += imgData[idx + 1];
        bSum += imgData[idx + 2];
        count++;
      }
    }
    if (count === 0) return '#1E293B';
    const toHex = (n: number) => Math.round(n / count).toString(16).padStart(2, '0');
    return `#${toHex(rSum)}${toHex(gSum)}${toHex(bSum)}`;
  };

  const shapes: ColoredShape[] = [];
  const outerPolys: { poly: [number, number][]; shape: THREE.Shape }[] = [];

  for (const poly of rawContours) {
    let parent: { poly: [number, number][]; shape: THREE.Shape } | null = null;
    for (const candidate of outerPolys) {
      if (pointInPoly(poly[0], candidate.poly)) {
        parent = candidate;
      }
    }

    if (parent) {
      const hole = new THREE.Path();
      hole.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) hole.lineTo(poly[i][0], poly[i][1]);
      hole.closePath();
      parent.shape.holes.push(hole);
    } else {
      const shape = new THREE.Shape();
      shape.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) shape.lineTo(poly[i][0], poly[i][1]);
      shape.closePath();
      shapes.push({ shape, color: sampleContourHex(poly) });
      outerPolys.push({ poly, shape });
    }
  }

  return { shapes, imageWidth: w, imageHeight: h };
}

export function svgTo3DColoredShapes(svgMarkup: string): ColoredShape[] {
  const loader = new SVGLoader();
  const data = loader.parse(svgMarkup);
  const items: ColoredShape[] = [];

  for (const path of data.paths) {
    const styleObj = path.userData?.style as { fill?: string } | undefined;
    const fillHex =
      path.color && styleObj?.fill !== 'none'
        ? `#${path.color.getHexString()}`
        : undefined;
    const subShapes = SVGLoader.createShapes(path);
    for (const s of subShapes) {
      items.push({ shape: s, color: fillHex });
    }
  }
  return items;
}

/**
 * Builds a centered, normalized 3D Mesh Group ready for Three.js viewport & Blender export.
 * Supports exact pixel-accurate UV texture mapping for PNG/JPG logos and per-path colors for SVG!
 */
export function build3DMeshGroup(
  shapesInput: THREE.Shape[] | ColoredShape[],
  opts: Mesh3DOptions,
  flipY = false
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'KhattAI_3D_Object';
  if (shapesInput.length === 0) return group;

  const items: ColoredShape[] = shapesInput.map((item) =>
    item instanceof THREE.Shape ? { shape: item } : item
  );

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: opts.depth,
    bevelEnabled: opts.bevelThickness > 0 && opts.bevelSize > 0,
    bevelThickness: opts.bevelThickness,
    bevelSize: opts.bevelSize,
    bevelSegments: Math.min(2, opts.bevelSegments),
    curveSegments: 10,
  };

  let frontTexture: THREE.Texture | null = null;
  if (opts.preserveColors && opts.textureDataUrl) {
    frontTexture = new THREE.TextureLoader().load(opts.textureDataUrl);
    frontTexture.colorSpace = THREE.SRGBColorSpace;
    frontTexture.needsUpdate = true;
  }

  const defaultMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(opts.color),
    metalness: opts.metalness,
    roughness: opts.roughness,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color('#000000'),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });

  const texturedFrontMat = frontTexture
    ? new THREE.MeshStandardMaterial({
        map: frontTexture,
        metalness: 0.08,
        roughness: 0.35,
      })
    : null;

  for (let i = 0; i < items.length; i++) {
    const { shape, color } = items[i];
    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    if (flipY) {
      geom.scale(1, -1, 1);
    }

    let mat: THREE.Material | THREE.Material[] = defaultMaterial;
    if (texturedFrontMat) {
      const sideMat = color
        ? new THREE.MeshStandardMaterial({
            color: new THREE.Color(color),
            metalness: opts.metalness,
            roughness: opts.roughness,
          })
        : defaultMaterial;
      mat = [texturedFrontMat, sideMat];
    } else if (opts.preserveColors && color) {
      mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        metalness: opts.metalness,
        roughness: opts.roughness,
      });
    }

    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = `Khatt_Part_${i + 1}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  const box = new THREE.Box3().setFromObject(group);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, 1);
  const targetScale = 4.2 / maxDim;

  for (const child of group.children) {
    const m = child as THREE.Mesh;
    const pos = m.geometry.attributes.position;
    if (texturedFrontMat && pos && m.geometry.attributes.uv) {
      const uv = m.geometry.attributes.uv;
      const texW = opts.textureWidth || Math.max(1e-5, size.x);
      const texH = opts.textureHeight || Math.max(1e-5, size.y);
      for (let k = 0; k < pos.count; k++) {
        // Exact pixel-space UV mapping: x in [0..texW], y in [-texH..0]
        const u = opts.textureWidth ? pos.getX(k) / texW : (pos.getX(k) - box.min.x) / Math.max(1e-5, size.x);
        const v = opts.textureHeight ? 1 + pos.getY(k) / texH : (pos.getY(k) - box.min.y) / Math.max(1e-5, size.y);
        uv.setXY(k, u, v);
      }
      uv.needsUpdate = true;
    }
    m.geometry.translate(-center.x, -center.y, -center.z);
    m.geometry.scale(targetScale, targetScale, targetScale);
  }

  // Optional Back / Right / Left side panels when user uploads 2-4 multi-view logo images
  if (opts.sideTextures && (opts.sideTextures.back || opts.sideTextures.right || opts.sideTextures.left)) {
    const normW = size.x * targetScale;
    const normH = size.y * targetScale;
    const normD = size.z * targetScale;
    const texLoader = new THREE.TextureLoader();

    const makePanel = (dataUrl: string, pw: number, ph: number, pos: [number, number, number], rotY: number, name: string) => {
      const tex = texLoader.load(dataUrl);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.1, roughness: 0.35 });
      const geom = new THREE.PlaneGeometry(pw, ph);
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(...pos);
      mesh.rotation.y = rotY;
      mesh.name = name;
      group.add(mesh);
    };

    if (opts.sideTextures.back) {
      makePanel(opts.sideTextures.back, normW, normH, [0, 0, -normD / 2 - 0.02], Math.PI, 'Khatt_Back_View');
    }
    if (opts.sideTextures.right) {
      makePanel(opts.sideTextures.right, Math.max(0.6, normD), normH, [normW / 2 + 0.02, 0, 0], Math.PI / 2, 'Khatt_Right_View');
    }
    if (opts.sideTextures.left) {
      makePanel(opts.sideTextures.left, Math.max(0.6, normD), normH, [-normW / 2 - 0.02, 0, 0], -Math.PI / 2, 'Khatt_Left_View');
    }
  }

  return group;
}

export async function exportGroupToGLB(group: THREE.Group): Promise<Blob> {
  const exporter = new GLTFExporter();
  return new Promise((resolve, reject) => {
    exporter.parse(
      group,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(new Blob([result], { type: 'model/gltf-binary' }));
        } else {
          resolve(new Blob([JSON.stringify(result)], { type: 'application/json' }));
        }
      },
      (err) => reject(err),
      { binary: true }
    );
  });
}

export function exportGroupToOBJ(group: THREE.Group): Blob {
  const exporter = new OBJExporter();
  const objText = exporter.parse(group);
  return new Blob([objText], { type: 'text/plain;charset=utf-8' });
}

export function exportGroupToSTL(group: THREE.Group): Blob {
  const exporter = new STLExporter();
  const stlBuffer = exporter.parse(group, { binary: true });
  return new Blob([stlBuffer as unknown as ArrayBuffer], { type: 'application/octet-stream' });
}

export function generateBlenderPythonScript(opts: {
  mode: 'text' | 'svg';
  text: string;
  depth: number;
  bevel: number;
  color: string;
  metalness: number;
  roughness: number;
}): string {
  const hex = opts.color.replace('#', '');
  const r = (parseInt(hex.slice(0, 2), 16) / 255).toFixed(3);
  const g = (parseInt(hex.slice(2, 4), 16) / 255).toFixed(3);
  const b = (parseInt(hex.slice(4, 6), 16) / 255).toFixed(3);

  return `# Designition AI (ديزاينيشن AI) — Deterministic Blender Python Script (Zero AI)
# Run in Blender: Scripting -> Open -> Run Script
import bpy

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

# 1. Create 3D Text Object
bpy.ops.object.text_add(location=(0, 0, 0), rotation=(1.5708, 0, 0))
obj = bpy.context.active_object
obj.name = "KhattAI_3D"
obj.data.body = """${opts.text.replace(/"/g, '\\"')}"""
obj.data.align_x = 'CENTER'
obj.data.align_y = 'CENTER'
obj.data.extrude = ${(opts.depth * 0.015).toFixed(3)}
obj.data.bevel_depth = ${(opts.bevel * 0.008).toFixed(3)}
obj.data.bevel_resolution = 4

# 2. Convert to clean Mesh
bpy.ops.object.convert(target='MESH')

# 3. Assign PBR Material
mat = bpy.data.materials.new(name="KhattAI_Material")
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
if bsdf:
    bsdf.inputs["Base Color"].default_value = (${r}, ${g}, ${b}, 1.0)
    bsdf.inputs["Metallic"].default_value = ${opts.metalness.toFixed(2)}
    bsdf.inputs["Roughness"].default_value = ${opts.roughness.toFixed(2)}
obj.data.materials.append(mat)

# 4. Add Studio Key Light
bpy.ops.object.light_add(type='AREA', location=(3, -3, 4))
light = bpy.context.active_object
light.data.energy = 300
light.data.size = 3
`;
}
