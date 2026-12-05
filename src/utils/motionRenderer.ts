import { MOTION_EFFECTS, MotionRecipe } from '../../data/motionEffects';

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
  transparentBg?: boolean;
}

const EFFECTS_MAP = new Map(MOTION_EFFECTS.map((e) => [e.id, e]));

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

function bounceOut(x: number): number {
  const t = clamp(x, 0, 1);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) {
    const p = t - 1.5 / d1;
    return n1 * p * p + 0.75;
  }
  if (t < 2.5 / d1) {
    const p = t - 2.25 / d1;
    return n1 * p * p + 0.9375;
  }
  const p = t - 2.625 / d1;
  return n1 * p * p + 0.984375;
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

// Inline sentence templates for Match Cut
const EN_INLINE_ARTICLES = [
  {
    crumb: 'Archive / Visual Media / Vol. 14',
    title: 'The Architecture of {W}',
    before: ['Recent studies in visual cognition', 'demonstrate how'],
    centerPrefix: 'the core ',
    centerSuffix: ' principle commands',
    after: ['immediate retention across fast', 'editorial cuts. When surrounding', 'context shifts rapidly, the eye', 'locks onto high-contrast focus.'],
  },
  {
    crumb: 'Research / Typography / 2026',
    title: 'Understanding {W} Motion',
    before: ['By anchoring a single keyword', 'inside shifting layouts,'],
    centerPrefix: 'a true ',
    centerSuffix: ' transition bridges',
    after: ['disparate frames seamlessly without', 'losing typographic continuity or', 'forcing the viewer to re-orient'],
  },
  {
    crumb: 'Journal / Design / Issue 08',
    title: 'The Impact of {W}',
    before: ['Designers and motion directors', 'rely on'],
    centerPrefix: 'focused ',
    centerSuffix: ' framing to hold',
    after: ['attention past the first three', 'seconds. Notice how peripheral', 'blur isolates the highlighted word.'],
  },
];

