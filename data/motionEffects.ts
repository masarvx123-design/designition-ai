export type MotionCategory =
  | 'match-cut'
  | 'writing-stroke'
  | 'animate-gsap'
  | 'rough-notation'
  | 'viral-captions';

export type EnterAnim =
  | 'bounceIn'
  | 'bounceInDown'
  | 'bounceInUp'
  | 'bounceInLeft'
  | 'bounceInRight'
  | 'backInDown'
  | 'backInUp'
  | 'backInLeft'
  | 'backInRight'
  | 'zoomIn'
  | 'zoomInDown'
  | 'zoomInUp'
  | 'zoomOutIn'
  | 'flipInX'
  | 'flipInY'
  | 'rotateIn'
  | 'rotateInDownLeft'
  | 'rotateInDownRight'
  | 'lightSpeedInRight'
  | 'lightSpeedInLeft'
  | 'jackInTheBox'
  | 'rollIn'
  | 'blurFocusIn'
  | 'wipeRTL'
  | 'wipeLTR'
  | 'wipeCenter'
  | 'irisOpen'
  | 'maskedRise'
  | 'none';

export type LoopAnim =
  | 'none'
  | 'pulse'
  | 'rubberBand'
  | 'tada'
  | 'wobble'
  | 'jello'
  | 'swing'
  | 'heartBeat'
  | 'float'
  | 'shakeX'
  | 'shakeY'
  | 'skewPulse'
  | 'breathe';

export type DecoratorType =
  | 'none'
  | 'highlight'
  | 'underline'
  | 'doubleUnderline'
  | 'circle'
  | 'box'
  | 'bracket'
  | 'strike'
  | 'cross'
  | 'pill'
  | 'extrude3d'
  | 'rgbSplit'
  | 'goldShine'
  | 'sticker';

export interface MotionRecipe {
  kind: 'match-cut' | 'cursor' | 'kinetic';
  enter: EnterAnim;
  loop: LoopAnim;
  decorator?: DecoratorType;
  bg?: 'white' | 'dark' | 'orange';
  cursorStyle?: 'bar' | 'thick' | 'terminal' | 'underline' | 'highlight';
  matchCutVariant?: 'classic' | 'radial-blur' | 'dark-grid' | 'arabic-press' | 'orange-pulse' | 'news-ticker';
}

export interface MotionEffect {
  id: string;
  nameAr: string;
  nameEn: string;
  category: MotionCategory;
  descriptionAr: string;
  badge?: string;
  recipe: MotionRecipe;
}

export const MOTION_CATEGORIES: { id: MotionCategory | 'all'; labelAr: string; labelEn: string }[] = [
  { id: 'all', labelAr: 'الكل (216)', labelEn: 'All (216)' },
  { id: 'match-cut', labelAr: 'ماتش كت (6)', labelEn: 'Match Cut' },
  { id: 'writing-stroke', labelAr: 'عامود الكتابة | (30)', labelEn: 'Typewriter |' },
  { id: 'animate-gsap', labelAr: 'مكتبة Animate & GSAP (72)', labelEn: 'Animate & GSAP' },
  { id: 'rough-notation', labelAr: 'رسم وتظليل Rough (54)', labelEn: 'Rough Notation' },
  { id: 'viral-captions', labelAr: 'تايبوجرافي الريلز 3D (54)', labelEn: 'Reels & 3D' },
];

const EFFECTS: MotionEffect[] = [
  // 1. MATCH CUT (6 distinct real variants)
  {
    id: 'match-cut-classic',
    nameAr: 'ماتش كت كلاسيك',
    nameEn: 'Match Cut Classic',
    category: 'match-cut',
    descriptionAr: 'مقالات ورقية متسارعة مع تثبيت الكلمة المظللة داخل الجملة',
    badge: 'مرجع',
    recipe: { kind: 'match-cut', enter: 'none', loop: 'pulse', matchCutVariant: 'classic' },
  },
  {
    id: 'match-cut-radial-blur',
    nameAr: 'ماتش كت ضبابي',
    nameEn: 'Match Cut Radial Blur',
    category: 'match-cut',
    descriptionAr: 'تمويه حركي للسطور المحيطة مع وضوح حاد للكلمة المركزية',
    badge: 'مرجع #1',
    recipe: { kind: 'match-cut', enter: 'none', loop: 'pulse', matchCutVariant: 'radial-blur' },
  },
  {
    id: 'match-cut-dark-grid',
    nameAr: 'ماتش كت شبكة داكنة',
    nameEn: 'Match Cut Dark Grid',
    category: 'match-cut',
    descriptionAr: 'شبكة داكنة احترافية مع توهج برتقالي وتكبير إيقاعي',
    badge: 'مرجع #2',
    recipe: { kind: 'match-cut', enter: 'none', loop: 'pulse', matchCutVariant: 'dark-grid' },
  },
  {
    id: 'match-cut-arabic-press',
    nameAr: 'ماتش كت الصحافة العربية',
    nameEn: 'Match Cut Arabic Press',
    category: 'match-cut',
    descriptionAr: 'عناوين صحفية عربية متبدلة مع إبراز الكلمة بالماركر',
    recipe: { kind: 'match-cut', enter: 'none', loop: 'pulse', matchCutVariant: 'arabic-press' },
  },
  {
    id: 'match-cut-orange-pulse',
    nameAr: 'ماتش كت أبيض وبرتقالي',
    nameEn: 'Match Cut Orange Pulse',
    category: 'match-cut',
    descriptionAr: 'تدرجات ورقية برتقالية ونقية متناوبة بسرعة',
    recipe: { kind: 'match-cut', enter: 'none', loop: 'pulse', matchCutVariant: 'orange-pulse' },
  },
  {
    id: 'match-cut-news-ticker',
    nameAr: 'ماتش كت شريط عاجل',
    nameEn: 'Match Cut News Ticker',
    category: 'match-cut',
    descriptionAr: 'ماتش كت مع شريط أخبار سفلي متزامن',
    recipe: { kind: 'match-cut', enter: 'none', loop: 'pulse', matchCutVariant: 'news-ticker' },
  },
];

