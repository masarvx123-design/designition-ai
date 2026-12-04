export type AspectRatio = '9:16' | '1:1' | '16:9';
export type ColorMode = 'solid' | 'gradient' | 'animated-gradient';
export type BgMode = 'auto' | 'white' | 'paper' | 'dark-grid' | 'orange-studio' | 'custom';

export interface EmojiAttachment {
  charIndex: number;
  emoji: string;
  motionId: string;
}

export interface MotionRenderParams {
  text: string;
  fontFamily: string;
  fontWeight: number;
  effectId: string;
  duration: number;
  aspectRatio: AspectRatio;
  colorMode: ColorMode;
  textColor: string;
  gradientColors: [string, string, string];
  gradientAngle: number;
  highlightColor: string;
  bgMode: BgMode;
  customBgColor: string;
  fontSizeScale: number;
  emojiAttachment?: EmojiAttachment | null;
  disableBlur?: boolean;
}

export function getCanvasDimensions(ratio: AspectRatio, preview = false): { width: number; height: number } {
  if (preview) {
    if (ratio === '9:16') return { width: 540, height: 960 };
    if (ratio === '16:9') return { width: 960, height: 540 };
    return { width: 720, height: 720 };
  }
  if (ratio === '9:16') return { width: 1080, height: 1920 };
  if (ratio === '16:9') return { width: 1920, height: 1080 };
  return { width: 1080, height: 1080 };
}

function isArabicText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - clamp(x, 0, 1), 3);
}