const AR_INLINE_ARTICLES = [
  {
    crumb: 'الأرشيف / الإخراج البصري / العدد ١٤',
    title: 'قوة مفهوم {W} في التصميم',
    before: ['تشير أحدث دراسات الإدراك البصري', 'إلى أن توظيف'],
    centerPrefix: 'تقنية ',
    centerSuffix: ' داخل الجملة يرفع',
    after: ['نسبة التركيز والاحتفاظ بالمشاهد', 'إلى أقصى درجة ممكنة، حيث تلتقط', 'العين الكلمة المظللة فوراً.'],
  },
  {
    crumb: 'أبحاث / الخط العربي / ٢٠٢٦',
    title: 'مستقبل {W} والمحتوى المرئي',
    before: ['يربط هذا الأسلوب بين عشرات', 'المقالات المختلفة عبر'],
    centerPrefix: 'إبراز ',
    centerSuffix: ' في قلب السطر',
    after: ['مع اختلاف الخطوط وملمس الورق', 'بين النسخ والكوفي والحديث، مما', 'يمنح الفيديو إيقاعاً سينمائياً.'],
  },
  {
    crumb: 'مجلة التصميم / الموشن / الإصدار ٠٨',
    title: 'أسرار {W} في الريلز',
    before: ['تعتمد المنصات الحديثة على', 'تقديم'],
    centerPrefix: 'فكرة ',
    centerSuffix: ' بوضوح حاد وسط',
    after: ['سياق تحريري متغير بسرعة فائقة،', 'لتبقى الكلمة المحورية ثابتة في', 'بؤرة العين من اللحظة الأولى.'],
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
  arabic: boolean,
  variant: NonNullable<MotionRecipe['matchCutVariant']>
) {
  const safeT = Math.max(0, t);
  const cutInterval = 0.11;
  const frameIdx = Math.floor(safeT / cutInterval);
  const subT = (safeT % cutInterval) / cutInterval;
  const isDarkGrid = variant === 'dark-grid';
  const isOrangePulse = variant === 'orange-pulse';
  const isRadialBlur = variant === 'radial-blur' || variant === 'classic';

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
    const paperPalette = isOrangePulse
      ? ['#FFFFFF', '#FFF4ED', '#FFEDD5']
      : ['#ECE8DF', '#E5E0D5', '#EFECE6', '#E8E3D9'];
    ctx.fillStyle = paperPalette[frameIdx % paperPalette.length];
    ctx.fillRect(0, 0, w, h);
  }

  const useArabicArticles = variant === 'arabic-press' ? true : arabic;
  const articles = useArabicArticles ? AR_INLINE_ARTICLES : EN_INLINE_ARTICLES;
  const art = articles[frameIdx % articles.length];
  const cutFont = useArabicArticles
    ? AR_CUT_FONTS[frameIdx % AR_CUT_FONTS.length]
    : EN_CUT_FONTS[frameIdx % EN_CUT_FONTS.length];

  const camZoom = 1 + (1 - easeOutExpo(subT)) * 0.02;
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
      ctx.filter = `blur(${variant === 'radial-blur' ? 1.8 : 1.0}px)`;
    }

    ctx.strokeStyle = 'rgba(110, 98, 82, 0.16)';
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

    ctx.textAlign = useArabicArticles ? 'right' : 'left';
    const maxLineW = w * 0.82;

    art.before.forEach((line, i) => {
      const idxFromCenter = art.before.length - i;
      ctx.fillStyle = 'rgba(20, 28, 45, 0.72)';
      ctx.fillText(line, anchorX, -idxFromCenter * lineGap, maxLineW);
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
      ctx.fillStyle = i < 2 ? 'rgba(20, 28, 45, 0.75)' : 'rgba(20, 28, 45, 0.55)';
      ctx.fillText(line, anchorX, (i + 1) * lineGap, maxLineW);
    });

    ctx.restore();
  }

  ctx.font = wordFont;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = arabic ? 'rtl' : 'ltr';

  if (!isDarkGrid) {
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

  if (variant === 'news-ticker' && !isDarkGrid) {
    ctx.fillStyle = params.highlightColor;
    ctx.fillRect(-w / 2, h * 0.34, w, baseUnit * 0.06);
    ctx.fillStyle = '#111827';
    ctx.font = `800 ${Math.round(bodySize * 0.78)}px "${params.fontFamily}", sans-serif`;
    ctx.fillText(`${word}  •  DESIGNITION AI  •  ${word}`, 0, h * 0.37);
  }

  ctx.restore();
}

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
  const word = params.text.trim() || 'ديزاينيشن';
  const arabic = isArabicText(word);
  const dur = Math.max(1, params.duration);
  const enter = clamp(t / Math.min(0.9, dur * 0.42), 0, 1);
  const baseUnit = Math.min(w, h);
  const fontSize = Math.round(baseUnit * 0.145 * params.fontSizeScale);
  const fontStr = `${params.fontWeight} ${fontSize}px "${params.fontFamily}", "IBM Plex Sans Arabic", "Inter", sans-serif`;

  const recipe: MotionRecipe = EFFECTS_MAP.get(params.effectId)?.recipe || {
    kind: 'kinetic',
    enter: 'bounceIn',
    loop: 'none',
    bg: 'white',
  };

  ctx.clearRect(0, 0, w, h);

  // 1. MATCH CUT
  if (recipe.kind === 'match-cut') {
    drawMatchCutFrame(ctx, w, h, t, params, word, arabic, recipe.matchCutVariant || 'classic');
    if (params.emojiAttachment && params.emojiAttachment.emoji && word.length > 0) {
      const mcSize = Math.round(baseUnit * 0.058 * Math.min(1.15, Math.max(0.75, params.fontSizeScale)));
      const mcFont = `${params.fontWeight} ${mcSize}px "${params.fontFamily}", "IBM Plex Sans Arabic", sans-serif`;
      drawEmojiOnLetter(ctx, w, h, t, enter, mcFont, mcSize, word, arabic, params.emojiAttachment);
    }
    return;
  }

  // 2. BACKGROUND RESOLUTION
  const useDarkBg =
    params.bgMode === 'dark-grid' ||
    (params.bgMode === 'auto' && recipe.bg === 'dark');

  if (!params.transparentBg) {
    let bgFill: string | CanvasGradient = '#FFFFFF';
    if (params.bgMode === 'custom') bgFill = params.customBgColor;
    else if (params.bgMode === 'orange-studio' || (params.bgMode === 'auto' && recipe.bg === 'orange')) {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#FFF7ED');
      g.addColorStop(1, '#FFEDD5');
      bgFill = g;
    } else if (params.bgMode === 'paper') bgFill = '#EFECE6';
    else if (useDarkBg) bgFill = '#0B0D14';

    ctx.fillStyle = bgFill;
    ctx.fillRect(0, 0, w, h);
  }

  const fill =
    useDarkBg && params.colorMode === 'solid' && params.textColor === '#111827'
      ? '#FFFFFF'
      : createTextFill(ctx, w, h, t, params);

  // Compute Loop Transform (runs after/during entrance so every card is alive!)
  let lsx = 1;
  let lsy = 1;
  let ltx = 0;
  let lty = 0;
  let lrot = 0;
  let lskewX = 0;
  const lp = recipe.loop;
  if (lp === 'pulse') {
    const s = 1 + Math.sin(t * 4.5) * 0.08;
    lsx = lsy = s;
  } else if (lp === 'breathe') {
    const s = 1 + Math.sin(t * 2.8) * 0.05;
    lsx = lsy = s;
  } else if (lp === 'rubberBand') {
    const k = Math.sin(t * 5.2) * Math.exp(-((t % 1.4) * 1.4)) * 0.25;
    lsx = 1 + k;
    lsy = 1 - k * 0.7;
  } else if (lp === 'tada') {
    const p = (t % 1.5) / 1.5;
    if (p < 0.5) {
      lsx = lsy = 1 + Math.sin(p * Math.PI * 2) * 0.14;
      lrot = Math.sin(p * Math.PI * 8) * 0.08;
    }
  } else if (lp === 'wobble') {
    lrot = Math.sin(t * 5) * 0.07;
    ltx = Math.sin(t * 5) * baseUnit * 0.03;
  } else if (lp === 'jello') {
    lskewX = Math.sin(t * 6.5) * 0.16 * Math.exp(-((t % 1.3) * 1.5));
  } else if (lp === 'swing') {
    lrot = Math.sin(t * 3.8) * 0.12;
  } else if (lp === 'heartBeat') {
    const b = Math.pow(Math.max(0, Math.sin(t * 5.8)), 6);
    lsx = lsy = 1 + b * 0.2;
  } else if (lp === 'float') {
    lty = Math.sin(t * 3.2) * baseUnit * 0.035;
  } else if (lp === 'shakeX') {
    ltx = Math.sin(t * 28) * 6;
  } else if (lp === 'shakeY') {
    lty = Math.sin(t * 28) * 6;
  } else if (lp === 'skewPulse') {
    lskewX = Math.sin(t * 4.5) * 0.14;
    lsx = lsy = 1 + Math.sin(t * 4.5) * 0.06;
  }

  // 3. TYPEWRITER CURSOR | ENGINE
  if (recipe.kind === 'cursor') {
    ctx.save();
    ctx.font = fontStr;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = arabic ? 'rtl' : 'ltr';

    const fullW = Math.min(w * 0.86, ctx.measureText(word).width);
    const typeProg = clamp(t / Math.min(1.15, dur * 0.48), 0, 1);
    const easedType = easeOutCubic(typeProg);
    const leftEdge = w / 2 - fullW / 2;
    const rightEdge = w / 2 + fullW / 2;
    const cursorColor = useDarkBg ? '#FFFFFF' : '#FF5500';

    ctx.translate(w / 2 + ltx, h / 2 + lty);
    ctx.rotate(lrot);
    ctx.scale(lsx, lsy);
    ctx.translate(-w / 2, -h / 2);

    if (recipe.cursorStyle === 'terminal' && typeProg < 0.92 && !arabic) {
      const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#%';
      const decoded = word
        .split('')
        .map((ch, idx) => (ch === ' ' ? ' ' : idx / Math.max(1, word.length) < easedType ? ch : glyphs[Math.floor(t * 24 + idx * 7) % glyphs.length]))
        .join('');
      ctx.fillStyle = '#22C55E';
      ctx.fillText(decoded, w / 2, h / 2, w * 0.86);
      drawCursorBar(ctx, leftEdge + fullW * easedType, h / 2, fontSize, t, '#22C55E', true);
      ctx.restore();
      return;
    }

    if (recipe.cursorStyle === 'highlight') {
      const hw = (fullW + fontSize * 0.4) * easedType;
      ctx.fillStyle = params.highlightColor;
      ctx.beginPath();
      ctx.roundRect(w / 2 - fullW / 2 - fontSize * 0.2, h / 2 - fontSize * 0.62, hw, fontSize * 1.24, 10);
      ctx.fill();
    } else if (recipe.cursorStyle === 'underline') {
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

    if (recipe.cursorStyle === 'thick') {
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
    if (params.emojiAttachment && params.emojiAttachment.emoji && word.length > 0) {
      drawEmojiOnLetter(ctx, w, h, t, enter, fontStr, fontSize, word, arabic, params.emojiAttachment);
    }
    return;
  }

  // 4. ANIMATE.CSS + GSAP + ROUGH NOTATION + VIRAL 3D ENGINE
  ctx.save();
  ctx.font = fontStr;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = arabic ? 'rtl' : 'ltr';
  const textWidth = Math.min(w * 0.86, ctx.measureText(word).width);

  const eCubic = easeOutCubic(enter);
  const eExpo = easeOutExpo(enter);
  const eBack = easeOutBack(enter);
  const eBounce = bounceOut(enter);

  let tx = w / 2 + ltx;
  let ty = h / 2 + lty;
  let sx = lsx;
  let sy = lsy;
  let rot = lrot;
  let skewX = lskewX;
  let alpha = 1;
  let blurPx = 0;

  const ent = recipe.enter;
  if (ent === 'bounceIn') {
    sx *= 0.25 + 0.75 * eBounce;
    sy *= 0.25 + 0.75 * eBounce;
    alpha = clamp(enter * 3, 0, 1);
  } else if (ent === 'bounceInDown') {
    ty -= (1 - eBounce) * h * 0.45;
    alpha = clamp(enter * 3, 0, 1);
  } else if (ent === 'bounceInUp') {
    ty += (1 - eBounce) * h * 0.45;
    alpha = clamp(enter * 3, 0, 1);
  } else if (ent === 'bounceInLeft') {
    tx -= (1 - eBounce) * w * 0.65;
    alpha = clamp(enter * 3, 0, 1);
  } else if (ent === 'bounceInRight') {
    tx += (1 - eBounce) * w * 0.65;
    alpha = clamp(enter * 3, 0, 1);
  } else if (ent === 'backInDown') {
    ty -= (1 - eBack) * h * 0.42;
    sx *= 0.7 + 0.3 * eExpo;
    sy *= 0.7 + 0.3 * eExpo;
    alpha = eCubic;
  } else if (ent === 'backInUp') {
    ty += (1 - eBack) * h * 0.42;
    sx *= 0.7 + 0.3 * eExpo;
    sy *= 0.7 + 0.3 * eExpo;
    alpha = eCubic;
  } else if (ent === 'backInLeft') {
    tx -= (1 - eBack) * w * 0.55;
    alpha = eCubic;
  } else if (ent === 'backInRight') {
    tx += (1 - eBack) * w * 0.55;
    alpha = eCubic;
  } else if (ent === 'zoomIn') {
    sx *= 0.15 + 0.85 * eExpo;
    sy *= 0.15 + 0.85 * eExpo;
    alpha = eCubic;
  } else if (ent === 'zoomInDown') {
    ty -= (1 - eExpo) * h * 0.35;
    sx *= 0.3 + 0.7 * eExpo;
    sy *= 0.3 + 0.7 * eExpo;
    alpha = eCubic;
  } else if (ent === 'zoomInUp') {
    ty += (1 - eExpo) * h * 0.35;
    sx *= 0.3 + 0.7 * eExpo;
    sy *= 0.3 + 0.7 * eExpo;
    alpha = eCubic;
  } else if (ent === 'zoomOutIn') {
    const s = 2.4 - 1.4 * eExpo;
    sx *= s;
    sy *= s;
    alpha = clamp(enter * 2.5, 0, 1);
  } else if (ent === 'flipInX') {
    sy *= Math.cos((1 - eExpo) * Math.PI * 0.5);
    alpha = clamp(enter * 2.5, 0, 1);
  } else if (ent === 'flipInY') {
    sx *= Math.cos((1 - eExpo) * Math.PI * 0.5);
    alpha = clamp(enter * 2.5, 0, 1);
  } else if (ent === 'rotateIn') {
    rot += (1 - eExpo) * -Math.PI * 0.65;
    sx *= 0.3 + 0.7 * eExpo;
    sy *= 0.3 + 0.7 * eExpo;
    alpha = eCubic;
  } else if (ent === 'rotateInDownLeft') {
    rot += (1 - eExpo) * -0.45;
    ty -= (1 - eExpo) * h * 0.25;
    alpha = eCubic;
  } else if (ent === 'rotateInDownRight') {
    rot += (1 - eExpo) * 0.45;
    ty -= (1 - eExpo) * h * 0.25;
    alpha = eCubic;
  } else if (ent === 'lightSpeedInRight') {
    tx += (1 - eExpo) * w * 0.75;
    skewX += (1 - eExpo) * -0.45;
    blurPx = (1 - eExpo) * 10;
    alpha = clamp(enter * 3, 0, 1);
  } else if (ent === 'lightSpeedInLeft') {
    tx -= (1 - eExpo) * w * 0.75;
    skewX += (1 - eExpo) * 0.45;
    blurPx = (1 - eExpo) * 10;
    alpha = clamp(enter * 3, 0, 1);
  } else if (ent === 'jackInTheBox') {
    const s = springOut(enter);
    sx *= s;
    sy *= s;
    rot += (1 - eExpo) * 0.35;
    alpha = clamp(enter * 3, 0, 1);
  } else if (ent === 'rollIn') {
    tx -= (1 - eExpo) * w * 0.65;
    rot += (1 - eExpo) * -Math.PI;
    alpha = eCubic;
  } else if (ent === 'blurFocusIn') {
    blurPx = (1 - eExpo) * 18;
    sx *= 1.15 - 0.15 * eExpo;
    sy *= 1.15 - 0.15 * eExpo;
    alpha = eCubic;
  } else if (ent === 'maskedRise') {
    ctx.beginPath();
    ctx.rect(0, h / 2 - fontSize * 0.72, w, fontSize * 1.44);
    ctx.clip();
    ty += (1 - eExpo) * fontSize * 1.1;
  } else if (ent === 'wipeRTL') {
    ctx.beginPath();
    ctx.rect(w * (1 - eExpo), 0, w * eExpo, h);
    ctx.clip();
  } else if (ent === 'wipeLTR') {
    ctx.beginPath();
    ctx.rect(0, 0, w * eExpo, h);
    ctx.clip();
  } else if (ent === 'wipeCenter') {
    const cw = w * eExpo;
    ctx.beginPath();
    ctx.rect((w - cw) / 2, 0, cw, h);
    ctx.clip();
  } else if (ent === 'irisOpen') {
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.max(w, h) * 0.75 * eExpo, 0, Math.PI * 2);
    ctx.clip();
  }

  ctx.globalAlpha = clamp(alpha, 0, 1);
  if (blurPx > 0.5 && !params.disableBlur && 'filter' in ctx) {
    ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
  }

  ctx.save();
  ctx.translate(tx, ty);
  ctx.rotate(rot);
  ctx.transform(1, 0, Math.tan(skewX), 1, 0, 0);
  ctx.scale(sx, sy);

  const dec = recipe.decorator || 'none';
  if (dec === 'highlight' || dec === 'pill') {
    const padX = fontSize * 0.36;
    const hw = (textWidth + padX * 2) * (dec === 'highlight' ? eExpo : 1);
    ctx.fillStyle = params.highlightColor;
    ctx.beginPath();
    ctx.roundRect(-textWidth / 2 - padX, -fontSize * 0.65, hw, fontSize * 1.3, dec === 'pill' ? 999 : 12);
    ctx.fill();
  }

  if (dec === 'rgbSplit') {
    const split = (1 - eExpo) * 24 + Math.sin(t * 10) * 4;
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = '#06B6D4';
    ctx.fillText(word, -split, 0, w * 0.88);
    ctx.fillStyle = '#FF5500';
    ctx.fillText(word, split, 0, w * 0.88);
    ctx.restore();
  } else if (dec === 'extrude3d') {
    ctx.save();
    for (let d = 10; d >= 1; d--) {
      ctx.fillStyle = d % 2 === 0 ? '#EA580C' : '#9A3412';
      ctx.fillText(word, d * 2, d * 2, w * 0.88);
    }
    ctx.restore();
  }

  if (dec === 'sticker') {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(8, fontSize * 0.12);
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 16;
    ctx.strokeText(word, 0, 0, w * 0.88);
    ctx.shadowBlur = 0;
  }

  if (dec === 'goldShine') {
    const shinePos = ((t * 0.9) % 1.6) - 0.8;
    const g = ctx.createLinearGradient(-textWidth / 2, -fontSize / 2, textWidth / 2, fontSize / 2);
    g.addColorStop(0, '#B45309');
    g.addColorStop(clamp(0.45 + shinePos, 0.05, 0.9), '#FEF08A');
    g.addColorStop(1, '#D97706');
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = fill;
  }

  ctx.fillText(word, 0, 0, w * 0.88);

  // Rough Notation Drawn Annotations
  if (dec === 'underline' || dec === 'doubleUnderline') {
    const lw = textWidth * eExpo;
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = Math.max(4, fontSize * 0.06);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-lw / 2, fontSize * 0.62);
    ctx.lineTo(lw / 2, fontSize * 0.62);
    ctx.stroke();
    if (dec === 'doubleUnderline') {
      ctx.beginPath();
      ctx.moveTo(-lw * 0.42, fontSize * 0.76);
      ctx.lineTo(lw * 0.42, fontSize * 0.76);
      ctx.stroke();
    }
  } else if (dec === 'circle') {
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = Math.max(4, fontSize * 0.055);
    ctx.beginPath();
    ctx.ellipse(0, 0, textWidth * 0.65, fontSize * 0.84, -0.05, 0, Math.PI * 2 * eExpo);
    ctx.stroke();
  } else if (dec === 'box' || dec === 'bracket') {
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = Math.max(4, fontSize * 0.05);
    const bw = textWidth * 0.64 * eExpo;
    const bh = fontSize * 0.8;
    if (dec === 'box') {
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
  } else if (dec === 'strike' || dec === 'cross') {
    ctx.strokeStyle = '#FF5500';
    ctx.lineWidth = Math.max(5, fontSize * 0.07);
    const sw = textWidth * eExpo;
    ctx.beginPath();
    if (dec === 'strike') {
      ctx.moveTo(-sw / 2, 0);
      ctx.lineTo(sw / 2, 0);
    } else {
      ctx.moveTo(-sw / 2, -fontSize * 0.5);
      ctx.lineTo(sw / 2, fontSize * 0.5);
      ctx.moveTo(sw / 2, -fontSize * 0.5);
      ctx.lineTo(-sw / 2, fontSize * 0.5);
    }
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();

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