// 2. TYPEWRITERJS / TYPED.JS CURSOR | (30 real variants)
const CURSOR_STYLES: Array<{ id: string; ar: string; en: string; style: MotionRecipe['cursorStyle']; bg: 'white' | 'dark' | 'orange'; dec?: DecoratorType }> = [
  { id: 'bar-dark', ar: 'عامود كتابة | داكن', en: 'Typed Cursor Dark |', style: 'bar', bg: 'dark' },
  { id: 'bar-white', ar: 'عامود كتابة | أبيض', en: 'Typed Cursor White |', style: 'bar', bg: 'white' },
  { id: 'bar-orange', ar: 'عامود كتابة | برتقالي', en: 'Typed Cursor Orange |', style: 'bar', bg: 'orange' },
  { id: 'thick-dark', ar: 'ماسح ضوئي | داكن', en: 'Thick Bar Sweep Dark', style: 'thick', bg: 'dark' },
  { id: 'thick-white', ar: 'ماسح ضوئي | أبيض', en: 'Thick Bar Sweep White', style: 'thick', bg: 'white' },
  { id: 'term-dark', ar: 'فك تشفير الطرفية |', en: 'Terminal Decode |', style: 'terminal', bg: 'dark' },
  { id: 'under-white', ar: 'كتابة | + تسطير أبيض', en: 'Cursor + Underline White', style: 'underline', bg: 'white' },
  { id: 'under-dark', ar: 'كتابة | + تسطير داكن', en: 'Cursor + Underline Dark', style: 'underline', bg: 'dark' },
  { id: 'high-white', ar: 'كتابة | + ماركر أبيض', en: 'Cursor + Marker White', style: 'highlight', bg: 'white' },
  { id: 'high-dark', ar: 'كتابة | + ماركر داكن', en: 'Cursor + Marker Dark', style: 'highlight', bg: 'dark' },
];

const CURSOR_LOOPS: Array<{ id: string; ar: string; en: string; loop: LoopAnim }> = [
  { id: 'clean', ar: 'ثابت', en: 'Clean', loop: 'none' },
  { id: 'pulse', ar: '+ نبضة', en: 'Pulse', loop: 'pulse' },
  { id: 'float', ar: '+ طفو', en: 'Float', loop: 'float' },
];

for (const cs of CURSOR_STYLES) {
  for (const cl of CURSOR_LOOPS) {
    EFFECTS.push({
      id: `typed-${cs.id}-${cl.id}`,
      nameAr: `${cs.ar} ${cl.ar === 'ثابت' ? '' : cl.ar}`.trim(),
      nameEn: `${cs.en} ${cl.en === 'Clean' ? '' : cl.en}`.trim(),
      category: 'writing-stroke',
      descriptionAr: 'تأثير TypewriterJS مع عامود النص النابض | دون تقطيع الحروف العربية',
      badge: cs.id === 'bar-dark' && cl.id === 'clean' ? 'شائع' : undefined,
      recipe: {
        kind: 'cursor',
        enter: 'none',
        loop: cl.loop,
        bg: cs.bg,
        cursorStyle: cs.style,
      },
    });
  }
}

