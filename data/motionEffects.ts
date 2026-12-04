export type MotionCategory =
  | 'match-cut'
  | 'writing-stroke'
  | 'kinetic-arabic'
  | 'elastic-3d'
  | 'glitch-fx';

export interface MotionEffect {
  id: string;
  nameAr: string;
  nameEn: string;
  category: MotionCategory;
  descriptionAr: string;
  badge?: string;
}

export const MOTION_CATEGORIES: { id: MotionCategory | 'all'; labelAr: string; labelEn: string }[] = [
  { id: 'all', labelAr: 'الكل (115+)', labelEn: 'All (115+)' },
  { id: 'match-cut', labelAr: 'ماتش كت (Match Cut)', labelEn: 'Match Cut' },
  { id: 'writing-stroke', labelAr: 'الكتابة والمؤشر |', labelEn: 'Typing & Cursor |' },
  { id: 'kinetic-arabic', labelAr: 'تايبوجرافي عربي قوي', labelEn: 'Arabic Kinetic' },
  { id: 'elastic-3d', labelAr: 'موشن سينمائي و 3D', labelEn: 'Cinematic & 3D' },
  { id: 'glitch-fx', labelAr: 'تأثيرات بصرية و FX', labelEn: 'Glitch & FX' },
];

type RawEffect = [string, string, string, MotionCategory, string, string?];

