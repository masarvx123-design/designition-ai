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
  { id: 'all', labelAr: 'الكل (52)', labelEn: 'All (52)' },
  { id: 'match-cut', labelAr: 'ماتش كت (6)', labelEn: 'Match Cut' },
  { id: 'writing-stroke', labelAr: 'عامود الكتابة | (8)', labelEn: 'Typewriter |' },
  { id: 'animate-gsap', labelAr: 'مكتبة Animate & GSAP (18)', labelEn: 'Animate & GSAP' },
  { id: 'rough-notation', labelAr: 'رسم وتظليل Rough (10)', labelEn: 'Rough Notation' },
  { id: 'viral-captions', labelAr: 'تايبوجرافي الريلز 3D (10)', labelEn: 'Reels & 3D' },
];

export const MOTION_EFFECTS: MotionEffect[] = [
  // 1. MATCH CUT (6)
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

  // 2. TYPEWRITERJS / CURSOR | (8 unique)
  {
    id: 'typed-bar-dark-clean',
    nameAr: 'عامود كتابة | داكن',
    nameEn: 'Typed Cursor Dark |',
    category: 'writing-stroke',
    descriptionAr: 'عامود النص النابض | يكتب الكلمة بسلاسة على خلفية داكنة',
    badge: 'شائع',
    recipe: { kind: 'cursor', enter: 'none', loop: 'none', bg: 'dark', cursorStyle: 'bar' },
  },
  {
    id: 'typed-bar-white-clean',
    nameAr: 'عامود كتابة | أبيض',
    nameEn: 'Typed Cursor White |',
    category: 'writing-stroke',
    descriptionAr: 'عامود النص البرتقالي | يكتب الكلمة على خلفية بيضاء نقية',
    recipe: { kind: 'cursor', enter: 'none', loop: 'none', bg: 'white', cursorStyle: 'bar' },
  },
  {
    id: 'typed-bar-orange-clean',
    nameAr: 'عامود كتابة | استوديو برتقالي',
    nameEn: 'Typed Cursor Orange |',
    category: 'writing-stroke',
    descriptionAr: 'عامود كتابة | مع تدرج استوديو دافئ',
    recipe: { kind: 'cursor', enter: 'none', loop: 'none', bg: 'orange', cursorStyle: 'bar' },
  },
  {
    id: 'typed-thick-dark-clean',
    nameAr: 'ماسح ضوئي عمودي |',
    nameEn: 'Thick Bar Sweep',
    category: 'writing-stroke',
    descriptionAr: 'عمود ضوئي برتقالي عريض يكشف الكلمة خلفه',
    recipe: { kind: 'cursor', enter: 'none', loop: 'none', bg: 'dark', cursorStyle: 'thick' },
  },
  {
    id: 'typed-term-dark-clean',
    nameAr: 'فك تشفير الطرفية |',
    nameEn: 'Terminal Decode |',
    category: 'writing-stroke',
    descriptionAr: 'كتابة تقنية بمؤشر | مع فك تشفير الرموز',
    recipe: { kind: 'cursor', enter: 'none', loop: 'none', bg: 'dark', cursorStyle: 'terminal' },
  },
  {
    id: 'typed-under-white-clean',
    nameAr: 'كتابة | + تسطير متزامن',
    nameEn: 'Cursor + Underline',
    category: 'writing-stroke',
    descriptionAr: 'كتابة بمؤشر | مع رسم خط برتقالي أسفل الكلمة',
    recipe: { kind: 'cursor', enter: 'none', loop: 'none', bg: 'white', cursorStyle: 'underline' },
  },
  {
    id: 'typed-high-white-clean',
    nameAr: 'كتابة | + ماركر فوري',
    nameEn: 'Cursor + Marker',
    category: 'writing-stroke',
    descriptionAr: 'كتابة بمؤشر | مع سحب تظليل لوني خلف الكلمة',
    recipe: { kind: 'cursor', enter: 'none', loop: 'none', bg: 'white', cursorStyle: 'highlight' },
  },
  {
    id: 'typed-bar-dark-float',
    nameAr: 'كتابة | + طفو مستمر',
    nameEn: 'Cursor + Float',
    category: 'writing-stroke',
    descriptionAr: 'كتابة بمؤشر | مع حركة طفو ناعمة بعد الاكتمال',
    recipe: { kind: 'cursor', enter: 'none', loop: 'float', bg: 'dark', cursorStyle: 'bar' },
  },

  // 3. ANIMATE.CSS + GSAP (18 unique entrances)
  { id: 'anim-bounceIn-none', nameAr: 'ارتداد للداخل', nameEn: 'BounceIn', category: 'animate-gsap', descriptionAr: 'دخول ارتدادي مرن من مكتبة Animate.css', recipe: { kind: 'kinetic', enter: 'bounceIn', loop: 'none', bg: 'white' } },
  { id: 'anim-bounceInDown-none', nameAr: 'سقوط وارتداد علوي', nameEn: 'BounceInDown', category: 'animate-gsap', descriptionAr: 'سقوط من الأعلى مع ارتداد واقعي', recipe: { kind: 'kinetic', enter: 'bounceInDown', loop: 'none', bg: 'white' } },
  { id: 'anim-bounceInUp-none', nameAr: 'صعود وارتداد سفلي', nameEn: 'BounceInUp', category: 'animate-gsap', descriptionAr: 'صعود من الأسفل مع ارتداد متزن', recipe: { kind: 'kinetic', enter: 'bounceInUp', loop: 'none', bg: 'white' } },
  { id: 'anim-backInDown-none', nameAr: 'اندفاع خلفي من الأعلى', nameEn: 'BackInDown', category: 'animate-gsap', descriptionAr: 'دخول GSAP مع ارتداد عكسي ناعم', recipe: { kind: 'kinetic', enter: 'backInDown', loop: 'none', bg: 'white' } },
  { id: 'anim-backInUp-none', nameAr: 'اندفاع خلفي من الأسفل', nameEn: 'BackInUp', category: 'animate-gsap', descriptionAr: 'صعود بتسارع خلفي وتوقف دقيق', recipe: { kind: 'kinetic', enter: 'backInUp', loop: 'none', bg: 'white' } },
  { id: 'anim-backInRight-none', nameAr: 'دخول جانبي يمين', nameEn: 'BackInRight', category: 'animate-gsap', descriptionAr: 'انزلاق سريع من اليمين يناسب العربية', recipe: { kind: 'kinetic', enter: 'backInRight', loop: 'none', bg: 'white' } },
  { id: 'anim-zoomIn-none', nameAr: 'تقريب GSAP سريع', nameEn: 'ZoomIn', category: 'animate-gsap', descriptionAr: 'تكبير أسي سلس من المركز', recipe: { kind: 'kinetic', enter: 'zoomIn', loop: 'none', bg: 'white' } },
  { id: 'anim-zoomOutIn-none', nameAr: 'هبوط من حجم ضخم', nameEn: 'ZoomOutIn', category: 'animate-gsap', descriptionAr: 'ضربة دخول عملاقة تستقر في المنتصف', recipe: { kind: 'kinetic', enter: 'zoomOutIn', loop: 'none', bg: 'white' } },
  { id: 'anim-flipInX-none', nameAr: 'قلب 3D أفقي', nameEn: 'FlipInX', category: 'animate-gsap', descriptionAr: 'دوران ثلاثي الأبعاد حول المحور الأفقي', recipe: { kind: 'kinetic', enter: 'flipInX', loop: 'none', bg: 'white' } },
  { id: 'anim-flipInY-none', nameAr: 'قلب 3D عمودي', nameEn: 'FlipInY', category: 'animate-gsap', descriptionAr: 'دوران ثلاثي الأبعاد حول المحور العمودي', recipe: { kind: 'kinetic', enter: 'flipInY', loop: 'none', bg: 'white' } },
  { id: 'anim-rotateIn-none', nameAr: 'دوران وقفل حاد', nameEn: 'RotateIn', category: 'animate-gsap', descriptionAr: 'دوران ديناميكي مع تكبير حتى الثبات', recipe: { kind: 'kinetic', enter: 'rotateIn', loop: 'none', bg: 'white' } },
  { id: 'anim-lightSpeedInRight-none', nameAr: 'سرعة الضوء يمين', nameEn: 'LightSpeedInRight', category: 'animate-gsap', descriptionAr: 'اندفاع فائق السرعة مع إمالة وتمويه حركي', recipe: { kind: 'kinetic', enter: 'lightSpeedInRight', loop: 'none', bg: 'white' } },
  { id: 'anim-lightSpeedInLeft-none', nameAr: 'سرعة الضوء يسار', nameEn: 'LightSpeedInLeft', category: 'animate-gsap', descriptionAr: 'اندفاع خاطف من اليسار بتأثير سرعة', recipe: { kind: 'kinetic', enter: 'lightSpeedInLeft', loop: 'none', bg: 'white' } },
  { id: 'anim-jackInTheBox-none', nameAr: 'قفزة الصندوق المرن', nameEn: 'JackInTheBox', category: 'animate-gsap', descriptionAr: 'انبثاق زنبركي مع التفاف خفيف', recipe: { kind: 'kinetic', enter: 'jackInTheBox', loop: 'none', bg: 'white' } },
  { id: 'anim-rollIn-none', nameAr: 'تدحرج ديناميكي', nameEn: 'RollIn', category: 'animate-gsap', descriptionAr: 'دخول متدحرج سلس إلى منتصف الشاشة', recipe: { kind: 'kinetic', enter: 'rollIn', loop: 'none', bg: 'white' } },
  { id: 'anim-blurFocusIn-none', nameAr: 'سحب تركيز العدسة', nameEn: 'FocusPullIn', category: 'animate-gsap', descriptionAr: 'انتقال سينمائي من ضبابية العدسة إلى حدة تامة', recipe: { kind: 'kinetic', enter: 'blurFocusIn', loop: 'none', bg: 'white' } },
  { id: 'anim-maskedRise-none', nameAr: 'كشف من قناع السطر', nameEn: 'MaskedLineRise', category: 'animate-gsap', descriptionAr: 'صعود حاد للكلمة من خلف قناع أفقي', recipe: { kind: 'kinetic', enter: 'maskedRise', loop: 'none', bg: 'white' } },
  { id: 'anim-bounceIn-tada', nameAr: 'ارتداد + ضربة Tada', nameEn: 'BounceIn + Tada', category: 'animate-gsap', descriptionAr: 'دخول ارتدادي مع اهتزاز تفاعلي لافت', recipe: { kind: 'kinetic', enter: 'bounceIn', loop: 'tada', bg: 'white' } },

  // 4. ROUGH NOTATION (10 unique)
  { id: 'rough-highlight-0', nameAr: 'تظليل ماركر يدوي', nameEn: 'Rough Highlight', category: 'rough-notation', descriptionAr: 'سحب تظليل ماركر خلف الكلمة بأسلوب Rough Notation', recipe: { kind: 'kinetic', enter: 'zoomIn', loop: 'none', decorator: 'highlight', bg: 'white' } },
  { id: 'rough-underline-0', nameAr: 'تسطير يدوي متحرك', nameEn: 'Rough Underline', category: 'rough-notation', descriptionAr: 'رسم خط برتقالي أسفل الكلمة', recipe: { kind: 'kinetic', enter: 'backInUp', loop: 'none', decorator: 'underline', bg: 'white' } },
  { id: 'rough-doubleUnderline-0', nameAr: 'تسطير مزدوج يدوي', nameEn: 'Rough DoubleLine', category: 'rough-notation', descriptionAr: 'رسم خطين متوازيين أسفل الكلمة', recipe: { kind: 'kinetic', enter: 'zoomIn', loop: 'pulse', decorator: 'doubleUnderline', bg: 'white' } },
  { id: 'rough-circle-0', nameAr: 'دائرة يدوية حول الكلمة', nameEn: 'Rough Circle', category: 'rough-notation', descriptionAr: 'رسم دائرة حرة تحيط بالنص لإبرازه', recipe: { kind: 'kinetic', enter: 'bounceIn', loop: 'none', decorator: 'circle', bg: 'white' } },
  { id: 'rough-box-0', nameAr: 'صندوق مرسوم حول النص', nameEn: 'Rough Box', category: 'rough-notation', descriptionAr: 'إطار صندوقي يُرسم حول الكلمة', recipe: { kind: 'kinetic', enter: 'zoomIn', loop: 'none', decorator: 'box', bg: 'white' } },
  { id: 'rough-bracket-0', nameAr: 'أقواس التوثيق', nameEn: 'Rough Brackets', category: 'rough-notation', descriptionAr: 'قوسان متقابلان يحتضنان النص', recipe: { kind: 'kinetic', enter: 'wipeCenter', loop: 'none', decorator: 'bracket', bg: 'white' } },
  { id: 'rough-strike-0', nameAr: 'خط شطب متحرك', nameEn: 'Rough Strike', category: 'rough-notation', descriptionAr: 'خط شطب برتقالي يمر عبر الكلمة', recipe: { kind: 'kinetic', enter: 'zoomIn', loop: 'none', decorator: 'strike', bg: 'white' } },
  { id: 'rough-cross-0', nameAr: 'علامة X يدوية', nameEn: 'Rough Cross', category: 'rough-notation', descriptionAr: 'رسم علامة X متقاطعة فوق الكلمة', recipe: { kind: 'kinetic', enter: 'bounceIn', loop: 'wobble', decorator: 'cross', bg: 'white' } },
  { id: 'rough-pill-0', nameAr: 'كبسولة لونية بارزة', nameEn: 'Caption Pill', category: 'rough-notation', descriptionAr: 'ظهور داخل كبسولة لونية أنيقة', recipe: { kind: 'kinetic', enter: 'jackInTheBox', loop: 'pulse', decorator: 'pill', bg: 'white' } },
  { id: 'rough-highlight-1', nameAr: 'ماركر على خلفية داكنة', nameEn: 'Rough Highlight Dark', category: 'rough-notation', descriptionAr: 'تظليل ماركر بتباين قوي على خلفية داكنة', recipe: { kind: 'kinetic', enter: 'flipInX', loop: 'heartBeat', decorator: 'highlight', bg: 'dark' } },

  // 5. VIRAL REELS & 3D (10 unique)
  { id: 'viral-extrude3d-0', nameAr: 'تجسيم 3D + ضربة هوك', nameEn: '3D Extrude Slam', category: 'viral-captions', descriptionAr: 'نص مجسم بـ 10 طبقات 3D مع ضربة دخول واهتزاز', recipe: { kind: 'kinetic', enter: 'zoomOutIn', loop: 'shakeX', decorator: 'extrude3d', bg: 'dark' } },
  { id: 'viral-rgbSplit-0', nameAr: 'انقسام لوني RGB + هوك', nameEn: 'RGB Split Slam', category: 'viral-captions', descriptionAr: 'انقسام سيان وبرتقالي مع ارتطام قوي', recipe: { kind: 'kinetic', enter: 'zoomOutIn', loop: 'heartBeat', decorator: 'rgbSplit', bg: 'dark' } },
  { id: 'viral-goldShine-0', nameAr: 'لمعان ذهبي فاخر', nameEn: 'Gold Foil Shine', category: 'viral-captions', descriptionAr: 'تدرج معدني ذهبي مع شعاع إضاءة متحرك', recipe: { kind: 'kinetic', enter: 'flipInY', loop: 'float', decorator: 'goldShine', bg: 'dark' } },
  { id: 'viral-sticker-0', nameAr: 'ملصق 3D بحدود بيضاء', nameEn: '3D Sticker Pop', category: 'viral-captions', descriptionAr: 'ملصق بحدود بيضاء سميكة وظل عميق يقفز للشاشة', recipe: { kind: 'kinetic', enter: 'jackInTheBox', loop: 'tada', decorator: 'sticker', bg: 'orange' } },
  { id: 'viral-pill-0', nameAr: 'كبسولة ريلز + شد مطاطي', nameEn: 'Reels Pill Rubber', category: 'viral-captions', descriptionAr: 'كبسولة لونية للريلز مع مطاطية مستمرة', recipe: { kind: 'kinetic', enter: 'wipeCenter', loop: 'rubberBand', decorator: 'pill', bg: 'orange' } },
  { id: 'viral-none-0', nameAr: 'هوك عملاق + اهتزاز', nameEn: 'Slam Hook Dark', category: 'viral-captions', descriptionAr: 'ضربة هوك لأول ثانية في الريلز على خلفية داكنة', recipe: { kind: 'kinetic', enter: 'zoomOutIn', loop: 'shakeX', decorator: 'none', bg: 'dark' } },
  { id: 'viral-none-2', nameAr: 'سحب خاطف + إمالة', nameEn: 'Whip Speed Skew', category: 'viral-captions', descriptionAr: 'اندفاع جانبي سريع مع إمالة إيقاعية', recipe: { kind: 'kinetic', enter: 'lightSpeedInRight', loop: 'skewPulse', decorator: 'none', bg: 'dark' } },
  { id: 'viral-none-5', nameAr: 'سقوط جيلي مرن', nameEn: 'Drop Jello', category: 'viral-captions', descriptionAr: 'سقوط من الأعلى مع مرونة جيلي حية', recipe: { kind: 'kinetic', enter: 'bounceInDown', loop: 'jello', decorator: 'none', bg: 'white' } },
  { id: 'viral-none-6', nameAr: 'تعليق وبندول متأرجح', nameEn: 'Hang Swing', category: 'viral-captions', descriptionAr: 'دخول علوي مع تأرجح بندول سلس', recipe: { kind: 'kinetic', enter: 'backInDown', loop: 'swing', decorator: 'none', bg: 'white' } },
  { id: 'viral-none-7', nameAr: 'عدسة متوسعة + نبض', nameEn: 'Iris Open Pulse', category: 'viral-captions', descriptionAr: 'انفتاح دائري من المركز مع نبضة مستمرة', recipe: { kind: 'kinetic', enter: 'irisOpen', loop: 'pulse', decorator: 'none', bg: 'dark' } },
];