function easeOutExpo(x: number): number {
  const t = clamp(x, 0, 1);
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const t = clamp(x, 0, 1);
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function springOut(x: number): number {
  const t = clamp(x, 0, 1);
  return 1 - Math.exp(-7.5 * t) * Math.cos(15 * t);
}

function elasticOut(x: number): number {
  const t = clamp(x, 0, 1);
  if (t === 0 || t === 1) return t;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createTextFill(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  params: MotionRenderParams
): string | CanvasGradient {
  if (params.colorMode === 'solid') return params.textColor;
  const shift = params.colorMode === 'animated-gradient' ? (t * 0.45) % 1 : 0;
  const angleRad = ((params.gradientAngle + shift * 360) * Math.PI) / 180;
  const r = Math.max(w, h) * 0.42;
  const grad = ctx.createLinearGradient(
    -Math.cos(angleRad) * r,
    -Math.sin(angleRad) * r,
    Math.cos(angleRad) * r,
    Math.sin(angleRad) * r
  );
  grad.addColorStop(0, params.gradientColors[0]);
  grad.addColorStop(0.5, params.gradientColors[1]);
  grad.addColorStop(1, params.gradientColors[2]);
  return grad;
}

// Inline sentence templates where {W} is placed directly inside the sentence at (w/2, h/2)
const EN_INLINE_ARTICLES = [
  {
    crumb: 'Archive / Visual Media / Vol. 14',
    title: 'The Architecture of {W}',
    before: ['Recent studies in visual cognition', 'demonstrate how'],
    centerPrefix: 'the core ',
    centerSuffix: ' principle commands',
    after: [
      'immediate retention across fast',
      'editorial cuts. When surrounding',
      'context shifts rapidly, the eye',
      'locks onto high-contrast focus.',
    ],
  },
  {
    crumb: 'Research / Typography / 2026',
    title: 'Understanding {W} Motion',
    before: ['By anchoring a single keyword', 'inside shifting layouts,'],
    centerPrefix: 'a true ',
    centerSuffix: ' transition bridges',
    after: [
      'disparate frames seamlessly without',
      'losing typographic continuity or',
      'forcing the viewer to re-orient',
      'between rapid editorial cuts.',
    ],
  },
  {
    crumb: 'Journal / Design / Issue 08',
    title: 'The Impact of {W}',
    before: ['Designers and motion directors', 'rely on'],
    centerPrefix: 'focused ',
    centerSuffix: ' framing to hold',
    after: [
      'attention past the first three',
      'seconds. Notice how peripheral',
      'blur isolates the highlighted',
      'word inside the sentence itself.',
    ],
  },
  {
    crumb: 'Editorial / Creative Lab',
    title: 'Mastering {W} Today',
    before: ['Modern short-form storytelling', 'proves that'],
    centerPrefix: 'every ',
    centerSuffix: ' frame builds',
    after: [
      'unmistakable visual momentum,',
      'turning ordinary articles into',
      'high-retention kinetic stories.',
    ],
  },
];

const AR_INLINE_ARTICLES = [
  {
    crumb: 'الأرشيف / الإخراج البصري / العدد ١٤',
    title: 'قوة مفهوم {W} في التصميم',
    before: ['تشير أحدث دراسات الإدراك البصري', 'إلى أن توظيف'],
    centerPrefix: 'تقنية ',
    centerSuffix: ' داخل الجملة يرفع',
    after: [
      'نسبة التركيز والاحتفاظ بالمشاهد',
      'إلى أقصى درجة ممكنة، حيث تلتقط',
      'العين الكلمة المظللة فوراً وسط',
      'الصفحات المتسارعة بدون تشتيت.',
    ],
  },
  {
    crumb: 'أبحاث / الخط العربي / ٢٠٢٦',
    title: 'مستقبل {W} والمحتوى المرئي',
    before: ['يربط هذا الأسلوب بين عشرات', 'المقالات المختلفة عبر'],
    centerPrefix: 'إبراز ',
    centerSuffix: ' في قلب السطر',
    after: [
      'مع اختلاف الخطوط وملمس الورق',
      'بين النسخ والكوفي والحديث، مما',
      'يمنح الفيديو إيقاعاً وثائقياً',
      'سينمائياً عالي الاحترافية.',
    ],
  },
  {
    crumb: 'مجلة التصميم / الموشن / الإصدار ٠٨',
    title: 'أسرار {W} في الريلز',
    before: ['تعتمد المنصات الحديثة على', 'تقديم'],
    centerPrefix: 'فكرة ',
    centerSuffix: ' بوضوح حاد وسط',
    after: [
      'سياق تحريري متغير بسرعة فائقة،',
      'لتبقى الكلمة المحورية ثابتة في',
      'بؤرة العين من اللحظة الأولى.',
    ],
  },
];

const EN_CUT_FONTS = ['Georgia', 'Inter', 'Courier New', 'Times New Roman', 'Arial', 'IBM Plex Sans Arabic'];
const AR_CUT_FONTS = ['IBM Plex Sans Arabic', 'Amiri', 'Cairo', 'Tajawal', 'El Messiri', 'IBM Plex Sans Arabic'];

function drawMatchCutFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  params: MotionRenderParams,
  word: string,
  arabic: boolean
) {
  const safeT = Math.max(0, t);
  const cutInterval = 0.11;
  const frameIdx = Math.floor(safeT / cutInterval);
  const subT = (safeT % cutInterval) / cutInterval;
  const dur = Math.max(1, params.duration);
  const progress = clamp(safeT / dur, 0, 1);

  const isDarkGrid =
    params.effectId === 'match-cut-dark-grid' ||
    (params.effectId === 'match-cut-cinematic-strobe' && frameIdx % 2 === 1);
  const isOrangePulse = params.effectId === 'match-cut-orange-pulse';
  const isHighContrast = params.effectId === 'match-cut-high-contrast';
  const isRadialBlur = params.effectId === 'match-cut-radial-blur' || params.effectId === 'match-cut-classic';

  const baseUnit = Math.min(w, h);
  const bodySize = Math.round(baseUnit * 0.058 * Math.min(1.15, Math.max(0.75, params.fontSizeScale)));
  const titleSize = Math.round(bodySize * 1.24);
  const lineGap = bodySize * 1.62;

  if (isDarkGrid) {
    ctx.fillStyle = '#090A0F';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    const step = Math.round(w / 14);
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    const glow = ctx.createRadialGradient(w / 2, h * 0.88, 10, w / 2, h * 0.88, h * 0.65);
    glow.addColorStop(0, 'rgba(255, 85, 0, 0.35)');
    glow.addColorStop(1, 'rgba(255, 85, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  } else {
    const paperPalette = isHighContrast
      ? ['#FFFFFF', '#F3F4F6']
      : isOrangePulse
      ? ['#FFFFFF', '#FFF4ED', '#FFEDD5']
      : ['#ECE8DF', '#E5E0D5', '#EFECE6', '#E8E3D9'];
    ctx.fillStyle = paperPalette[frameIdx % paperPalette.length];
    ctx.fillRect(0, 0, w, h);
  }

  const articles = arabic ? AR_INLINE_ARTICLES : EN_INLINE_ARTICLES;
  const art = articles[frameIdx % articles.length];
  const cutFont = arabic
    ? AR_CUT_FONTS[frameIdx % AR_CUT_FONTS.length]
    : EN_CUT_FONTS[frameIdx % EN_CUT_FONTS.length];

  const camZoom =
    params.effectId === 'match-cut-split-zoom'
      ? 0.96 + progress * 0.14
      : 1 + (1 - easeOutExpo(subT)) * 0.02;
  const camRot = isDarkGrid ? 0 : (seededRand(frameIdx * 11) - 0.5) * 0.03;

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(camRot);
  ctx.scale(camZoom, camZoom);

  const wordFont = `${params.fontWeight} ${bodySize}px "${params.fontFamily}", "${cutFont}", sans-serif`;
  const bodyFont = `400 ${bodySize}px "${cutFont}", "IBM Plex Sans Arabic", sans-serif`;

  ctx.font = wordFont;
  const wordW = ctx.measureText(word).width;
  const padX = bodySize * 0.18;
  const padY = bodySize * 0.18;

  if (!isDarkGrid) {
    ctx.save();
    if (isRadialBlur && !params.disableBlur && 'filter' in ctx) {
      ctx.filter = `blur(${params.effectId === 'match-cut-radial-blur' ? 1.8 : 1.0}px)`;
    }

    ctx.strokeStyle = isHighContrast ? 'rgba(0,0,0,0.06)' : 'rgba(110, 98, 82, 0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.moveTo((seededRand(frameIdx * 13 + i) - 0.5) * w * 1.2, (seededRand(frameIdx * 17 + i) - 0.5) * h * 1.2);
      ctx.lineTo((seededRand(frameIdx * 29 + i) - 0.5) * w * 1.2, (seededRand(frameIdx * 31 + i) - 0.5) * h * 1.2);
      ctx.stroke();
    }

    ctx.textBaseline = 'middle';
    ctx.direction = arabic ? 'rtl' : 'ltr';
    ctx.font = bodyFont;
    ctx.fillStyle = 'rgba(20, 28, 45, 0.85)';
    const gap = bodySize * 0.24;
    const prefixW = ctx.measureText(art.centerPrefix).width;

    let anchorX: number;
    if (arabic) {
      ctx.textAlign = 'left';
      ctx.fillText(art.centerPrefix, wordW / 2 + gap, 0);
      ctx.textAlign = 'right';
      ctx.fillText(art.centerSuffix, -wordW / 2 - gap, 0);
      anchorX = Math.min(w * 0.44, wordW / 2 + gap + prefixW);
    } else {
      ctx.textAlign = 'right';
      ctx.fillText(art.centerPrefix, -wordW / 2 - gap, 0);
      ctx.textAlign = 'left';
      ctx.fillText(art.centerSuffix, wordW / 2 + gap, 0);
      anchorX = Math.max(-w * 0.44, -wordW / 2 - gap - prefixW);
    }

    ctx.textAlign = arabic ? 'right' : 'left';
    const maxLineW = w * 0.82;

    art.before.forEach((line, i) => {
      const idxFromCenter = art.before.length - i;
      const y = -idxFromCenter * lineGap;
      ctx.fillStyle = 'rgba(20, 28, 45, 0.72)';
      ctx.fillText(line, anchorX, y, maxLineW);
    });

    const titleY = -(art.before.length + 1.35) * lineGap;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.font = `800 ${titleSize}px "${cutFont}", "IBM Plex Sans Arabic", sans-serif`;
    ctx.fillText(art.title.replace('{W}', word), anchorX, titleY, maxLineW);

    ctx.fillStyle = 'rgba(100, 116, 139, 0.65)';
    ctx.font = `600 ${Math.round(bodySize * 0.62)}px "${cutFont}", sans-serif`;
    ctx.fillText(art.crumb, anchorX, titleY - lineGap * 0.85, maxLineW);

    ctx.font = bodyFont;
    art.after.forEach((line, i) => {
      const y = (i + 1) * lineGap;
      ctx.fillStyle = i < 2 ? 'rgba(20, 28, 45, 0.75)' : 'rgba(20, 28, 45, 0.55)';
      ctx.fillText(line, anchorX, y, maxLineW);
    });

    ctx.restore();

    const vig = ctx.createRadialGradient(0, 0, baseUnit * 0.18, 0, 0, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(15, 23, 42, 0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(-w, -h, w * 2, h * 2);
  }

  ctx.font = wordFont;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = arabic ? 'rtl' : 'ltr';

  if (!isDarkGrid || isHighContrast) {
    ctx.fillStyle = params.highlightColor;
    ctx.beginPath();
    ctx.roundRect(-wordW / 2 - padX, -bodySize * 0.58 - padY * 0.3, wordW + padX * 2, bodySize * 1.16 + padY * 0.6, 6);
    ctx.fill();
  } else {
    ctx.shadowColor = params.highlightColor;
    ctx.shadowBlur = 28;
  }

  ctx.fillStyle =
    isDarkGrid && params.colorMode === 'solid' && params.textColor === '#111827'
      ? '#FFFFFF'
      : createTextFill(ctx, w, h, t, params);
  ctx.fillText(word, 0, 1);

  if (params.effectId === 'match-cut-news-ticker' && !isDarkGrid) {
    ctx.fillStyle = params.highlightColor;
    ctx.fillRect(-w / 2, h * 0.34, w, baseUnit * 0.06);
    ctx.fillStyle = '#111827';
    ctx.font = `800 ${Math.round(bodySize * 0.78)}px "${params.fontFamily}", sans-serif`;
    ctx.fillText(`${word}  •  KHATT AI  •  ${word}`, 0, h * 0.37);
  }

  ctx.restore();
}

// Helper: Draw crisp blinking vertical text cursor `|` (Image 2 style!)
function drawCursorBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  height: number,
  t: number,
  color: string,
  alwaysOn = false
) {
  const blink = alwaysOn || Math.floor(t * 2.8) % 2 === 0;
  if (!blink) return;
  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  const barW = Math.max(4, Math.round(height * 0.075));
  ctx.beginPath();
  ctx.roundRect(x - barW / 2, y - height * 0.52, barW, height * 1.04, barW / 2);
  ctx.fill();
  ctx.restore();
}

export function renderMotionFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rawT: number,
  params: MotionRenderParams
) {
  const t = Math.max(0, rawT);
  const word = params.text.trim() || 'خَطّ';
  const arabic = isArabicText(word);
  const dur = Math.max(1, params.duration);
  const enter = clamp(t / Math.min(0.9, dur * 0.42), 0, 1);
  const baseUnit = Math.min(w, h);
  const fontSize = Math.round(baseUnit * 0.145 * params.fontSizeScale);
  const fontStr = `${params.fontWeight} ${fontSize}px "${params.fontFamily}", "IBM Plex Sans Arabic", "Inter", sans-serif`;

  ctx.clearRect(0, 0, w, h);

  // 1. MATCH CUT FAMILY
  if (params.effectId.startsWith('match-cut-')) {
    drawMatchCutFrame(ctx, w, h, t, params, word, arabic);
    if (params.emojiAttachment && params.emojiAttachment.emoji && word.length > 0) {
      const mcSize = Math.round(baseUnit * 0.058 * Math.min(1.15, Math.max(0.75, params.fontSizeScale)));
      const mcFont = `${params.fontWeight} ${mcSize}px "${params.fontFamily}", "IBM Plex Sans Arabic", sans-serif`;
      drawEmojiOnLetter(ctx, w, h, t, enter, mcFont, mcSize, word, arabic, params.emojiAttachment);
    }
    return;
  }

  const id = params.effectId;
  const darkEffects = new Set([
    'cursor-typewriter-dark',
    'cursor-terminal-decode',
    'laser-etch',
    'neon-sign-ignite',
    'spotlight-word',
    'matrix-rain',
    'hologram-flicker',
    'cyber-grid',
    'hud-target-lock',
    'laser-grid-scan',
    'aurora-glow-shift',
    'radar-sweep-reveal',
    'warp-speed-streaks',
    'particle-burst-orange',
  ]);

  const useDarkBg =
    params.bgMode === 'dark-grid' ||
    (params.bgMode === 'auto' && darkEffects.has(id));

  let bgFill: string | CanvasGradient = '#FFFFFF';
  if (params.bgMode === 'custom') {
    bgFill = params.customBgColor;
  } else if (params.bgMode === 'orange-studio') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#FFF7ED');
    g.addColorStop(1, '#FFEDD5');
    bgFill = g;
  } else if (params.bgMode === 'paper' || id === 'paper-crumple-pop') {
    bgFill = '#EFECE6';
  } else if (useDarkBg) {
    bgFill = '#0B0D14';
  }

  ctx.fillStyle = bgFill;
  ctx.fillRect(0, 0, w, h);

  // Ambient Dynamic Backgrounds
  if (id === 'cyber-grid' || params.bgMode === 'dark-grid') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 85, 0, 0.2)';
    ctx.lineWidth = 1.5;
    const step = Math.round(w / 12);
    const offset = (t * 55) % step;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = offset; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  } else if (id === 'matrix-rain') {
    ctx.save();
    ctx.fillStyle = 'rgba(34, 197, 94, 0.35)';
    ctx.font = `700 ${Math.round(baseUnit * 0.028)}px monospace`;
    const cols = 16;
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * (w / cols);
      const y = ((t * (220 + (c % 5) * 65) + c * 97) % (h + 120)) - 60;
      ctx.fillText(c % 2 === 0 ? '01' : 'خَطّ', x, y);
    }
    ctx.restore();
  } else if (id === 'kinetic-marquee-bg') {
    ctx.save();
    ctx.font = `900 ${Math.round(baseUnit * 0.085)}px "${params.fontFamily}", sans-serif`;
    ctx.fillStyle = 'rgba(255, 85, 0, 0.09)';
    ctx.textBaseline = 'middle';
    for (let row = -2; row <= 2; row++) {
      if (row === 0) continue;
      const dir = row % 2 === 0 ? 1 : -1;
      const xShift = ((t * 140 * dir) % (w * 0.8));
      ctx.fillText(`${word}  •  ${word}  •  ${word}  •  ${word}`, w / 2 + xShift - w * 0.5, h / 2 + row * baseUnit * 0.16);
    }
    ctx.restore();
  } else if (id === 'aurora-glow-shift') {
    ctx.save();
    const g1 = ctx.createRadialGradient(
      w * (0.5 + Math.cos(t * 1.4) * 0.25),
      h * (0.5 + Math.sin(t * 1.1) * 0.2),
      10,
      w / 2,
      h / 2,
      baseUnit * 0.6
    );
    g1.addColorStop(0, 'rgba(255, 85, 0, 0.45)');
    g1.addColorStop(0.5, 'rgba(250, 204, 21, 0.2)');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  } else if (id === 'kinetic-halftone-pop') {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 85, 0, 0.14)';
    const gap = Math.round(baseUnit * 0.055);
    for (let x = gap / 2; x < w; x += gap) {
      for (let y = gap / 2; y < h; y += gap) {
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else if (id === 'warp-speed-streaks') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 85, 0, 0.45)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const r1 = ((t * 380 + i * 37) % (baseUnit * 0.6)) + baseUnit * 0.12;
      const r2 = r1 + baseUnit * 0.18;
      ctx.beginPath();
      ctx.moveTo(w / 2 + Math.cos(ang) * r1, h / 2 + Math.sin(ang) * r1);
      ctx.lineTo(w / 2 + Math.cos(ang) * r2, h / 2 + Math.sin(ang) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  const eCubic = easeOutCubic(enter);
  const eExpo = easeOutExpo(enter);
  const eBack = easeOutBack(enter);
  const eSpring = springOut(enter);
  const eElastic = elasticOut(enter);

  // 2. CURSOR | TYPING FAMILY (Image 2 Reference — Exact Vertical Cursor Bar!)
  if (id.startsWith('cursor-')) {
    ctx.save();
    ctx.font = fontStr;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = arabic ? 'rtl' : 'ltr';

    const fullW = Math.min(w * 0.86, ctx.measureText(word).width);
    const typeProg = clamp(t / Math.min(1.15, dur * 0.48), 0, 1);
    const easedType = easeOutCubic(typeProg);
    const fill =
      useDarkBg && params.colorMode === 'solid' && params.textColor === '#111827'
        ? '#FFFFFF'
        : createTextFill(ctx, w, h, t, params);

    const cursorColor = id === 'cursor-typewriter-white' ? '#FF5500' : useDarkBg ? '#FFFFFF' : '#FF5500';
    const leftEdge = w / 2 - fullW / 2;
    const rightEdge = w / 2 + fullW / 2;

    if (id === 'cursor-terminal-decode' && typeProg < 0.92) {
      const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#%';
      const chars = word.split('').map((ch, idx) => {
        if (ch === ' ') return ' ';
        const charDone = idx / Math.max(1, word.length) < easedType;
        return charDone ? ch : glyphs[Math.floor(t * 24 + idx * 7) % glyphs.length];
      });
      const decoded = arabic ? word : chars.join('');
      ctx.fillStyle = '#22C55E';
      ctx.fillText(decoded, w / 2, h / 2, w * 0.86);
      const cx = arabic ? rightEdge - fullW * easedType : leftEdge + fullW * easedType;
      drawCursorBar(ctx, cx, h / 2, fontSize, t, '#22C55E', true);
      ctx.restore();
      return;
    }

    // Highlight / Underline behind cursor typing
    if (id === 'cursor-highlight-type') {
      const hw = (fullW + fontSize * 0.4) * easedType;
      ctx.fillStyle = params.highlightColor;
      ctx.beginPath();
      ctx.roundRect(w / 2 - fullW / 2 - fontSize * 0.2, h / 2 - fontSize * 0.62, hw, fontSize * 1.24, 10);
      ctx.fill();
    } else if (id === 'cursor-underline-type') {
      ctx.strokeStyle = '#FF5500';
      ctx.lineWidth = Math.max(5, fontSize * 0.065);
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (arabic) {
        ctx.moveTo(rightEdge, h / 2 + fontSize * 0.62);
        ctx.lineTo(rightEdge - fullW * easedType, h / 2 + fontSize * 0.62);
      } else {
        ctx.moveTo(leftEdge, h / 2 + fontSize * 0.62);
        ctx.lineTo(leftEdge + fullW * easedType, h / 2 + fontSize * 0.62);
      }
      ctx.stroke();
    }

    // Clip revealed text cleanly (preserves 100% Arabic cursive ligatures!)
    let cursorX: number;
    ctx.save();
    ctx.beginPath();
    if (arabic) {
      cursorX = rightEdge - fullW * easedType;
      ctx.rect(cursorX, 0, w - cursorX, h);
    } else {
      cursorX = leftEdge + fullW * easedType;
      ctx.rect(0, 0, cursorX, h);
    }
    ctx.clip();
    ctx.fillStyle = fill;
    ctx.fillText(word, w / 2, h / 2, w * 0.86);
    ctx.restore();

    if (id === 'cursor-bar-wipe') {
      // Glowing vertical scanner bar
      ctx.save();
      ctx.fillStyle = '#FF5500';
      ctx.shadowColor = '#FF5500';
      ctx.shadowBlur = 22;
      ctx.fillRect(cursorX - 4, h / 2 - fontSize * 0.75, 8, fontSize * 1.5);
      ctx.restore();
    } else {
      drawCursorBar(ctx, cursorX, h / 2, fontSize, t, cursorColor, typeProg < 0.98);
    }

    ctx.restore();
    return;
  }

  // 3. MULTI-WORD STAGGERED ARABIC / ENGLISH EFFECTS
  const words = word.split(/\s+/).filter(Boolean);
  if (
    words.length > 1 &&
    (id === 'word-rise-rtl' || id === 'word-slide-rtl' || id === 'word-highlight-sweep' || id === 'subtitle-highlight')
  ) {
    ctx.save();
    ctx.font = fontStr;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = arabic ? 'rtl' : 'ltr';
    const lineH = fontSize * 1.35;
    const totalH = words.length * lineH;
    const startY = h / 2 - totalH / 2 + lineH / 2;
    const activeWordIdx = Math.floor((t * 1.8) % words.length);

    words.forEach((wItem, idx) => {
      const wDelay = idx * 0.14;
      const wProg = clamp((t - wDelay) / 0.45, 0, 1);
      const wEase = easeOutExpo(wProg);
      let wx = w / 2;
      let wy = startY + idx * lineH;
      let wScale = 1;

      if (id === 'word-rise-rtl') wy += (1 - wEase) * 45;
      else if (id === 'word-slide-rtl') wx += (1 - wEase) * (arabic ? 140 : -140);
      else if (idx === activeWordIdx) wScale = 1.09;

      ctx.save();
      ctx.globalAlpha = wEase;
      ctx.translate(wx, wy);
      ctx.scale(wScale, wScale);

      if ((id === 'word-highlight-sweep' || id === 'subtitle-highlight') && idx === activeWordIdx) {
        const mw = ctx.measureText(wItem).width + fontSize * 0.45;
        ctx.fillStyle = params.highlightColor;
        ctx.beginPath();
        ctx.roundRect(-mw / 2, -fontSize * 0.62, mw, fontSize * 1.24, 12);
        ctx.fill();
      }

      ctx.fillStyle =
        useDarkBg && params.colorMode === 'solid' && params.textColor === '#111827'
          ? '#FFFFFF'
          : createTextFill(ctx, w, h, t, params);
      ctx.fillText(wItem, 0, 0, w * 0.88);
      ctx.restore();
    });
    ctx.restore();
    return;
  }

  // 4. HIGH-IMPACT KINETIC / WRITING / 3D / FX ENGINE
  ctx.save();
  ctx.font = fontStr;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = arabic ? 'rtl' : 'ltr';

  const textWidth = Math.min(w * 0.86, ctx.measureText(word).width);
  const fill =
    useDarkBg && params.colorMode === 'solid' && params.textColor === '#111827'
      ? '#FFFFFF'
      : createTextFill(ctx, w, h, t, params);

  let tx = w / 2;
  let ty = h / 2;
  let sx = 1;
  let sy = 1;
  let rot = 0;
  let alpha = 1;
  let blurPx = 0;

  if (id === 'spring-pop' || id === 'social-story-pop' || id === 'reel-hook-slam' || id === 'sticker-peel-pop' || id === 'paper-crumple-pop') {
    sx = sy = id === 'reel-hook-slam' ? 1.65 - 0.65 * eSpring : eSpring;
    alpha = clamp(enter * 3.5, 0, 1);
  } else if (id === 'snap-zoom-in' || id === 'perspective-zoom' || id === 'kinetic-zoom-bounce') {
    sx = sy = id === 'kinetic-zoom-bounce' ? 0.2 + 0.8 * eElastic : 0.15 + 0.85 * eExpo;
    alpha = eCubic;
  } else if (id === 'snap-zoom-out' || id === 'poster-headline-drop' || id === 'stamp-bounce-3d') {
    sx = sy = 2.6 - 1.6 * eExpo;
    alpha = clamp(enter * 2.5, 0, 1);
  } else if (id === 'whip-pan-rtl' || id === 'word-slide-rtl' || id === 'news-breaking-bar') {
    tx = w / 2 + (1 - eExpo) * w * 0.9;
    blurPx = (1 - eExpo) * 14;
    alpha = clamp(enter * 3, 0, 1);
  } else if (id === 'whip-pan-ltr' || id === 'quote-card-slide') {
    tx = w / 2 - (1 - eExpo) * w * 0.9;
    blurPx = (1 - eExpo) * 12;
    alpha = clamp(enter * 3, 0, 1);
  } else if (id === 'elastic-bounce') {
    ty = h / 2 - (1 - eElastic) * h * 0.28;
  } else if (id === 'gravity-drop') {
    ty = h / 2 - (1 - eElastic) * h * 0.45;
  } else if (id === 'rise-and-settle' || id === 'word-rise-rtl' || id === 'masked-baseline-rise' || id === 'elevate-shadow-3d') {
    ty = h / 2 + (1 - eExpo) * h * 0.25;
    alpha = eCubic;
  } else if (id === 'squash-and-stretch' || id === 'rubber-snap-pulse') {
    const phase = id === 'rubber-snap-pulse' ? Math.sin(t * 5) * 0.18 : Math.sin(enter * Math.PI * 2) * (1 - enter) * 0.38;
    sx = 1 + phase;
    sy = 1 / sx;
  } else if (id === 'flip-3d-x' || id === 'flip-flap-clock') {
    sy = Math.cos((1 - eExpo) * Math.PI * 0.5);
    alpha = clamp(enter * 2.5, 0, 1);
  } else if (id === 'flip-3d-y' || id === 'dual-language-flip') {
    sx = Math.cos((1 - eExpo) * Math.PI * 0.5);
    alpha = clamp(enter * 2.5, 0, 1);
  } else if (id === 'swing-pendulum') {
    rot = Math.sin(t * 4.5) * Math.exp(-t * 0.85) * 0.38;
  } else if (id === 'diwani-flow' || id === 'liquid-wave') {
    ty = h / 2 + Math.sin(t * 3.8) * baseUnit * 0.036;
    rot = Math.sin(t * 2.6) * 0.045;
  } else if (id === 'heartbeat-pulse' || id === 'countdown-beat-pop') {
    const beat = Math.pow(Math.max(0, Math.sin(t * 6.28)), 6);
    sx = sy = 1 + beat * 0.18;
  } else if (id === 'impact-slam' || id === 'rgb-glitch-slam') {
    const shake = enter < 0.45 ? Math.sin(t * 65) * 16 * (1 - enter * 2.2) : 0;
    tx += shake;
    ty += shake * 0.6;
    sx = sy = 1.5 - 0.5 * eExpo;
  } else if (id === 'focus-pull' || id === 'glass-blur-reveal') {
    blurPx = (1 - eExpo) * 20;
    alpha = eCubic;
  } else if (id === 'kinetic-tilt' || id === 'isometric-extrude-pop' || id === 'card-deal' || id === 'tilt-stamp-arabic') {
    rot = (1 - eBack) * -0.28;
    sx = sy = 0.82 + 0.18 * eBack;
    alpha = eCubic;
  } else if (id === 'stamp-press') {
    sx = sy = enter < 0.25 ? 1.9 - enter * 3.6 : 1 + Math.sin(enter * 14) * 0.035 * (1 - enter);
  } else if (id === 'accordion-expand' || id === 'kufi-geometric-lock') {
    sx = 0.15 + 0.85 * eSpring;
  } else if (id === 'magnet-snap') {
    sx = sy = 0.55 + 0.45 * eSpring;
    tx = w / 2 + (1 - eSpring) * 90;
  } else if (id === 'spin-blur-lock') {
    rot = (1 - eExpo) * Math.PI * 2;
    sx = sy = 0.4 + 0.6 * eExpo;
    blurPx = (1 - eExpo) * 10;
  } else if (id === 'neon-sign-ignite' || id === 'hologram-flicker') {
    alpha = enter < 0.6 ? (seededRand(Math.floor(t * 28)) > 0.25 ? 1 : 0.25) : 1;
  } else if (id === 'strobe-flash-cut') {
    const inv = Math.floor(t * 10) % 2 === 1;
    if (inv) {
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Pulse rings background
  if (id === 'pulse-ring-arabic') {
    for (let r = 0; r < 3; r++) {
      const rp = (t * 0.9 + r * 0.33) % 1;
      ctx.save();
      ctx.strokeStyle = '#FF5500';
      ctx.lineWidth = 4 * (1 - rp);
      ctx.globalAlpha = (1 - rp) * 0.55;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, baseUnit * (0.15 + rp * 0.38), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else if (id === 'particle-burst-orange') {
    for (let p = 0; p < 18; p++) {
      const ang = (p / 18) * Math.PI * 2;
      const dist = eExpo * baseUnit * (0.2 + seededRand(p * 7) * 0.25);
      ctx.save();
      ctx.fillStyle = p % 2 === 0 ? '#FF5500' : '#FACC15';
      ctx.globalAlpha = clamp(1 - enter * 0.85, 0, 1);
      ctx.beginPath();
      ctx.arc(w / 2 + Math.cos(ang) * dist, h / 2 + Math.sin(ang) * dist, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.globalAlpha = clamp(alpha, 0, 1);
  if (blurPx > 0.5 && !params.disableBlur && 'filter' in ctx) {
    ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
  }

  // Masked Baseline Rise
  if (id === 'masked-baseline-rise') {
    ctx.beginPath();
    ctx.rect(0, h / 2 - fontSize * 0.72, w, fontSize * 1.44);
    ctx.clip();
  }

  // Writing / Wipe Masks
  const isWritingWipe =
    id === 'ink-pen-draw' ||
    id === 'brush-sweep' ||
    id === 'calligraphy-qalam' ||
    id === 'laser-etch' ||
    id === 'ribbon-unfold' ||
    id === 'split-curtain-mask' ||
    id === 'iris-camera-open' ||
    id === 'ink-drop-bloom' ||
    id === 'diagonal-blade-wipe' ||
    id === 'spotlight-word';

  let nibX: number | null = null;
  if (isWritingWipe) {
    ctx.beginPath();
    if (id === 'iris-camera-open' || id === 'ink-drop-bloom') {
      ctx.arc(w / 2, h / 2, Math.max(w, h) * 0.75 * eExpo, 0, Math.PI * 2);
    } else if (id === 'spotlight-word') {
      const sxPos = w / 2 + Math.sin(t * 2.5) * textWidth * 0.35;
      ctx.arc(sxPos, h / 2, baseUnit * 0.28, 0, Math.PI * 2);
    } else if (id === 'ribbon-unfold' || id === 'split-curtain-mask') {
      const cw = w * eExpo;
      ctx.rect((w - cw) / 2, 0, cw, h);
    } else {
      const prog = eCubic;
      const leftEdge = w / 2 - textWidth * 0.55;
      const rightEdge = w / 2 + textWidth * 0.55;
      if (arabic) {
        const curX = rightEdge - (rightEdge - leftEdge) * prog;
        ctx.rect(curX, 0, w - curX, h);
        if (prog < 0.98) nibX = curX;
      } else {
        const curX = leftEdge + (rightEdge - leftEdge) * prog;
        ctx.rect(0, 0, curX, h);
        if (prog < 0.98) nibX = curX;
      }
    }
    ctx.clip();
  }

  ctx.save();
  ctx.translate(tx, ty);
  ctx.rotate(rot);
  ctx.scale(sx, sy);

  // Cards / Pills / Markers behind text
  if (
    id === 'marker-highlight-swipe' ||
    id === 'word-highlight-sweep' ||
    id === 'callout-badge' ||
    id === 'subtitle-highlight' ||
    id === 'news-breaking-bar' ||
    id === 'glass-blur-reveal' ||
    id === 'quote-card-slide'
  ) {
    const padX = fontSize * 0.38;
    const hw = (textWidth + padX * 2) * (id === 'marker-highlight-swipe' ? eExpo : 1);
    if (id === 'glass-blur-reveal') {
      ctx.fillStyle = 'rgba(255, 85, 0, 0.12)';
      ctx.strokeStyle = 'rgba(255, 85, 0, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-textWidth / 2 - padX, -fontSize * 0.72, hw, fontSize * 1.44, 18);
      ctx.fill();
      ctx.stroke();
    } else if (id === 'quote-card-slide') {
      ctx.shadowColor = 'rgba(0,0,0,0.12)';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-textWidth / 2 - padX, -fontSize * 0.72, hw, fontSize * 1.44, 18);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = id === 'news-breaking-bar' ? '#FF5500' : params.highlightColor;
      ctx.beginPath();
      ctx.roundRect(-textWidth / 2 - padX, -fontSize * 0.65, hw, fontSize * 1.3, 14);
      ctx.fill();
    }
  } else if (id === 'highlight-marker-double') {
    const padX = fontSize * 0.32;
    ctx.fillStyle = '#FF5500';
    ctx.fillRect(-textWidth / 2 - padX, -fontSize * 0.6, (textWidth + padX * 2) * eExpo, fontSize * 0.6);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-textWidth / 2 - padX + (1 - eExpo) * textWidth, 0, (textWidth + padX * 2) * eExpo, fontSize * 0.6);
  }

  // Zoom Through Ghost giant outline
  if (id === 'zoom-through-ghost' && enter < 0.85) {
    ctx.save();
    ctx.globalAlpha = (1 - enter) * 0.5;
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = 4;
    const gs = 1 + enter * 3.5;
    ctx.scale(gs, gs);
    ctx.strokeText(word, 0, 0, w * 0.88);
    ctx.restore();
  }

  // Chromatic / Glitch / 3D / Echo layers
  if (id === 'chromatic-split' || id === 'rgb-glitch-slam') {
    const split = (1 - eExpo) * 28 + Math.sin(t * 11) * 4;
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = '#06B6D4';
    ctx.fillText(word, -split, 0, w * 0.88);
    ctx.fillStyle = '#FF5500';
    ctx.fillText(word, split, 0, w * 0.88);
    ctx.restore();
  } else if (id === 'extrude-3d-shadow' || id === 'isometric-extrude-pop' || id === 'stamp-bounce-3d') {
    ctx.save();
    for (let d = 12; d >= 1; d--) {
      ctx.fillStyle = d % 2 === 0 ? '#EA580C' : '#9A3412';
      ctx.fillText(word, d * 2, d * 2, w * 0.88);
    }
    ctx.restore();
  } else if (id === 'echo-trail' || id === 'echo-stack' || id === 'ghost-duplicate') {
    ctx.save();
    for (let i = 3; i >= 1; i--) {
      ctx.globalAlpha = 0.18 * (4 - i);
      const off = (1 - eExpo) * i * 38 + Math.sin(t * 4.5) * i * 5;
      ctx.fillStyle = params.highlightColor;
      ctx.fillText(word, id === 'ghost-duplicate' ? (i % 2 === 0 ? off : -off) : 0, off, w * 0.88);
    }
    ctx.restore();
  } else if (id === 'digital-glitch' || id === 'vhs-tracking') {
    if (seededRand(Math.floor(t * 22)) > 0.45) {
      const gx = (seededRand(Math.floor(t * 31)) - 0.5) * 32;
      ctx.save();
      ctx.fillStyle = '#FF5500';
      ctx.fillText(word, gx, -5, w * 0.88);
      ctx.restore();
    }
  }

  if (id === 'neon-sign-ignite' || id === 'hologram-flicker') {
    ctx.shadowColor = '#FF5500';
    ctx.shadowBlur = 28;
  }

  if (id === 'sticker-peel-pop') {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(8, fontSize * 0.12);
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 18;
    ctx.strokeText(word, 0, 0, w * 0.88);
    ctx.shadowBlur = 0;
  }

  // Main Text
  if (id === 'gold-foil-shine') {
    const shinePos = ((t * 0.9) % 1.6) - 0.8;
    const g = ctx.createLinearGradient(-textWidth / 2, -fontSize / 2, textWidth / 2, fontSize / 2);
    g.addColorStop(0, '#B45309');
    g.addColorStop(clamp(0.45 + shinePos, 0.05, 0.9), '#FEF08A');
    g.addColorStop(1, '#D97706');
    ctx.fillStyle = g;
  } else if (id === 'strobe-flash-cut' && Math.floor(t * 10) % 2 === 1) {
    ctx.fillStyle = '#FFFFFF';
  } else if (id === 'news-breaking-bar') {
    ctx.fillStyle = '#FFFFFF';
  } else {
    ctx.fillStyle = fill;
  }
  ctx.fillText(word, 0, 0, w * 0.88);

  // Overlays
  if (id === 'double-underline-draw' || id === 'majlis-editorial' || id === 'crown-title') {
    const lineW = textWidth * eExpo;
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = Math.max(4, fontSize * 0.06);
    ctx.lineCap = 'round';
    const yOff = id === 'crown-title' ? -fontSize * 0.72 : fontSize * 0.62;
    ctx.beginPath();
    ctx.moveTo(-lineW / 2, yOff);
    ctx.lineTo(lineW / 2, yOff);
    ctx.stroke();
    if (id === 'double-underline-draw') {
      ctx.beginPath();
      ctx.moveTo(-lineW * 0.42, yOff + fontSize * 0.13);
      ctx.lineTo(lineW * 0.42, yOff + fontSize * 0.13);
      ctx.stroke();
    }
  } else if (id === 'circle-sketch-loop') {
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = Math.max(4, fontSize * 0.055);
    ctx.beginPath();
    ctx.ellipse(0, 0, textWidth * 0.65, fontSize * 0.84, -0.05, 0, Math.PI * 2 * eExpo);
    ctx.stroke();
  } else if (id === 'box-frame-draw' || id === 'bracket-reveal' || id === 'hud-target-lock') {
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = Math.max(4, fontSize * 0.05);
    const bw = textWidth * 0.64 * (id === 'hud-target-lock' ? 1.15 - 0.15 * eExpo : eExpo);
    const bh = fontSize * 0.8;
    if (id === 'box-frame-draw') {
      ctx.strokeRect(-bw, -bh, bw * 2, bh * 2);
    } else {
      ctx.beginPath();
      ctx.moveTo(-bw + 18, -bh);
      ctx.lineTo(-bw, -bh);
      ctx.lineTo(-bw, bh);
      ctx.lineTo(-bw + 18, bh);
      ctx.moveTo(bw - 18, -bh);
      ctx.lineTo(bw, -bh);
      ctx.lineTo(bw, bh);
      ctx.lineTo(bw - 18, bh);
      ctx.stroke();
    }
  } else if (id === 'shockwave-ring') {
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = 5 * (1 - enter);
    ctx.globalAlpha = 1 - enter;
    ctx.beginPath();
    ctx.arc(0, 0, baseUnit * 0.44 * eExpo, 0, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'strike-and-replace') {
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = Math.max(5, fontSize * 0.07);
    const sw = textWidth * clamp(enter * 1.4, 0, 1);
    ctx.beginPath();
    ctx.moveTo(-sw / 2, 0);
    ctx.lineTo(sw / 2, 0);
    ctx.stroke();
  } else if (id === 'sketch-arrow-callout') {
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const ax = -textWidth * 0.65;
    const ay = -fontSize * 0.75;
    ctx.beginPath();
    ctx.moveTo(ax - 55, ay - 35);
    ctx.quadraticCurveTo(ax - 15, ay - 30, ax, ay);
    ctx.lineTo(ax - 14, ay - 4);
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - 2, ay - 16);
    ctx.stroke();
  }

  ctx.restore();

  // Cinema Letterbox Bars
  if (id === 'cinema-letterbox-open') {
    const barH = h * 0.16 * (1 - eExpo * 0.55);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);
  }

  // Glowing Pen / Laser Nib
  if (nibX !== null && (id === 'laser-etch' || id === 'ink-pen-draw' || id === 'calligraphy-qalam')) {
    ctx.save();
    ctx.fillStyle = '#FF5500';
    ctx.shadowColor = '#FF5500';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(nibX, h / 2 + Math.sin(t * 25) * 12, baseUnit * 0.016, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  // 5. LETTER-LEVEL EMOJI ANIMATION (54+ styles!)
  if (params.emojiAttachment && params.emojiAttachment.emoji && word.length > 0) {
    drawEmojiOnLetter(ctx, w, h, t, enter, fontStr, fontSize, word, arabic, params.emojiAttachment);
  }
}

function drawEmojiOnLetter(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  enter: number,
  fontStr: string,
  fontSize: number,
  word: string,
  arabic: boolean,
  att: EmojiAttachment
) {
  const chars = Array.from(word);
  const idx = clamp(att.charIndex, 0, Math.max(0, chars.length - 1));
  const mId = att.motionId;

  ctx.save();
  ctx.font = fontStr;
  const totalW = Math.min(w * 0.86, ctx.measureText(word).width);
  const beforeStr = chars.slice(0, idx).join('');
  const charStr = chars[idx] || '';
  const beforeW = ctx.measureText(beforeStr).width;
  const charW = ctx.measureText(charStr).width || fontSize * 0.5;

  // Exact X of the selected letter relative to canvas center
  const charX = arabic
    ? w / 2 + totalW / 2 - beforeW - charW / 2
    : w / 2 - totalW / 2 + beforeW + charW / 2;
  const baseY = h / 2;

  const eSpring = springOut(enter);
  const eElastic = elasticOut(enter);
  const eExpo = easeOutExpo(enter);
  const isAbove = mId.startsWith('above-');
  const isAround = !isAbove && !mId.startsWith('replace-');

  let ex = charX;
  let ey = isAbove ? baseY - fontSize * 0.72 : baseY;
  let esx = 1;
  let esy = 1;
  let erot = 0;
  let eAlpha = 1;
  const emojiSize = Math.round(fontSize * (isAbove ? 0.68 : isAround ? 0.58 : 0.92));

  // Compute animation math across all 54 styles
  if (mId.includes('pop') || mId.includes('sparkle')) {
    esx = esy = eSpring;
    eAlpha = clamp(enter * 3, 0, 1);
  } else if (mId.includes('bounce') || mId.includes('hop')) {
    ey -= Math.abs(Math.sin(t * 5.5)) * fontSize * 0.35;
  } else if (mId.includes('spin') || mId.includes('halo')) {
    erot = t * 4.5;
    esx = esy = eSpring;
  } else if (mId.includes('rocket') || mId.includes('launch')) {
    ey -= (1 - eExpo) * -fontSize * 1.4 + Math.sin(t * 6) * 6;
    esx = esy = eSpring;
  } else if (mId.includes('drop') || mId.includes('crown') || mId.includes('rain') || mId.includes('slide-down')) {
    ey -= (1 - eElastic) * fontSize * 1.3;
  } else if (mId.includes('heartbeat')) {
    const b = Math.pow(Math.max(0, Math.sin(t * 6)), 6);
    esx = esy = 1 + b * 0.32;
  } else if (mId.includes('swing') || mId.includes('pendulum') || mId.includes('tilt')) {
    erot = Math.sin(t * 4.5) * 0.35;
  } else if (mId.includes('rubber') || mId.includes('stretch')) {
    esx = 1 + Math.sin(t * 6) * 0.22;
    esy = 1 / esx;
  } else if (mId.includes('flip-x')) {
    esy = Math.cos(t * 4);
  } else if (mId.includes('flip-y') || mId.includes('flip-3d')) {
    esx = Math.cos(t * 4);
  } else if (mId.includes('shake') || mId.includes('vibrate') || mId.includes('fire')) {
    ex += Math.sin(t * 42) * 5;
    ey += Math.cos(t * 36) * 4;
  } else if (mId.includes('zoom')) {
    esx = esy = 0.3 + 0.7 * eElastic;
  } else if (mId.includes('slide-rtl')) {
    ex += (1 - eExpo) * 160;
  } else if (mId.includes('slide-ltr')) {
    ex -= (1 - eExpo) * 160;
  } else if (mId.includes('spiral') || mId.includes('orbit') || mId.includes('galaxy') || mId.includes('comet')) {
    const r = fontSize * 0.75 * (mId.includes('spiral') ? 1 - eExpo * 0.4 : 1);
    ex = charX + Math.cos(t * 4.2) * r;
    ey = baseY + Math.sin(t * 4.2) * r;
  } else if (mId.includes('float') || mId.includes('bob')) {
    ey += Math.sin(t * 3.8) * fontSize * 0.16;
  } else if (mId.includes('glitch')) {
    if (seededRand(Math.floor(t * 20)) > 0.6) ex += (seededRand(Math.floor(t * 31)) - 0.5) * 20;
  } else if (mId.includes('underline-ride')) {
    ex = charX + Math.sin(t * 4) * fontSize * 0.55;
    ey = baseY + fontSize * 0.65;
  } else if (mId.includes('sticker-badge')) {
    ex = charX + charW * 0.45;
    ey = baseY - fontSize * 0.45;
    esx = esy = eSpring;
  } else if (mId.includes('diagonal')) {
    const d = ((t * 0.9) % 1.4) - 0.7;
    ex = charX + d * fontSize * 1.4;
    ey = baseY - d * fontSize * 1.1;
  } else if (mId.includes('zigzag')) {
    ex = charX + Math.sin(t * 5) * fontSize * 0.55;
    ey = baseY + Math.cos(t * 10) * fontSize * 0.35;
  }

  // If replacing letter, mask out the underlying letter cleanly
  if (mId.startsWith('replace-')) {
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    ctx.arc(charX, baseY, fontSize * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const drawSingleEmoji = (dx: number, dy: number, s = 1, a = 1) => {
    ctx.save();
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.translate(dx, dy);
    ctx.rotate(erot);
    ctx.scale(esx * s, esy * s);
    ctx.font = `${emojiSize}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (mId.includes('glow') || mId.includes('halo')) {
      ctx.shadowColor = '#FF5500';
      ctx.shadowBlur = 20;
    }
    ctx.fillText(att.emoji, 0, 0);
    ctx.restore();
  };

  if (mId === 'burst-3-copies' || mId === 'fountain-spray' || mId === 'confetti-mini-pop') {
    for (let k = 0; k < 3; k++) {
      const ang = -Math.PI / 2 + (k - 1) * 0.65;
      const dist = ((t * 1.1 + k * 0.2) % 1) * fontSize * 1.15;
      drawSingleEmoji(charX + Math.cos(ang) * dist, baseY + Math.sin(ang) * dist, 0.75, 1 - dist / (fontSize * 1.2));
    }
  } else if (mId === 'double-flank' || mId === 'mirror-twin') {
    const off = fontSize * 0.65;
    if (mId === 'mirror-twin') {
      drawSingleEmoji(charX, baseY - off, 0.85, eAlpha);
      drawSingleEmoji(charX, baseY + off, 0.85, eAlpha);
    } else {
      drawSingleEmoji(charX - off, baseY, 0.85, eAlpha);
      drawSingleEmoji(charX + off, baseY, 0.85, eAlpha);
    }
  } else if (mId === 'trail-comet' || mId === 'above-trail-echo' || mId === 'prism-shadow') {
    for (let k = 2; k >= 1; k--) {
      drawSingleEmoji(ex - k * 14, ey + k * 8, 1 - k * 0.15, 0.3 / k);
    }
    drawSingleEmoji(ex, ey, 1, eAlpha);
  } else {
    drawSingleEmoji(ex, ey, 1, eAlpha);
  }

  ctx.restore();
}