// 3. ANIMATE.CSS + GSAP KINETIC ENTRANCES & LOOPS (24 entrances x 3 loops = 72 real effects)
const ANIMATE_ENTRANCES: Array<{ id: EnterAnim; ar: string; en: string }> = [
  { id: 'bounceIn', ar: 'ارتداد للداخل', en: 'BounceIn' },
  { id: 'bounceInDown', ar: 'سقوط وارتداد علوي', en: 'BounceInDown' },
  { id: 'bounceInUp', ar: 'صعود وارتداد سفلي', en: 'BounceInUp' },
  { id: 'bounceInLeft', ar: 'دخول ارتدادي يسار', en: 'BounceInLeft' },
  { id: 'bounceInRight', ar: 'دخول ارتدادي يمين', en: 'BounceInRight' },
  { id: 'backInDown', ar: 'اندفاع خلفي من الأعلى', en: 'BackInDown' },
  { id: 'backInUp', ar: 'اندفاع خلفي من الأسفل', en: 'BackInUp' },
  { id: 'backInLeft', ar: 'اندفاع خلفي يسار', en: 'BackInLeft' },
  { id: 'backInRight', ar: 'اندفاع خلفي يمين', en: 'BackInRight' },
  { id: 'zoomIn', ar: 'تقريب GSAP سريع', en: 'ZoomIn' },
  { id: 'zoomInDown', ar: 'تقريب وسقوط علوي', en: 'ZoomInDown' },
  { id: 'zoomInUp', ar: 'تقريب وصعود سفلي', en: 'ZoomInUp' },
  { id: 'zoomOutIn', ar: 'هبوط من حجم ضخم', en: 'ZoomOutIn' },
  { id: 'flipInX', ar: 'قلب 3D أفقي', en: 'FlipInX' },
  { id: 'flipInY', ar: 'قلب 3D عمودي', en: 'FlipInY' },
  { id: 'rotateIn', ar: 'دوران وقفل حاد', en: 'RotateIn' },
  { id: 'rotateInDownLeft', ar: 'دوران مائل يسار', en: 'RotateInDownLeft' },
  { id: 'rotateInDownRight', ar: 'دوران مائل يمين', en: 'RotateInDownRight' },
  { id: 'lightSpeedInRight', ar: 'سرعة الضوء يمين', en: 'LightSpeedInRight' },
  { id: 'lightSpeedInLeft', ar: 'سرعة الضوء يسار', en: 'LightSpeedInLeft' },
  { id: 'jackInTheBox', ar: 'قفزة الصندوق المرن', en: 'JackInTheBox' },
  { id: 'rollIn', ar: 'تدحرج ديناميكي', en: 'RollIn' },
  { id: 'blurFocusIn', ar: 'سحب تركيز العدسة', en: 'FocusPullIn' },
  { id: 'maskedRise', ar: 'كشف من قناع السطر', en: 'MaskedLineRise' },
];

const ANIMATE_LOOPS: Array<{ id: LoopAnim; ar: string; en: string }> = [
  { id: 'none', ar: '', en: '' },
  { id: 'rubberBand', ar: '+ شد مطاطي', en: '+ RubberBand' },
  { id: 'tada', ar: '+ ضربة Tada', en: '+ Tada' },
];

for (const ent of ANIMATE_ENTRANCES) {
  for (const lp of ANIMATE_LOOPS) {
    EFFECTS.push({
      id: `anim-${ent.id}-${lp.id}`,
      nameAr: `${ent.ar} ${lp.ar}`.trim(),
      nameEn: `${ent.en} ${lp.en}`.trim(),
      category: 'animate-gsap',
      descriptionAr: 'حركة حقيقية من مكتبة Animate.css و GSAP مطبقة مباشرة على النص',
      recipe: {
        kind: 'kinetic',
        enter: ent.id,
        loop: lp.id,
        bg: 'white',
      },
    });
  }
}

// 4. ROUGH NOTATION HAND-DRAWN ANNOTATIONS (9 decorators x 6 combos = 54 real effects)
const ROUGH_DECORATORS: Array<{ id: DecoratorType; ar: string; en: string }> = [
  { id: 'highlight', ar: 'تظليل ماركر', en: 'Rough Highlight' },
  { id: 'underline', ar: 'تسطير يدوي', en: 'Rough Underline' },
  { id: 'doubleUnderline', ar: 'تسطير مزدوج', en: 'Rough DoubleLine' },
  { id: 'circle', ar: 'دائرة يدوية', en: 'Rough Circle' },
  { id: 'box', ar: 'صندوق مرسوم', en: 'Rough Box' },
  { id: 'bracket', ar: 'أقواس التوثيق', en: 'Rough Brackets' },
  { id: 'strike', ar: 'خط شطب', en: 'Rough Strike' },
  { id: 'cross', ar: 'علامة X يدوية', en: 'Rough Cross' },
  { id: 'pill', ar: 'كبسولة لونية', en: 'Caption Pill' },
];

