export type SfxCategory = 'all' | 'woosh' | 'riser' | 'impact' | 'glitch' | 'ui' | 'chime' | 'other';

export interface SfxEntry {
  id: string;
  name: string;
  filename: string;
  sizeKb: number;
  category: Exclude<SfxCategory, 'all'>;
}

export const SFX_CATEGORIES: { id: SfxCategory; labelAr: string }[] = [
  { id: 'all', labelAr: 'الكل (50)' },
  { id: 'woosh', labelAr: 'ووش وانتقالات' },
  { id: 'riser', labelAr: 'صعود (Riser)' },
  { id: 'impact', labelAr: 'ضربات (Hit)' },
  { id: 'glitch', labelAr: 'غليتش وتقني' },
  { id: 'ui', labelAr: 'نقرات وكتابة' },
  { id: 'chime', labelAr: 'أجراس وتنبيهات' },
  { id: 'other', labelAr: 'أخرى' },
];

export const SFX_CATALOG: SfxEntry[] = [
  {
    "id": "beep-mp3",
    "name": "Beep",
    "filename": "Beep.MP3",
    "sizeKb": 20.3,
    "category": "chime"
  },
  {
    "id": "camera-shutter-mp3",
    "name": "Camera Shutter",
    "filename": "Camera Shutter.MP3",
    "sizeKb": 9.8,
    "category": "ui"
  },
  {
    "id": "click-mp3",
    "name": "Click",
    "filename": "Click.MP3",
    "sizeKb": 10.5,
    "category": "ui"
  },
  {
    "id": "click2-mp3",
    "name": "Click2",
    "filename": "Click2.MP3",
    "sizeKb": 9.2,
    "category": "ui"
  },
  {
    "id": "deep-woosh-mp3",
    "name": "Deep Woosh",
    "filename": "Deep Woosh.MP3",
    "sizeKb": 41.7,
    "category": "woosh"
  },
  {
    "id": "depp-woosh2-mp3",
    "name": "Depp Woosh2",
    "filename": "Depp Woosh2.MP3",
    "sizeKb": 25.2,
    "category": "woosh"
  },
  {
    "id": "digital-bell-mp3",
    "name": "Digital Bell",
    "filename": "Digital Bell.mp3",
    "sizeKb": 34.3,
    "category": "chime"
  },
  {
    "id": "digital-chime-mp3",
    "name": "Digital Chime",
    "filename": "Digital Chime.MP3",
    "sizeKb": 19.6,
    "category": "chime"
  },
  {
    "id": "digital-chime2-mp3",
    "name": "Digital Chime2",
    "filename": "Digital Chime2.MP3",
    "sizeKb": 17.8,
    "category": "chime"
  },
  {
    "id": "digital-chime3-mp3",
    "name": "DIgital Chime3",
    "filename": "DIgital Chime3.MP3",
    "sizeKb": 38,
    "category": "chime"
  },
  {
    "id": "digital-click-mp3",
    "name": "Digital Click",
    "filename": "Digital Click.MP3",
    "sizeKb": 14.7,
    "category": "ui"
  },
  {
    "id": "digital-counting-mp3",
    "name": "Digital Counting",
    "filename": "Digital Counting.MP3",
    "sizeKb": 32.5,
    "category": "other"
  },
  {
    "id": "digital-shutter-mp3",
    "name": "Digital Shutter",
    "filename": "Digital Shutter.MP3",
    "sizeKb": 10.5,
    "category": "ui"
  },
  {
    "id": "ding-mp3",
    "name": "Ding",
    "filename": "Ding.MP3",
    "sizeKb": 25.8,
    "category": "chime"
  },
  {
    "id": "fast-woosh-mp3",
    "name": "Fast Woosh",
    "filename": "Fast Woosh.MP3",
    "sizeKb": 14.7,
    "category": "woosh"
  },
  {
    "id": "flas-whoosh-mp3",
    "name": "Flas Whoosh",
    "filename": "Flas Whoosh.mp3",
    "sizeKb": 74.5,
    "category": "woosh"
  },
  {
    "id": "game-points-mp3",
    "name": "Game Points ",
    "filename": "Game Points .mp3",
    "sizeKb": 266.1,
    "category": "chime"
  },
  {
    "id": "gear-mp3",
    "name": "Gear",
    "filename": "Gear.MP3",
    "sizeKb": 25.2,
    "category": "other"
  },
  {
    "id": "gear2-mp3",
    "name": "Gear2",
    "filename": "Gear2.MP3",
    "sizeKb": 98.6,
    "category": "other"
  },
  {
    "id": "glitch-mp3",
    "name": "Glitch",
    "filename": "Glitch.MP3",
    "sizeKb": 16.6,
    "category": "glitch"
  },
  {
    "id": "glitch2-mp3",
    "name": "Glitch2",
    "filename": "Glitch2.MP3",
    "sizeKb": 30,
    "category": "glitch"
  },
  {
    "id": "glitch3-mp3",
    "name": "Glitch3",
    "filename": "Glitch3.MP3",
    "sizeKb": 14.7,
    "category": "glitch"
  },
  {
    "id": "hacking-mp3",
    "name": "Hacking",
    "filename": "Hacking.mp3",
    "sizeKb": 64.5,
    "category": "glitch"
  },
  {
    "id": "hit-3-mp3",
    "name": "Hit 3",
    "filename": "Hit 3.mp3",
    "sizeKb": 146.3,
    "category": "impact"
  },
  {
    "id": "loop-film-wav",
    "name": "Loop-Film",
    "filename": "Loop-Film.wav",
    "sizeKb": 3204.2,
    "category": "other"
  },
  {
    "id": "marker-mp3",
    "name": "Marker",
    "filename": "Marker.mp3",
    "sizeKb": 25.4,
    "category": "ui"
  },
  {
    "id": "money-mp3",
    "name": "Money",
    "filename": "Money.MP3",
    "sizeKb": 19.6,
    "category": "chime"
  },
  {
    "id": "paper-mp3",
    "name": "Paper",
    "filename": "Paper.MP3",
    "sizeKb": 39.8,
    "category": "ui"
  },
  {
    "id": "paper2-mp3",
    "name": "Paper2",
    "filename": "Paper2.MP3",
    "sizeKb": 18.4,
    "category": "ui"
  },
  {
    "id": "pop-mp3",
    "name": "Pop",
    "filename": "Pop.MP3",
    "sizeKb": 11.1,
    "category": "ui"
  },
  {
    "id": "radio-mp3",
    "name": "Radio",
    "filename": "Radio.mp3",
    "sizeKb": 17,
    "category": "glitch"
  },
  {
    "id": "riser-mp3",
    "name": "Riser",
    "filename": "Riser.MP3",
    "sizeKb": 39.8,
    "category": "riser"
  },
  {
    "id": "riser2-mp3",
    "name": "Riser2",
    "filename": "Riser2.MP3",
    "sizeKb": 69.8,
    "category": "riser"
  },
  {
    "id": "riser3-mp3",
    "name": "Riser3",
    "filename": "Riser3.MP3",
    "sizeKb": 44.1,
    "category": "riser"
  },
  {
    "id": "riser4-mp3",
    "name": "Riser4",
    "filename": "Riser4.MP3",
    "sizeKb": 37.4,
    "category": "riser"
  },
  {
    "id": "shutter3-mp3",
    "name": "Shutter3",
    "filename": "Shutter3.MP3",
    "sizeKb": 16,
    "category": "ui"
  },
  {
    "id": "sound-1-mp3",
    "name": "sound-1",
    "filename": "sound-1.mp3",
    "sizeKb": 19.8,
    "category": "other"
  },
  {
    "id": "sound-10-mp3",
    "name": "sound-10",
    "filename": "sound-10.mp3",
    "sizeKb": 43.6,
    "category": "other"
  },
  {
    "id": "sound-12-mp3",
    "name": "sound-12",
    "filename": "sound-12.mp3",
    "sizeKb": 19.8,
    "category": "other"
  },
  {
    "id": "sound-13-mp3",
    "name": "sound-13",
    "filename": "sound-13.mp3",
    "sizeKb": 19.8,
    "category": "other"
  },
  {
    "id": "sound-14-mp3",
    "name": "sound-14",
    "filename": "sound-14.mp3",
    "sizeKb": 19.8,
    "category": "other"
  },
  {
    "id": "sound-2-mp3",
    "name": "sound-2",
    "filename": "sound-2.mp3",
    "sizeKb": 19.8,
    "category": "other"
  },
  {
    "id": "sound-3-mp3",
    "name": "sound-3",
    "filename": "sound-3.mp3",
    "sizeKb": 17.9,
    "category": "other"
  },
  {
    "id": "sound-5-mp3",
    "name": "sound-5",
    "filename": "sound-5.mp3",
    "sizeKb": 31.4,
    "category": "other"
  },
  {
    "id": "sound-6-mp3",
    "name": "sound-6",
    "filename": "sound-6.mp3",
    "sizeKb": 31.4,
    "category": "other"
  },
  {
    "id": "sound-7-mp3",
    "name": "sound-7",
    "filename": "sound-7.mp3",
    "sizeKb": 46.7,
    "category": "other"
  },
  {
    "id": "sound-8-mp3",
    "name": "sound-8",
    "filename": "sound-8.mp3",
    "sizeKb": 19.8,
    "category": "other"
  },
  {
    "id": "tick-mp3",
    "name": "Tick",
    "filename": "Tick.mp3",
    "sizeKb": 7.3,
    "category": "other"
  },
  {
    "id": "typing-mp3",
    "name": "Typing",
    "filename": "Typing.MP3",
    "sizeKb": 41.1,
    "category": "other"
  },
  {
    "id": "woosh-mp3",
    "name": "Woosh",
    "filename": "Woosh.MP3",
    "sizeKb": 13.5,
    "category": "woosh"
  }
];
