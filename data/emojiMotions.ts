export type EmojiPlacement = 'replace' | 'above' | 'around';

export interface EmojiMotionStyle {
  id: string;
  nameAr: string;
  nameEn: string;
  placement: EmojiPlacement;
}

export const QUICK_EMOJIS = [
  '🔥', '✨', '🚀', '⚡', '👑', '💎', '❤️', '🎯', '💡', '🌟',
  '🎬', '🎨', '🦋', '🌙', '☀️', '🏆', '💥', '🎵', '🎭', '🍀',
  '💫', '🦅', '🌊', '❄️', '🔔', '📌', '🎉', '👁️', '🧠', '⚙️',
];

type RawEmojiMotion = [string, string, string, EmojiPlacement];

const RAW_EMOJI_MOTIONS: RawEmojiMotion[] = [
  // 1. REPLACE LETTER (18)
  ['replace-pop', 'استبدال + انبثاق زنبركي', 'Replace Spring Pop', 'replace'],
  ['replace-bounce', 'استبدال + ارتداد مطاطي', 'Replace Elastic Bounce', 'replace'],
  ['replace-spin-360', 'استبدال + دوران 360°', 'Replace Spin 360', 'replace'],
  ['replace-rocket-up', 'استبدال + صعود صاروخي', 'Replace Rocket Up', 'replace'],
  ['replace-drop-slam', 'استبدال + سقوط قوي', 'Replace Drop Slam', 'replace'],
  ['replace-heartbeat', 'استبدال + نبض قلب', 'Replace Heartbeat', 'replace'],
  ['replace-swing', 'استبدال + تأرجح بندول', 'Replace Pendulum Swing', 'replace'],
  ['replace-rubber-stretch', 'استبدال + تمدد مطاطي', 'Replace Rubber Stretch', 'replace'],
  ['replace-flip-x', 'استبدال + قلب أفقي 3D', 'Replace Flip X', 'replace'],
  ['replace-flip-y', 'استبدال + قلب عمودي 3D', 'Replace Flip Y', 'replace'],
  ['replace-wiggle-shake', 'استبدال + اهتزاز طاقة', 'Replace Energy Shake', 'replace'],
  ['replace-zoom-burst', 'استبدال + تقريب خاطف', 'Replace Zoom Burst', 'replace'],
  ['replace-glow-pulse', 'استبدال + هالة متوهجة', 'Replace Glow Pulse', 'replace'],
  ['replace-slide-rtl', 'استبدال + انزلاق من اليمين', 'Replace Slide RTL', 'replace'],
  ['replace-slide-ltr', 'استبدال + انزلاق من اليسار', 'Replace Slide LTR', 'replace'],
  ['replace-spiral-in', 'استبدال + دخول حلزوني', 'Replace Spiral In', 'replace'],
  ['replace-glitch-flash', 'استبدال + وميض غليتش', 'Replace Glitch Flash', 'replace'],
  ['replace-float-wave', 'استبدال + طفو موجي', 'Replace Float Wave', 'replace'],

  // 2. ABOVE LETTER (18)
  ['above-crown-drop', 'تاج يسقط فوق الحرف', 'Crown Drop Above', 'above'],
  ['above-float-bob', 'طفو ناعم فوق الحرف', 'Float Above', 'above'],
  ['above-pop-sparkle', 'انبثاق لامع فوق الحرف', 'Sparkle Pop Above', 'above'],
  ['above-orbit-circle', 'دوران دائري فوق الحرف', 'Orbit Above', 'above'],
  ['above-rocket-launch', 'انطلاق للأعلى من الحرف', 'Launch Up Above', 'above'],
  ['above-rain-fall', 'نزول مطري على الحرف', 'Rain Drop Above', 'above'],
  ['above-bounce-tap', 'نطّ متكرر فوق الحرف', 'Bounce Tap Above', 'above'],
  ['above-spin-halo', 'دوران هالة فوق الحرف', 'Spin Halo Above', 'above'],
  ['above-tilt-wink', 'إمالة لطيفة فوق الحرف', 'Tilt Wink Above', 'above'],
  ['above-zoom-in', 'تكبير من العمق فوق الحرف', 'Zoom In Above', 'above'],
  ['above-fire-flicker', 'اشتعال متوهج فوق الحرف', 'Fire Flicker Above', 'above'],
  ['above-pendulum', 'تأرجح معلق فوق الحرف', 'Pendulum Above', 'above'],
  ['above-slide-down', 'انزلاق هادئ فوق الحرف', 'Slide Down Above', 'above'],
  ['above-shockwave', 'موجة صدمة فوق الحرف', 'Shockwave Above', 'above'],
  ['above-heartbeat', 'خفقان فوق الحرف', 'Heartbeat Above', 'above'],
  ['above-flip-3d', 'قلب 3D فوق الحرف', 'Flip 3D Above', 'above'],
  ['above-rubber-hop', 'قفزة مرنة فوق الحرف', 'Rubber Hop Above', 'above'],
  ['above-trail-echo', 'صدى متدرج فوق الحرف', 'Trail Echo Above', 'above'],

  // 3. AROUND / ORBIT / BURST ON LETTER (18)
  ['orbit-around-letter', 'مدار يدور حول الحرف', 'Orbit Around Letter', 'around'],
  ['burst-3-copies', 'انفجار 3 نسخ من الحرف', '3x Burst Around', 'around'],
  ['fountain-spray', 'نافورة تتطاير من الحرف', 'Fountain Spray', 'around'],
  ['double-flank', 'توأم يحيط بالحرف', 'Double Flank', 'around'],
  ['diagonal-fly-by', 'مرور قطري سريع', 'Diagonal Fly-By', 'around'],
  ['underline-ride', 'تزلج أسفل الحرف', 'Underline Ride', 'around'],
  ['sticker-badge-pop', 'شارة ملصق على زاوية الحرف', 'Corner Sticker Badge', 'around'],
  ['trail-comet', 'مذنب بذيل ضوئي حول الحرف', 'Comet Trail', 'around'],
  ['mirror-twin', 'انعكاس متناظر أعلى وأسفل', 'Mirror Twin', 'around'],
  ['spiral-galaxy', 'مجرة تدور حول الحرف', 'Spiral Galaxy', 'around'],
  ['zigzag-zip', 'حركة متعرجة حول الحرف', 'Zigzag Zip', 'around'],
  ['radar-ping', 'نبضة رادار من مركز الحرف', 'Radar Ping', 'around'],
  ['confetti-mini-pop', 'تطاير احتفالي من الحرف', 'Mini Confetti Pop', 'around'],
  ['prism-shadow', 'ظلال ملونة حول الحرف', 'Prism Echoes', 'around'],
  ['magnet-snap-in', 'انجذاب مغناطيسي للحرف', 'Magnet Snap In', 'around'],
  ['curtain-peek', 'إطلالة من خلف الحرف', 'Peek Behind Letter', 'around'],
  ['spring-launch', 'قفزة زنبركية جانبية', 'Side Spring Launch', 'around'],
  ['stomp-vibrate', 'ارتطام واهتزاز حول الحرف', 'Stomp Vibrate', 'around'],
];

export const EMOJI_MOTIONS: EmojiMotionStyle[] = RAW_EMOJI_MOTIONS.map(
  ([id, nameAr, nameEn, placement]) => ({ id, nameAr, nameEn, placement })
);