const ROUGH_COMBOS: Array<{ ent: EnterAnim; lp: LoopAnim; bg: 'white' | 'dark'; ar: string; en: string }> = [
  { ent: 'zoomIn', lp: 'none', bg: 'white', ar: '(أبيض)', en: 'White' },
  { ent: 'zoomIn', lp: 'none', bg: 'dark', ar: '(داكن)', en: 'Dark' },
  { ent: 'backInUp', lp: 'pulse', bg: 'white', ar: '+ صعود ونبض', en: '+ BackUp Pulse' },
  { ent: 'bounceIn', lp: 'wobble', bg: 'white', ar: '+ ارتداد واهتزاز', en: '+ Bounce Wobble' },
  { ent: 'wipeRTL', lp: 'jello', bg: 'white', ar: '+ مسح RTL', en: '+ Wipe RTL' },
  { ent: 'flipInX', lp: 'heartBeat', bg: 'dark', ar: '+ قلب 3D داكن', en: '+ Flip3D Dark' },
];

for (const rd of ROUGH_DECORATORS) {
  for (let idx = 0; idx < ROUGH_COMBOS.length; idx++) {
    const rc = ROUGH_COMBOS[idx];
    EFFECTS.push({
      id: `rough-${rd.id}-${idx}`,
      nameAr: `${rd.ar} ${rc.ar}`,
      nameEn: `${rd.en} ${rc.en}`,
      category: 'rough-notation',
      descriptionAr: 'رسم وتظليل حي بأسلوب Rough Notation متزامن مع دخول النص',
      recipe: {
        kind: 'kinetic',
        enter: rc.ent,
        loop: rc.lp,
        decorator: rd.id,
        bg: rc.bg,
      },
    });
  }
}

// 5. VIRAL REELS, 3D EXTRUDE, RGB SPLIT & STICKER POP (54 real high-impact effects)
const VIRAL_STYLES: Array<{ dec: DecoratorType; ar: string; en: string }> = [
  { dec: 'extrude3d', ar: 'تجسيم 3D', en: '3D Extrude' },
  { dec: 'rgbSplit', ar: 'انقسام RGB', en: 'RGB Split' },
  { dec: 'goldShine', ar: 'لمعان ذهبي', en: 'Gold Shine' },
  { dec: 'sticker', ar: 'ملصق 3D', en: '3D Sticker' },
  { dec: 'pill', ar: 'كبسولة ريلز', en: 'Reels Pill' },
  { dec: 'none', ar: 'تايبوجرافي صافي', en: 'Pure Kinetic' },
];

const VIRAL_MOTIONS: Array<{ ent: EnterAnim; lp: LoopAnim; bg: 'white' | 'dark' | 'orange'; ar: string; en: string }> = [
  { ent: 'zoomOutIn', lp: 'shakeX', bg: 'dark', ar: 'ضربة هوك داكنة', en: 'Slam Hook Dark' },
  { ent: 'zoomOutIn', lp: 'heartBeat', bg: 'white', ar: 'ضربة هوك بيضاء', en: 'Slam Hook White' },
  { ent: 'lightSpeedInRight', lp: 'skewPulse', bg: 'dark', ar: 'اندفاع خاطف', en: 'Whip Speed' },
  { ent: 'jackInTheBox', lp: 'tada', bg: 'orange', ar: 'انفجار تفاعلي', en: 'Jack Tada' },
  { ent: 'flipInY', lp: 'float', bg: 'dark', ar: 'قلب 3D وطفو', en: 'Flip3D Float' },
  { ent: 'bounceInDown', lp: 'jello', bg: 'white', ar: 'سقوط جيلي مرن', en: 'Drop Jello' },
  { ent: 'backInDown', lp: 'swing', bg: 'white', ar: 'تعليق وبندول', en: 'Hang Swing' },
  { ent: 'irisOpen', lp: 'pulse', bg: 'dark', ar: 'عدسة متوسعة', en: 'Iris Pulse' },
  { ent: 'wipeCenter', lp: 'rubberBand', bg: 'orange', ar: 'ستارة ومطاط', en: 'Curtain Rubber' },
];

for (const vs of VIRAL_STYLES) {
  for (let idx = 0; idx < VIRAL_MOTIONS.length; idx++) {
    const vm = VIRAL_MOTIONS[idx];
    EFFECTS.push({
      id: `viral-${vs.dec}-${idx}`,
      nameAr: `${vs.ar} • ${vm.ar}`,
      nameEn: `${vs.en} • ${vm.en}`,
      category: 'viral-captions',
      descriptionAr: 'تأثير ريلات وتايبوجرافي ثلاثي الأبعاد عالي التباين والحركة',
      recipe: {
        kind: 'kinetic',
        enter: vm.ent,
        loop: vm.lp,
        decorator: vs.dec,
        bg: vm.bg,
      },
    });
  }
}

export const MOTION_EFFECTS: MotionEffect[] = EFFECTS;