const RAW_EFFECTS: RawEffect[] = [
  // 1. MATCH CUT & EDITORIAL (12)
  ['match-cut-classic', 'ماتش كت كلاسيك', 'Match Cut Classic', 'match-cut', 'ورق مجعد ومقالات متسارعة مع الكلمة المظللة داخل الجملة', 'الأكثر طلباً'],
  ['match-cut-radial-blur', 'ماتش كت ضبابي', 'Match Cut Radial Blur', 'match-cut', 'ضبابية حركية على السطور المحيطة مع وضوح حاد للكلمة داخل النص', 'مرجع #1'],
  ['match-cut-dark-grid', 'ماتش كت شبكة داكنة', 'Match Cut Dark Grid', 'match-cut', 'شبكة داكنة احترافية مع تظليل متوهج وتبدل سريع للقطات', 'مرجع #2'],
  ['match-cut-arabic-press', 'ماتش كت الصحافة العربية', 'Match Cut Arabic Press', 'match-cut', 'مقالات عربية متسارعة مع تثبيت الكلمة المظللة في قلب السطر'],
  ['match-cut-orange-pulse', 'ماتش كت خط البرتقالي', 'Match Cut Orange Pulse', 'match-cut', 'خلفية بيضاء نقية مع ومضات برتقالية سريعة وتظليل حاد'],
  ['match-cut-magazine', 'ماتش كت مجلات', 'Match Cut Magazine', 'match-cut', 'تبديل سريع بين تخطيطات المجلات والعناوين الصحفية'],
  ['match-cut-typewriter-flash', 'ماتش كت آلة كاتبة', 'Match Cut Typewriter Flash', 'match-cut', 'إطارات سريعة بنمط الآلة الكاتبة وتثبيت الكلمة'],
  ['match-cut-split-zoom', 'ماتش كت زووم منقسم', 'Match Cut Split Zoom', 'match-cut', 'تقسيم بصري متزامن مع تقريب تدريجي على الكلمة'],
  ['match-cut-high-contrast', 'ماتش كت تباين عالٍ', 'Match Cut High Contrast', 'match-cut', 'أبيض وأسود حاد مع علامة تحديد فاقعة'],
  ['match-cut-news-ticker', 'ماتش كت شريط أخبار', 'Match Cut News Ticker', 'match-cut', 'شريط أخبار متحرك خلف الكلمة مع تقطيع إيقاعي'],
  ['match-cut-paper-tear', 'ماتش كت قصاصات ورق', 'Match Cut Paper Tear', 'match-cut', 'حواف ورق ممزقة متبدلة خلف النص المظلل'],
  ['match-cut-cinematic-strobe', 'ماتش كت وميض سينمائي', 'Match Cut Cinematic Strobe', 'match-cut', 'تناوب سريع بين الإضاءة والظلام مع قفل بصري للكلمة'],

  // 2. TYPING CURSOR | & WRITING STROKES (26 — featuring the exact vertical cursor | style!)
  ['cursor-typewriter-dark', 'كتابة بمؤشر | داكن', 'Cursor Type Dark |', 'writing-stroke', 'عامود النص النابض | يكتب الكلمة بسلاسة على خلفية داكنة', 'جديد'],
  ['cursor-typewriter-white', 'كتابة بمؤشر | أبيض', 'Cursor Type White |', 'writing-stroke', 'عامود النص البرتقالي | يكتب الكلمة بنقاء استوديو أبيض', 'جديد'],
  ['cursor-terminal-decode', 'فك تشفير الطرفية |', 'Terminal Decode |', 'writing-stroke', 'كتابة تقنية بمؤشر | مع فك تشفير الرموز قبل ثبات الكلمة'],
  ['cursor-bar-wipe', 'مسح عامود النص السميك', 'Cursor Bar Sweep', 'writing-stroke', 'عمود ضوئي يمسح الشاشة ويكشف الكلمة خلفه'],
  ['cursor-highlight-type', 'كتابة + تظليل فوري |', 'Cursor + Highlight', 'writing-stroke', 'عامود الكتابة | يكتب الكلمة ثم يسحب خلفها تظليلاً لونياً'],
  ['cursor-underline-type', 'كتابة + تسطير متزامن |', 'Cursor + Underline', 'writing-stroke', 'كتابة الكلمة بمؤشر | مع رسم خط برتقالي أسفلها'],
  ['ink-pen-draw', 'رسم قلم الحبر السائل', 'Ink Pen Draw', 'writing-stroke', 'كشف انسيابي مع رأس قلم مضيء يتتبع حافة الكتابة'],
  ['brush-sweep', 'ضربة فرشاة عريضة', 'Brush Sweep', 'writing-stroke', 'مسحة فرشاة سريعة تكشف الكلمة بزخم بصري'],
  ['marker-highlight-swipe', 'سحب ماركر التظليل', 'Marker Highlight Swipe', 'writing-stroke', 'رسم مستطيل الماركر الفسفوري خلف الكلمة بحركة يدوية'],
  ['double-underline-draw', 'تسطير مزدوج حركي', 'Double Underline Draw', 'writing-stroke', 'رسم خطين متوازيين أسفل الكلمة بانبثاق'],
  ['circle-sketch-loop', 'دائرة رسم يدوي', 'Circle Sketch Loop', 'writing-stroke', 'رسم دائرة حرة باليد تحيط بالكلمة وتبرزها'],
  ['box-frame-draw', 'إطار هندسي متكامل', 'Box Frame Draw', 'writing-stroke', 'رسم صندوق إطار رباعي يلتف حول النص'],
  ['calligraphy-qalam', 'قصب الخط العربي', 'Calligraphy Qalam', 'writing-stroke', 'ظهور بزاوية قصبة الخط العربي مع نقطة الحبر'],
  ['laser-etch', 'نقش بشعاع الليزر', 'Laser Etch', 'writing-stroke', 'شعاع ليزر برتقالي ينقش الكلمة على خلفية داكنة'],
  ['ink-drop-bloom', 'انفجار قطرة الحبر', 'Ink Drop Bloom', 'writing-stroke', 'توسع دائري سريع كسقوط قطرة حبر مركزة'],
  ['ribbon-unfold', 'فتح الشريط السينمائي', 'Ribbon Unfold', 'writing-stroke', 'انفتاح شريط أفقي من المنتصف يكشف الكلمة'],
  ['stamp-press', 'ضغطة الختم القوية', 'Stamp Press', 'writing-stroke', 'ختم قوي من الأعلى مع ارتداد واهتزاز لحظي'],
  ['bracket-reveal', 'أقواس التوثيق المتحركة', 'Bracket Reveal', 'writing-stroke', 'تمدد قوسين احترافيين من المنتصف لاحتواء الكلمة'],
  ['strike-and-replace', 'خط الشطب المتوهج', 'Strike Glow Reveal', 'writing-stroke', 'مرور خط حاد عبر الكلمة مع وميض انبثاق'],
  ['sketch-arrow-callout', 'سهم التوجيه اليدوي', 'Sketch Arrow Callout', 'writing-stroke', 'رسم سهم متحرك يشير للكلمة مع نبضة تكبير'],
  ['gold-foil-shine', 'لمعان الذهب المعدني', 'Gold Foil Shine', 'writing-stroke', 'شعاع إضاءة مائل يمر فوق الحروف بلمعان فاخر'],
  ['neon-sign-ignite', 'إشعال لوحة النيون', 'Neon Sign Ignite', 'writing-stroke', 'اشتعال متدرج لإطار النيون والنص مع هالة ضوئية'],
  ['masked-baseline-rise', 'ظهور من خط الأساس', 'Masked Baseline Rise', 'writing-stroke', 'صعود حاد للكلمة من خلف قناع مخفي على السطر'],
  ['split-curtain-mask', 'انقسام الستارة الحاد', 'Split Curtain Mask', 'writing-stroke', 'انفتاح مصراعي الستارة من خط المنتصف'],
  ['diagonal-blade-wipe', 'قطع الشفرة القطري', 'Diagonal Blade Wipe', 'writing-stroke', 'كشف قطري سريع بزاوية 45 درجة مع خط ضوئي'],
  ['iris-camera-open', 'فتحة عدسة الكاميرا', 'Iris Camera Open', 'writing-stroke', 'توسع دائري متسارع يكشف الكلمة في المركز'],

  // 3. ARABIC KINETIC & REELS HOOKS (25)
  ['word-rise-rtl', 'صعود الكلمات RTL', 'Word Rise RTL', 'kinetic-arabic', 'صعود متدرج كلمة بكلمة باحترام كامل لاتجاه العربية'],
  ['word-slide-rtl', 'انزلاق عربي متتابع', 'Word Slide RTL', 'kinetic-arabic', 'دخول سريع من اليمين لليسار لكل كلمة بالتتابع'],
  ['word-highlight-sweep', 'تظليل الكلمات المتنقل', 'Word Highlight Sweep', 'kinetic-arabic', 'تلوين وإبراز كل كلمة بدورها داخل الجملة'],
  ['subtitle-highlight', 'كابشن الشورتات الفيروسي', 'Viral Subtitle Pop', 'kinetic-arabic', 'تضخيم الكلمة النشطة داخل كبسولة لونية مثل الريلز'],
  ['reel-hook-slam', 'هوك الريلز الصادم', 'Reel Hook Slam', 'kinetic-arabic', 'ضربة دخول عملاقة لأول ثانية مع ارتداد واهتزاز'],
  ['majlis-editorial', 'مانشيت تحريري فخم', 'Majlis Editorial', 'kinetic-arabic', 'ظهور رسمي مع خط ذهبي/برتقالي يمتد أسفل العنوان'],
  ['diwani-flow', 'موجة ديوانية مرنة', 'Diwani Wave Flow', 'kinetic-arabic', 'تموج رأسي وإمالة سلسة تحافظ على اتصال الحروف'],
  ['kufi-geometric-lock', 'قفل كوفي هندسي', 'Kufi Geometric Lock', 'kinetic-arabic', 'انقباض هندسي حاد يستقر على شبكة خطوط'],
  ['poster-headline-drop', 'سقوط عنوان البوستر', 'Poster Headline Drop', 'kinetic-arabic', 'هبوط ثقيل من حجم مضاعف مع موجة صدمة'],
  ['social-story-pop', 'انبثاق الستوري المرن', 'Social Story Pop', 'kinetic-arabic', 'دخول زنبركي سريع مع نبضة إيقاعية مستمرة'],
  ['dual-language-flip', 'قلب 3D عربي/إنجليزي', 'Dual Language Flip', 'kinetic-arabic', 'دوران ثلاثي الأبعاد حول المحور العمودي'],
  ['callout-badge', 'كبسولة التنبيه الذكية', 'Callout Badge Pill', 'kinetic-arabic', 'انبثاق كبسولة برتقالية/صفراء تحتضن الكلمة'],
  ['spotlight-word', 'كشاف المسرح المتحرك', 'Spotlight Scan', 'kinetic-arabic', 'بقعة ضوء دائرية تتحرك وتكشف الكلمة على خلفية داكنة'],
  ['echo-stack', 'تراكم الصدى الثلاثي', 'Echo Stack', 'kinetic-arabic', '3 نسخ صدى ملونة تتجمع بسرعة في المركز'],
  ['crown-title', 'تاج العنوان المتناظر', 'Crown Title', 'kinetic-arabic', 'شريط علوي يمتد فوق الكلمة مع ظهور متدرج'],
  ['kinetic-marquee-bg', 'شريط خلفية متحرك', 'Kinetic Marquee BG', 'kinetic-arabic', 'سطور متكررة تتحرك بالخلفية مع تثبيت الكلمة بالمركز'],
  ['sticker-peel-pop', 'ملصق ثلاثي الأبعاد', 'Sticker Peel Pop', 'kinetic-arabic', 'تأثير ملصق بحدود بيضاء وظل عميق يقفز للشاشة'],
  ['news-breaking-bar', 'شريط عاجل إخباري', 'Breaking News Bar', 'kinetic-arabic', 'دخول شريط عاجل برتقالي متسارع يحمل الكلمة'],
  ['quote-card-slide', 'بطاقة اقتباس عائمة', 'Quote Card Slide', 'kinetic-arabic', 'انزلاق بطاقة بيضاء بظل ناعم وعلامة تنصيص'],
  ['pulse-ring-arabic', 'حلقات النبض المتوسعة', 'Pulse Rings', 'kinetic-arabic', 'دوائر طاقة برتقالية تنطلق من خلف الكلمة باستمرار'],
  ['slam-split-arabic', 'انفلاق متناظر', 'Symmetrical Split', 'kinetic-arabic', 'انبثاق من خط المركز مع خطين متباعدين للأعلى والأسفل'],
  ['tilt-stamp-arabic', 'ختم مائل سريع', 'Tilted Stamp Slam', 'kinetic-arabic', 'دخول مائل بزاوية حادة يستقر بضربة قوية'],
  ['highlight-marker-double', 'تظليل مزدوج الألوان', 'Dual Marker Swipe', 'kinetic-arabic', 'طبقتا تظليل متعاكستان تنسحبان خلف النص'],
  ['kinetic-zoom-bounce', 'تقريب وارتداد حاد', 'Zoom Bounce Snap', 'kinetic-arabic', 'اقتراب فائق السرعة مع ارتداد مطاطي محكوم'],
  ['countdown-beat-pop', 'نبضة الإيقاع السريع', 'Beat Sync Pop', 'kinetic-arabic', 'تزامن نبضات التكبير مع إيقاع 120 BPM'],

  // 4. CINEMATIC KINETIC & 3D MOTION (28)
  ['spring-pop', 'انبثاق زنبركي فيزيائي', 'Spring Physics Pop', 'elastic-3d', 'تمدد فيزيائي ناعم بالزنبرك مع استقرار دقيق'],
  ['snap-zoom-in', 'تقريب خاطف (Snap Zoom)', 'Snap Zoom In', 'elastic-3d', 'زووم سريع إلى الأمام بتسارع أسي وتخامد سلس'],
  ['snap-zoom-out', 'تبعيد خاطف من العمق', 'Snap Zoom Out', 'elastic-3d', 'انطلاق من حجم ضخم ليستقر في قلب الشاشة'],
  ['whip-pan-rtl', 'سحب كاميرا خاطف لليسار', 'Whip Pan Left', 'elastic-3d', 'حركة كاميرا سريعة جداً مع تمويه حركي (Motion Blur)'],
  ['whip-pan-ltr', 'سحب كاميرا خاطف لليمين', 'Whip Pan Right', 'elastic-3d', 'اندفاع جانبي خاطف من اليسار مع تمويه حركي'],
  ['elastic-bounce', 'ارتداد مطاطي حي', 'Elastic Bounce', 'elastic-3d', 'هبوط مع ارتدادات مطاطية متناقصة'],
  ['gravity-drop', 'سقوط الجاذبية الثقيل', 'Gravity Drop', 'elastic-3d', 'سقوط من أعلى الكادر بتسارع الجاذبية وارتطام'],
  ['rise-and-settle', 'صعود واستقرار سينمائي', 'Rise & Settle', 'elastic-3d', 'ارتفاع سلس من الأسفل مع تخفيف أسي'],
  ['squash-and-stretch', 'ضغط وتمدد مطاطي', 'Squash & Stretch', 'elastic-3d', 'تشوه مرن في الارتفاع والعرض عند الظهور'],
  ['flip-3d-x', 'قلب 3D أفقي', 'Flip 3D X-Axis', 'elastic-3d', 'دوران ثلاثي الأبعاد حول المحور الأفقي'],
  ['flip-3d-y', 'قلب 3D عمودي', 'Flip 3D Y-Axis', 'elastic-3d', 'دوران ثلاثي الأبعاد حول المحور العمودي'],
  ['swing-pendulum', 'تأرجح البندول المعلق', 'Swing Pendulum', 'elastic-3d', 'تأرجح فيزيائي متناقص حتى الثبات التام'],
  ['heartbeat-pulse', 'نبضة القلب القوية', 'Heartbeat Pulse', 'elastic-3d', 'نبضتان متتاليتان تحاكيان خفقان القلب'],
  ['impact-slam', 'ارتطام مع اهتزاز كاميرا', 'Impact Camera Shake', 'elastic-3d', 'ضربة ثقيلة مع اهتزاز لحظي قوي في الكادر'],
  ['focus-pull', 'سحب التركيز البؤري', 'Cinema Focus Pull', 'elastic-3d', 'انتقال من ضبابية عدسة قوية إلى حدة تامة'],
  ['kinetic-tilt', 'ميلان حركي ديناميكي', 'Kinetic Tilt', 'elastic-3d', 'دخول بزاوية مائلة مع تكبير متزامن'],
  ['stamp-bounce-3d', 'ختم 3D مرتد', '3D Stamp Bounce', 'elastic-3d', 'نزول عمودي مع ظل 3D يتمدد عند الارتطام'],
  ['accordion-expand', 'تمدد الأكورديون', 'Accordion Expand', 'elastic-3d', 'انفراد أفقي زنبركي من المنتصف'],
  ['card-deal', 'رمي البطاقة السريع', 'Card Deal Snap', 'elastic-3d', 'دخول مائل سريع يشبه رمي بطاقة على طاولة'],
  ['magnet-snap', 'جذب مغناطيسي متسارع', 'Magnet Snap', 'elastic-3d', 'انجذاب سريع نحو المركز مع توقف مغناطيسي'],
  ['shockwave-ring', 'موجة صدمة برتقالية', 'Shockwave Ring', 'elastic-3d', 'حلقة طاقة متسعة تنطلق لحظة ظهور الكلمة'],
  ['kinetic-doors-open', 'انفتاح الأبواب الحركي', 'Kinetic Doors Open', 'elastic-3d', 'شريطا قفل ينفصلان ليكشفا الكلمة بتكبير مفاجئ'],
  ['zoom-through-ghost', 'اختراق الشبح العملاق', 'Zoom Through Ghost', 'elastic-3d', 'نسخة عملاقة مفرغة تقترب وتختفي لتكشف الكلمة'],
  ['spin-blur-lock', 'دوران سريع وقفل', 'Spin Blur Lock', 'elastic-3d', 'دوران كامل سريع مع قفل حاد في المنتصف'],
  ['rubber-snap-pulse', 'شد المطاط المتكرر', 'Rubber Snap', 'elastic-3d', 'شد عرضي متناوب يعطي حيوية مستمرة'],
  ['elevate-shadow-3d', 'ارتفاع بظل سينمائي', 'Elevate 3D Shadow', 'elastic-3d', 'صعود البطاقة مع تمدد الظل الناعم أسفلها'],
  ['flip-flap-clock', 'لوحة المطار الميكانيكية', 'Split-Flap Flip', 'elastic-3d', 'انقلاب ميكانيكي متسارع يشبه لوحات المطارات'],
  ['isometric-extrude-pop', 'انبثاق أيزومتريك مجسم', 'Isometric 3D Pop', 'elastic-3d', 'إمالة هندسية مع عمق 3D متعدد الطبقات'],

  // 5. GLITCH, CYBER & VISUAL FX (24)
  ['chromatic-split', 'انقسام لوني RGB', 'Chromatic RGB Split', 'glitch-fx', 'فصل القنوات اللونية السيان والبرتقالي مع اندماج'],
  ['digital-glitch', 'تشويش رقمي حاد', 'Digital Glitch', 'glitch-fx', 'تقطيع رقمي أفقي واهتزاز شرائح بتردد عالٍ'],
  ['scanline-sweep', 'مسح خطوط التلفاز', 'Scanline Sweep', 'glitch-fx', 'ظهور عبر خطوط مسح ضوئية متحركة'],
  ['pixel-dissolve', 'تجمع البكسلات الرقمية', 'Pixel Assemble', 'glitch-fx', 'تلاشي مربعات رقمية متطايرة لتشكيل الكلمة'],
  ['matrix-rain', 'مطر الشيفرة الخضراء', 'Matrix Code Rain', 'glitch-fx', 'أعمدة أرقام وحروف تتساقط خلف النص المتوهج'],
  ['hologram-flicker', 'إسقاط الهولوجرام', 'Hologram Projection', 'glitch-fx', 'وميض ضوئي مستقبلي مع خطوط أفقية متقطعة'],
  ['extrude-3d-shadow', 'تجسيم 3D متعدد الطبقات', '3D Block Extrude', 'glitch-fx', 'عمق ثلاثي الأبعاد صلب بـ 12 طبقة متدرجة'],
  ['perspective-zoom', 'اقتراب منظوري عميق', 'Perspective Zoom', 'glitch-fx', 'زووم من عمق الفضاء بزاوية درامية'],
  ['glass-blur-reveal', 'كشف اللوح الزجاجي', 'Glassmorphism Card', 'glitch-fx', 'بطاقة زجاجية ضبابية تنزلق مع لمعة ضوئية'],
  ['liquid-wave', 'تموج السائل المرن', 'Liquid Wave', 'glitch-fx', 'تشوه موجي سائل ينساب حتى الاستقرار'],
  ['echo-trail', 'ذيل الصدى المتدرج', 'Echo Trail', 'glitch-fx', 'أثر حركي بأربع طبقات متدرجة الشفافية'],
  ['ghost-duplicate', 'انقسام الشبح المزدوج', 'Ghost Duplicate', 'glitch-fx', 'نسختان متعاكستان تتصادمان وتتحدان في المركز'],
  ['vhs-tracking', 'تشويش شريط VHS', 'VHS Retro Tracking', 'glitch-fx', 'خطوط شريط الفيديو القديم مع ألوان متداخلة'],
  ['cyber-grid', 'شبكة السايبر المتحركة', 'Cyber Grid', 'glitch-fx', 'شبكة منظورية برتقالية تنساب أسفل النص'],
  ['hud-target-lock', 'قفل هدف HUD المستقبلي', 'HUD Target Lock', 'glitch-fx', 'زوايا تصويب ذكية تدور وتنغلق حول الكلمة'],
  ['laser-grid-scan', 'مسح شبكة الليزر', 'Laser Grid Scan', 'glitch-fx', 'خط ليزر يمسح الكلمة ذهاباً وإياباً مع توهج'],
  ['rgb-glitch-slam', 'ضربة غليتش + RGB', 'RGB Glitch Slam', 'glitch-fx', 'ارتطام مع انقسام لوني وتقطيع إطارات سريع'],
  ['particle-burst-orange', 'انفجار شرارات برتقالية', 'Orange Spark Burst', 'glitch-fx', 'تطاير جزيئات برتقالية متوهجة لحظة ظهور الكلمة'],
  ['aurora-glow-shift', 'توهج الشفق المتحرك', 'Aurora Glow Shift', 'glitch-fx', 'هالات ضوئية ملونة تسبح خلف النص'],
  ['radar-sweep-reveal', 'مسح الرادار الدائري', 'Radar Sweep', 'glitch-fx', 'شعاع رادار دوّار يكشف النص مع دوائر قياس'],
  ['strobe-flash-cut', 'وميض الفلاش الإيقاعي', 'Strobe Flash Cut', 'glitch-fx', 'ومضات فلاش حادة متناوبة أبيض وأسود'],
  ['kinetic-halftone-pop', 'نقاط الكوميكس المنبثقة', 'Halftone Comic Pop', 'glitch-fx', 'خلفية نقاط كوميكس مع ظل صلب حاد وانبثاق'],
  ['warp-speed-streaks', 'خطوط السرعة الفائقة', 'Warp Speed Streaks', 'glitch-fx', 'خطوط انطلاق سريعة من العمق تحيط بالكلمة'],
  ['cinema-letterbox-open', 'انفتاح كادر السينما', 'Cinema Letterbox', 'glitch-fx', 'أشرطة سينمائية سوداء تنفتح لتكشف العنوان'],
];

export const MOTION_EFFECTS: MotionEffect[] = RAW_EFFECTS.map(
  ([id, nameAr, nameEn, category, descriptionAr, badge]) => ({
    id,
    nameAr,
    nameEn,
    category,
    descriptionAr,
    badge,
  })
);
