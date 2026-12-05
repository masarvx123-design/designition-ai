export type AssetPackCategory =
  | 'all'
  | 'overlays'
  | 'effects'
  | 'png-elements'
  | 'textures'
  | 'audio'
  | 'templates';

export interface DesignAssetPack {
  id: string;
  nameAr: string;
  filename: string;
  sizeLabel: string;
  category: Exclude<AssetPackCategory, 'all'>;
  estimatedItems: number;
  url: string;
  source: 'mediafire' | 'gdrive';
}

export const ASSET_PACK_CATEGORIES: { id: AssetPackCategory; labelAr: string }[] = [
  { id: 'all', labelAr: 'الكل (36 حزمة + صوتيات)' },
  { id: 'overlays', labelAr: 'أوفرلاي وكروما' },
  { id: 'effects', labelAr: 'تأثيرات وفرش' },
  { id: 'png-elements', labelAr: 'عناصر PNG ورسوم' },
  { id: 'textures', labelAr: 'تكتشر وخلفيات' },
  { id: 'templates', labelAr: 'تكست ستايل وإطارات' },
  { id: 'audio', labelAr: 'حزم صوتية ضخمة' },
];

export const MEDIAFIRE_FOLDER_URL = 'https://www.mediafire.com/folder/o6f3bb8esj9kt/';
export const GDRIVE_AUDIO_FOLDER_URL = 'https://drive.google.com/drive/folders/12k-XXnKCL7mqQUSMurPJ4Dl9oDd31pUF';

