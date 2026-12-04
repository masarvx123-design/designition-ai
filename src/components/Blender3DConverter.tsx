import { Box, Brain, Code2, Download, KeyRound, RotateCw, Sparkles, Upload } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FONTS_CATALOG, FontEntry } from '../../data/fonts';
import { loadGoogleFont } from '../utils/fontLoader';
import {
  analyzeLogoWithGeminiBrain,
  loadGeminiKeys,
  saveGeminiKeys,
} from '../utils/geminiVisionHelper';
import {
  build3DMeshGroup,
  BUILTIN_SVG_LOGOS,
  ColoredShape,
  exportGroupToGLB,
  exportGroupToOBJ,
  exportGroupToSTL,
  generateBlenderPythonScript,
  imageTo3DShapes,
  svgTo3DColoredShapes,
  textTo3DShapes,
} from '../utils/mesh3dConverter';

type InputMode = 'text' | 'svg' | 'image';

interface Blender3DConverterProps {
  initialText?: string;
  initialFontId?: string;
}

interface MaterialPreset {
  id: string;
  nameAr: string;
  color: string;
  metalness: number;
  roughness: number;
  emissive?: string;
  emissiveIntensity?: number;
}

const MATERIAL_PRESETS: MaterialPreset[] = [
  { id: 'khatt-orange', nameAr: 'برتقالي ديزاينيشن', color: '#FF5500', metalness: 0.25, roughness: 0.28 },
  { id: 'gold', nameAr: 'ذهب معدني', color: '#F59E0B', metalness: 0.92, roughness: 0.18 },
  { id: 'chrome', nameAr: 'كروم فضي', color: '#E2E8F0', metalness: 0.96, roughness: 0.12 },
  { id: 'obsidian', nameAr: 'أسود لامع', color: '#111827', metalness: 0.45, roughness: 0.16 },
  { id: 'neon', nameAr: 'نيون متوهج', color: '#FF5500', metalness: 0.1, roughness: 0.35, emissive: '#FF5500', emissiveIntensity: 0.65 },
];

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function Blender3DConverter({
  initialText = 'ديزاينيشن',
  initialFontId = 'rakkas',
}: Blender3DConverterProps) {
  const [mode, setMode] = useState<InputMode>('text');
  const [text, setText] = useState(initialText);
  const [selectedFontId, setSelectedFontId] = useState(initialFontId);
  const [svgCode, setSvgCode] = useState(BUILTIN_SVG_LOGOS[0].svg);
  const [imageDataUrl, setImageDataUrl] = useState<string>('');
  const [backImage, setBackImage] = useState<string>('');
  const [rightImage, setRightImage] = useState<string>('');
  const [leftImage, setLeftImage] = useState<string>('');
  const [imgThreshold, setImgThreshold] = useState(140);
  const [imgInvert, setImgInvert] = useState(false);
  const [preserveColors, setPreserveColors] = useState(true);

  // Gemini AI Brain (4 keys in localStorage — AI thinks & tunes parameters, local engine cuts)
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatusMsg, setAiStatusMsg] = useState<string | null>(null);
  const [showKeysBox, setShowKeysBox] = useState(false);
  const [geminiKeys, setGeminiKeys] = useState<string[]>(() => loadGeminiKeys());

  useEffect(() => {
    if (initialText) {
      setText(initialText);
      setMode('text');
    }
  }, [initialText]);

  useEffect(() => {
    if (initialFontId) setSelectedFontId(initialFontId);
  }, [initialFontId]);

  // 3D Geometry & Material Controls (100% deterministic, zero AI)
  const [depth, setDepth] = useState(14);
  const [bevel, setBevel] = useState(2);
  const [materialId, setMaterialId] = useState('khatt-orange');
  const [customColor, setCustomColor] = useState('#FF5500');
  const [autoRotate, setAutoRotate] = useState(true);
  const [fontReadyTick, setFontReadyTick] = useState(0);

  const mountRef = useRef<HTMLDivElement>(null);
  const currentGroupRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  const selectedFont: FontEntry = useMemo(
    () => FONTS_CATALOG.find((f) => f.id === selectedFontId) || FONTS_CATALOG[0],
    [selectedFontId]
  );

  const activeMat = useMemo(
    () => MATERIAL_PRESETS.find((m) => m.id === materialId) || MATERIAL_PRESETS[0],
    [materialId]
  );

  // Load Google Font & trigger 3D rebuild once font face is ready
  useEffect(() => {
    loadGoogleFont(selectedFont);
    document.fonts
      .load(`700 80px "${selectedFont.family}"`)
      .then(() => setFontReadyTick((t) => t + 1))
      .catch(() => setFontReadyTick((t) => t + 1));
  }, [selectedFont]);

  // Initialize Three.js Scene + Lights + OrbitControls once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F8FAFC');
    sceneRef.current = scene;

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 420;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.8, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;

    // 3-Point Studio Lighting
    scene.add(new THREE.AmbientLight('#FFFFFF', 0.85));
    const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.8);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#FF8844', 1.1);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#E0F2FE', 0.7);
    fillLight.position.set(0, -4, 3);
    scene.add(fillLight);

    // Subtle Blender-style floor grid
    const grid = new THREE.GridHelper(12, 16, '#CBD5E1', '#E2E8F0');
    grid.position.y = -1.6;
    scene.add(grid);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const animate = () => {
      if (autoRotateRef.current && currentGroupRef.current) {
        currentGroupRef.current.rotation.y += 0.008;
      }
      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  // Rebuild 3D Geometry whenever text, SVG, image, font, depth, bevel, or material changes
  useEffect(() => {
    let cancelled = false;
    const scene = sceneRef.current;
    if (!scene) return;

    const applyShapes = (
      shapes: THREE.Shape[] | ColoredShape[],
      flipY: boolean,
      texDims?: { w: number; h: number }
    ) => {
      if (cancelled || !sceneRef.current) return;
      if (currentGroupRef.current) {
        sceneRef.current.remove(currentGroupRef.current);
        currentGroupRef.current.traverse((obj) => {
          const m = obj as THREE.Mesh;
          if (m.geometry) m.geometry.dispose();
        });
      }

      const group = build3DMeshGroup(
        shapes,
        {
          depth: depth * 2,
          bevelThickness: bevel * 0.7,
          bevelSize: bevel * 0.5,
          bevelSegments: 3,
          color: customColor,
          metalness: activeMat.metalness,
          roughness: activeMat.roughness,
          emissive: activeMat.emissive,
          emissiveIntensity: activeMat.emissiveIntensity,
          preserveColors,
          textureDataUrl: mode === 'image' ? imageDataUrl : undefined,
          textureWidth: texDims?.w,
          textureHeight: texDims?.h,
          sideTextures:
            mode === 'image'
              ? {
                  front: imageDataUrl || undefined,
                  back: backImage || undefined,
                  right: rightImage || undefined,
                  left: leftImage || undefined,
                }
              : undefined,
        },
        flipY
      );

      currentGroupRef.current = group;
      sceneRef.current.add(group);
    };

    if (mode === 'text') {
      const shapes = textTo3DShapes(
        text,
        selectedFont.family,
        selectedFont.weights[selectedFont.weights.length - 1] || 700
      );
      applyShapes(shapes, false);
    } else if (mode === 'svg') {
      applyShapes(svgTo3DColoredShapes(svgCode), true);
    } else if (mode === 'image' && imageDataUrl) {
      imageTo3DShapes(imageDataUrl, imgThreshold, imgInvert).then((res) => {
        applyShapes(res.shapes, false, { w: res.imageWidth, h: res.imageHeight });
      });
    }

    return () => {
      cancelled = true;
    };
  }, [mode, text, svgCode, imageDataUrl, backImage, rightImage, leftImage, imgThreshold, imgInvert, preserveColors, selectedFont, depth, bevel, customColor, activeMat, fontReadyTick]);

  const handleSideUpload = (setter: (val: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result);
        setMode('image');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRunAiBrain = async () => {
    const imgs: { label: string; dataUrl: string }[] = [];
    if (imageDataUrl) imgs.push({ label: 'Front', dataUrl: imageDataUrl });
    if (backImage) imgs.push({ label: 'Back', dataUrl: backImage });
    if (rightImage) imgs.push({ label: 'Right', dataUrl: rightImage });
    if (leftImage) imgs.push({ label: 'Left', dataUrl: leftImage });
    if (imgs.length === 0) {
      setAiStatusMsg('ارفع صورة واحدة على الأقل (الأمام) ليحللها الذكاء الاصطناعي.');
      return;
    }
    setAiLoading(true);
    setAiStatusMsg(null);
    try {
      const { plan, usedKeyIndex } = await analyzeLogoWithGeminiBrain(imgs, aiPrompt, geminiKeys);
      setImgThreshold(plan.threshold);
      setImgInvert(plan.invert);
      setDepth(plan.depth);
      setBevel(plan.bevel);
      setPreserveColors(plan.preserveColors);
      setCustomColor(plan.sideColor);
      setAiStatusMsg(`✓ (مفتاح #${usedKeyIndex + 1}): ${plan.notesAr}`);
    } catch (err) {
      setAiStatusMsg(err instanceof Error ? err.message : 'تعذر التحليل');
    } finally {
      setAiLoading(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.name.toLowerCase().endsWith('.svg') || file.type === 'image/svg+xml') {
      const content = await file.text();
      setSvgCode(content);
      setMode('svg');
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImageDataUrl(reader.result);
          setMode('image');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExportGLB = async () => {
    if (!currentGroupRef.current) return;
    const blob = await exportGroupToGLB(currentGroupRef.current);
    triggerDownload(blob, `khatt-ai-3d-${mode === 'text' ? 'text' : 'logo'}.glb`);
  };

  const handleExportOBJ = () => {
    if (!currentGroupRef.current) return;
    const blob = exportGroupToOBJ(currentGroupRef.current);
    triggerDownload(blob, `khatt-ai-3d-${mode === 'text' ? 'text' : 'logo'}.obj`);
  };

  const handleExportSTL = () => {
    if (!currentGroupRef.current) return;
    const blob = exportGroupToSTL(currentGroupRef.current);
    triggerDownload(blob, `khatt-ai-3d-${mode === 'text' ? 'text' : 'logo'}.stl`);
  };

  const handleExportBlenderPy = () => {
    const py = generateBlenderPythonScript({
      mode: mode === 'text' ? 'text' : 'svg',
      text: text.trim() || 'ديزاينيشن',
      depth,
      bevel,
      color: customColor,
      metalness: activeMat.metalness,
      roughness: activeMat.roughness,
    });
    triggerDownload(new Blob([py], { type: 'text/x-python;charset=utf-8' }), 'khatt-ai-blender.py');
  };

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#131622]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5500] text-white shadow-sm shadow-orange-500/25">
            <Box className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              محوّل النصوص والشعارات لمجسمات 3D و Blender
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              تحويل فوري محلي بدون AI ولا أي تكلفة — صدّر مباشرة بصيغة GLB / OBJ / STL أو سكريبت بلندر
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportGLB}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#E04B00] active:scale-95"
          >
            <Download className="h-3.5 w-3.5" />
            <span>تصدير GLB لبلندر</span>
          </button>
          <button
            type="button"
            onClick={handleExportOBJ}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#FF5500] hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <span>OBJ</span>
          </button>
          <button
            type="button"
            onClick={handleExportSTL}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#FF5500] hover:text-[#FF5500] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <span>STL</span>
          </button>
          <button
            type="button"
            onClick={handleExportBlenderPy}
            className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-bold text-[#FF5500] hover:bg-orange-100 dark:border-orange-900/50 dark:bg-orange-950/40"
            title="تنزيل سكريبت بايثون لتشغيله داخل Blender"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>.py</span>
          </button>
        </div>
      </div>

      {/* Body Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Controls (5 cols) */}
        <div className="space-y-4 lg:col-span-5">
          {/* Mode Tabs */}
          <div className="flex rounded-2xl border border-slate-200 bg-[#FAFAFA] p-1 dark:border-slate-800 dark:bg-[#0B0D14]">
            <button
              type="button"
              onClick={() => setMode('text')}
              className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${
                mode === 'text' ? 'bg-[#FF5500] text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              نص 3D (عربي / إنجليزي)
            </button>
            <button
              type="button"
              onClick={() => setMode(imageDataUrl ? 'image' : 'svg')}
              className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${
                mode === 'svg' || mode === 'image'
                  ? 'bg-[#FF5500] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              شعار (SVG / PNG / JPG) إلى 3D
            </button>
          </div>

          {mode === 'text' ? (
            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-[#0B0D14]">
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="اكتب الكلمة أو الشعار..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-900 focus:border-[#FF5500] focus:outline-none dark:border-slate-700 dark:bg-[#131622] dark:text-white"
              />
              <select
                value={selectedFontId}
                onChange={(e) => setSelectedFontId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-[#FF5500] focus:outline-none dark:border-slate-700 dark:bg-[#131622] dark:text-slate-100"
              >
                {FONTS_CATALOG.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nameAr} — {f.nameEn}
                  </option>
                ))}
              </select>
              <div className="flex flex-wrap gap-1.5">
                {['ديزاينيشن', 'مسار', 'KHATT', '3D'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setText(s)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      text === s ? 'bg-[#FF5500] text-white' : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-[#0B0D14]">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-orange-300 bg-orange-50/50 py-3 text-xs font-bold text-[#FF5500] hover:bg-orange-50 dark:border-orange-900/50 dark:bg-orange-950/20">
                <Upload className="h-4 w-4" />
                <span>ارفع شعار (SVG أو صورة PNG / JPG) من جهازك</span>
                <input
                  type="file"
                  accept=".svg,.png,.jpg,.jpeg,.webp,image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>

              {mode === 'image' && imageDataUrl && (
                <div className="space-y-2.5">
                  {/* Multi-View 4 Images Grid (Front / Back / Right / Left) */}
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {(
                      [
                        ['الأمام (أساسي)', imageDataUrl, setImageDataUrl],
                        ['الخلف', backImage, setBackImage],
                        ['اليمين', rightImage, setRightImage],
                        ['اليسار', leftImage, setLeftImage],
                      ] as [string, string, (v: string) => void][]
                    ).map(([label, val, setter]) => (
                      <label
                        key={label}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border p-2 text-center text-[10px] font-bold transition ${
                          val
                            ? 'border-[#FF5500] bg-orange-50/70 text-[#FF5500] dark:bg-orange-950/30'
                            : 'border-slate-200 bg-white text-slate-500 hover:border-orange-300 dark:border-slate-700 dark:bg-[#131622]'
                        }`}
                      >
                        <span className="truncate">{label}</span>
                        <span className="mt-0.5 text-[9px] opacity-80">{val ? '✓ مرفوعة' : '+ رفع'}</span>
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp,image/*"
                          onChange={handleSideUpload(setter)}
                          className="hidden"
                        />
                      </label>
                    ))}
                  </div>

                  {/* Gemini AI Brain Box */}
                  <div className="space-y-2 rounded-xl border border-orange-200 bg-white p-2.5 text-[11px] dark:border-orange-900/40 dark:bg-[#131622]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-bold text-[#FF5500]">
                        <Brain className="h-3.5 w-3.5" />
                        <span>عقل AI لبلندر (يشرح للقص ولا يقص بنفسه)</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowKeysBox((s) => !s)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:text-[#FF5500] dark:bg-slate-800 dark:text-slate-300"
                      >
                        <KeyRound className="h-3 w-3" />
                        <span>مفاتيح AI (4)</span>
                      </button>
                    </div>

                    {showKeysBox && (
                      <div className="grid grid-cols-1 gap-1.5 rounded-lg bg-slate-50 p-2 dark:bg-slate-900">
                        <span className="text-[10px] text-slate-500">
                          تُحفظ مفاتيح Gemini محلياً في متصفحك فقط (حتى 4 مفاتيح مع تبديل تلقائي):
                        </span>
                        {[0, 1, 2, 3].map((kIdx) => (
                          <input
                            key={kIdx}
                            type="password"
                            dir="ltr"
                            value={geminiKeys[kIdx] || ''}
                            onChange={(e) => {
                              const next = [...geminiKeys];
                              next[kIdx] = e.target.value;
                              setGeminiKeys(next);
                              saveGeminiKeys(next);
                            }}
                            placeholder={`Gemini API Key #${kIdx + 1}`}
                            className="h-7 rounded border border-slate-200 bg-white px-2 text-[10px] dark:border-slate-700 dark:bg-[#131622]"
                          />
                        ))}
                      </div>
                    )}

                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="اشرح للـ AI كيف تريد القص والبروز..."
                        className="h-8 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 text-[11px] focus:border-[#FF5500] focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                      />
                      <button
                        type="button"
                        onClick={handleRunAiBrain}
                        disabled={aiLoading}
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#FF5500] px-2.5 text-[11px] font-bold text-white hover:bg-[#E04B00] disabled:opacity-60"
                      >
                        <Brain className="h-3.5 w-3.5" />
                        <span>{aiLoading ? 'يفكر...' : 'ضبط ذكي'}</span>
                      </button>
                    </div>

                    {aiStatusMsg && (
                      <p className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">{aiStatusMsg}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-orange-200 bg-white p-2.5 text-[11px] dark:border-orange-900/40 dark:bg-[#131622]">
                    <label className="flex flex-1 items-center gap-2 font-semibold text-slate-600 dark:text-slate-300">
                      <span>حدة القص ({imgThreshold}):</span>
                      <input
                        type="range"
                        min={30}
                        max={230}
                        value={imgThreshold}
                        onChange={(e) => setImgThreshold(Number(e.target.value))}
                        className="h-1.5 flex-1 accent-[#FF5500]"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setImgInvert((v) => !v)}
                      className={`rounded-lg px-2.5 py-1 font-bold transition ${
                        imgInvert ? 'bg-[#FF5500] text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      عكس التحديد
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreserveColors((v) => !v)}
                      className={`rounded-lg px-2.5 py-1 font-bold transition ${
                        preserveColors ? 'bg-[#FF5500] text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      ألوان الصورة الأصلية
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {BUILTIN_SVG_LOGOS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSvgCode(item.svg);
                      setMode('svg');
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      mode === 'svg' && svgCode === item.svg
                        ? 'bg-[#FF5500] text-white'
                        : 'bg-white text-slate-600 hover:text-[#FF5500] dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {item.nameAr}
                  </button>
                ))}
              </div>

              {mode === 'svg' && (
                <textarea
                  rows={3}
                  value={svgCode}
                  onChange={(e) => setSvgCode(e.target.value)}
                  dir="ltr"
                  placeholder="<svg>...</svg>"
                  className="w-full rounded-xl border border-slate-200 bg-white p-2 font-mono text-[11px] text-slate-700 focus:border-[#FF5500] focus:outline-none dark:border-slate-700 dark:bg-[#131622] dark:text-slate-200"
                />
              )}
            </div>
          )}

          {/* Extrusion, Bevel & Material */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-[#0B0D14]">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
              <Sparkles className="h-4 w-4 text-[#FF5500]" />
              <span>سماكة المجسم والمادة (PBR)</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>البروز (Depth): {depth}</span>
                <input
                  type="range"
                  min={2}
                  max={40}
                  value={depth}
                  onChange={(e) => setDepth(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#FF5500]"
                />
              </label>

              <label className="space-y-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>شطف الحواف (Bevel): {bevel}</span>
                <input
                  type="range"
                  min={0}
                  max={6}
                  step={0.5}
                  value={bevel}
                  onChange={(e) => setBevel(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#FF5500]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <input
                type="color"
                value={customColor}
                onChange={(e) => setCustomColor(e.target.value)}
                className="h-7 w-9 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
              />
              {MATERIAL_PRESETS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMaterialId(m.id);
                    setCustomColor(m.color);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    materialId === m.id
                      ? 'bg-[#FF5500] text-white'
                      : 'bg-white text-slate-700 hover:border-[#FF5500] dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {m.nameAr}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive 3D Viewport (7 cols) */}
        <div className="flex flex-col space-y-2 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-3 lg:col-span-7 dark:border-slate-800 dark:bg-[#0B0D14]">
          <div className="flex items-center justify-between px-1 text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-200">
              معاينة 3D تفاعلية (اسحب بالماوس للتدوير والتقريب)
            </span>
            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                autoRotate ? 'bg-[#FF5500] text-white' : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <RotateCw className="h-3 w-3" />
              <span>تدوير تلقائي</span>
            </button>
          </div>

          <div
            ref={mountRef}
            className="h-[380px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800"
          />

          <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
            في Blender: افتح <span dir="ltr" className="font-mono font-semibold">File → Import → glTF 2.0 (.glb)</span> أو <span dir="ltr" className="font-mono font-semibold">Wavefront (.obj)</span> لاستيراد المجسم فوراً.
          </p>
        </div>
      </div>
    </section>
  );
}