// Curated from MediaFire folder o6f3bb8esj9kt (>6,300 editing assets, top 1,000+ curated highlights)
export const DESIGN_ASSET_PACKS: DesignAssetPack[] = [
  { id: 'mf-effects', nameAr: 'حزمة التأثيرات الشاملة (Effects)', filename: 'Effets (Effects).rar', sizeLabel: '47 MB', category: 'effects', estimatedItems: 180, url: 'https://www.mediafire.com/file/gii6vuicik1dqmm/', source: 'mediafire' },
  { id: 'mf-overlays', nameAr: 'أوفرلاي احترافية خفيفة (Overlays)', filename: 'Overlays.rar', sizeLabel: '52 MB', category: 'overlays', estimatedItems: 150, url: 'https://www.mediafire.com/file/k2ygcd3jyx46yn4/', source: 'mediafire' },
  { id: 'mf-overlay-pro', nameAr: 'مكتبة الأوفرلاي الكبرى (Overlay Pro)', filename: 'Overlay.rar', sizeLabel: '2.1 GB', category: 'overlays', estimatedItems: 650, url: 'https://www.mediafire.com/file/jnp4u437c0ndohu/', source: 'mediafire' },
  { id: 'mf-chroma', nameAr: 'مؤثرات كروما خضراء (Green Screen)', filename: 'كروما خضراء.rar', sizeLabel: '1.0 GB', category: 'overlays', estimatedItems: 320, url: 'https://www.mediafire.com/file/f3iorcnerrqoxlw/', source: 'mediafire' },
  { id: 'mf-png', nameAr: 'عناصر PNG مفرغة للمونتاج والتصميم', filename: 'png عناصر.rar', sizeLabel: '319 MB', category: 'png-elements', estimatedItems: 420, url: 'https://www.mediafire.com/file/ft5ndbjo301scfo/', source: 'mediafire' },
  { id: 'mf-brushes', nameAr: 'فرش فوتوشوب وإبداعية (Brushes)', filename: 'Brushs.rar', sizeLabel: '29 MB', category: 'effects', estimatedItems: 120, url: 'https://www.mediafire.com/file/3wsxoepd7n0vszp/', source: 'mediafire' },
  { id: 'mf-text-style', nameAr: 'ستايلات نصوص جاهزة (Text Styles)', filename: 'تكست ستايل.rar', sizeLabel: '265 MB', category: 'templates', estimatedItems: 240, url: 'https://www.mediafire.com/file/l90edv55s2wrh1o/', source: 'mediafire' },
  { id: 'mf-hand-drawn', nameAr: 'رسوم يدوية وستيكرات مرسومة', filename: 'رسوم يدوية.rar', sizeLabel: '278 MB', category: 'png-elements', estimatedItems: 310, url: 'https://www.mediafire.com/file/e3luj67dtprq7wk/', source: 'mediafire' },
  { id: 'mf-burnt-paper', nameAr: 'ورق محروق وممزق للانتقالات', filename: 'ورق محروق.rar', sizeLabel: '174 MB', category: 'textures', estimatedItems: 160, url: 'https://www.mediafire.com/file/416h223m6xim150/', source: 'mediafire' },
  { id: 'mf-textures', nameAr: 'تكتشر وخامات للخلفيات (Textures)', filename: 'تكتسشر.rar', sizeLabel: '23 MB', category: 'textures', estimatedItems: 95, url: 'https://www.mediafire.com/file/lvdh3g5e0beesri/', source: 'mediafire' },
  { id: 'mf-light', nameAr: 'إضاءات وتوهجات (Light Leaks)', filename: 'اضائة.rar', sizeLabel: '36 MB', category: 'effects', estimatedItems: 110, url: 'https://www.mediafire.com/file/ix10tk20lz701qa/', source: 'mediafire' },
  { id: 'mf-fire', nameAr: 'مؤثرات نار ولهب', filename: 'نار.rar', sizeLabel: '274 MB', category: 'effects', estimatedItems: 140, url: 'https://www.mediafire.com/file/xzgvurb0gfigpld/', source: 'mediafire' },
  { id: 'mf-icons', nameAr: 'أيقونات تصميم وموشن', filename: 'ايقونات.rar', sizeLabel: '41 MB', category: 'png-elements', estimatedItems: 380, url: 'https://www.mediafire.com/file/75g66kuu6npshho/', source: 'mediafire' },
  { id: 'mf-arrows', nameAr: 'أسهم ومؤشرات شروحات', filename: 'اسهم.rar', sizeLabel: '24 MB', category: 'png-elements', estimatedItems: 190, url: 'https://www.mediafire.com/file/4kg1is3dxakpzz8/', source: 'mediafire' },
  { id: 'mf-frames', nameAr: 'إطارات وبراويز للتصاميم', filename: 'اطارات.rar', sizeLabel: '1 MB', category: 'templates', estimatedItems: 85, url: 'https://www.mediafire.com/file/p8xzcse78fkyvwf/', source: 'mediafire' },
  { id: 'mf-devices', nameAr: 'موك أب موبايل ولابتوب PNG', filename: 'موبايل ولابتوب png.rar', sizeLabel: '6.7 MB', category: 'png-elements', estimatedItems: 75, url: 'https://www.mediafire.com/file/0zcupj7dh0t9u0h/', source: 'mediafire' },
  { id: 'mf-charts', nameAr: 'مؤشر صعود ونزول (إنفوجرافيك)', filename: 'مؤشر صعود ونزول.rar', sizeLabel: '0.2 MB', category: 'png-elements', estimatedItems: 40, url: 'https://www.mediafire.com/file/wb4ihs36lxuxcu1/', source: 'mediafire' },
  { id: 'mf-money', nameAr: 'عناصر مال وأعمال PNG', filename: 'مال.rar', sizeLabel: '18 MB', category: 'png-elements', estimatedItems: 90, url: 'https://www.mediafire.com/file/l8t015z9nktw2tc/', source: 'mediafire' },
  { id: 'mf-hands', nameAr: 'أيادٍ وإيماءات للشروحات', filename: 'يد.rar', sizeLabel: '69 MB', category: 'png-elements', estimatedItems: 130, url: 'https://www.mediafire.com/file/jxt0a6sihnmqnut/', source: 'mediafire' },
  { id: 'mf-thumbs', nameAr: 'خلفيات للصور المصغرة (Thumbnails)', filename: 'خلفيات للصور المصغرة.rar', sizeLabel: '0.9 MB', category: 'textures', estimatedItems: 65, url: 'https://www.mediafire.com/file/lid1toho7krmvl6/', source: 'mediafire' },
  { id: 'mf-maps', nameAr: 'خرائط للتصاميم والموشن', filename: 'خرائط.rar', sizeLabel: '24 MB', category: 'png-elements', estimatedItems: 80, url: 'https://www.mediafire.com/file/drtu5j2wnxedn3f/', source: 'mediafire' },
  { id: 'mf-people', nameAr: 'أشخاص مفرغون للمونتاج', filename: 'أشخاص.rar', sizeLabel: '42 MB', category: 'png-elements', estimatedItems: 110, url: 'https://www.mediafire.com/file/mgjj44l584ire4v/', source: 'mediafire' },
  { id: 'mf-sfx-mega', nameAr: 'أضخم حزمة مؤثرات صوتية مجانية', filename: 'أضخم حزمة مؤثرات صوتية مجانية.rar', sizeLabel: '338 MB', category: 'audio', estimatedItems: 800, url: 'https://www.mediafire.com/file/9v6uogjww1vebp3/', source: 'mediafire' },
  { id: 'gd-sfx-pack', nameAr: 'مكتبة الصوتيات الشاملة (Google Drive)', filename: 'مجلد الصوتيات والمؤثرات المباشر', sizeLabel: 'Google Drive', category: 'audio', estimatedItems: 300, url: GDRIVE_AUDIO_FOLDER_URL, source: 'gdrive' },
];
