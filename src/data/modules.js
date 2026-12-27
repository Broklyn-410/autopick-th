/**
 * AutoSelect TH — Modular Storefront Categories
 * Defines the 11 sidebar modules and smart matching logic against the catalog.
 */
export const STORE_MODULES = [
  {
    id: 'automotive',
    emoji: '🚘',
    title: 'Automotive',
    subtitle: 'เลือกสินค้าตามยี่ห้อและรุ่นรถ',
    matchType: 'all',
  },
  {
    id: 'ev-gadgets',
    emoji: '⚡',
    title: 'EV Gadgets',
    subtitle: 'อุปกรณ์รถไฟฟ้า',
    matchType: 'ev',
    keywords: ['ev', 'ชาร์จ', 'charger', 'tesla', 'byd', 'deepal', 'avatr', 'denza', 'aion', 'geely', 'kia', 'mg im', 'omoda', 'xpeng', 'zeekr', 'riddara'],
  },
  {
    id: 'camping',
    emoji: '🏕️',
    title: 'Camping & Outdoor',
    subtitle: 'อุปกรณ์แคมปิ้ง',
    matchType: 'keyword',
    keywords: ['แคมป์', 'แคมปิ้ง', 'camping', 'เต็นท์', 'เก้าอี้สนาม', 'outdoor', 'โต๊ะพับ'],
  },
  {
    id: 'car-care',
    emoji: '✨',
    title: 'Car Care & Detailing',
    subtitle: 'ดูแลและทำความสะอาดรถ',
    matchType: 'category-or-keyword',
    categories: ['care'],
    keywords: ['เคลือบ', 'ล้างรถ', 'ผ้าไมโครไฟเบอร์', 'ทำความสะอาด', 'ดูดฝุ่น', 'wax', 'detailing'],
  },
  {
    id: 'smart-car',
    emoji: '📱',
    title: 'Smart Car',
    subtitle: 'เทคโนโลยีและแกดเจ็ต',
    matchType: 'category-or-keyword',
    categories: ['screen-film', 'charger'],
    keywords: ['ฟิล์ม', 'หน้าจอ', 'ชาร์จ', 'usb', 'wireless', 'กล้อง', 'มือถือ', 'carplay'],
  },
  {
    id: 'road-trip',
    emoji: '🛣️',
    title: 'Road Trip & Emergency',
    subtitle: 'เดินทางและอุปกรณ์ฉุกเฉิน',
    matchType: 'keyword',
    keywords: ['ฉุกเฉิน', 'ปั๊มลม', 'จั๊มสตาร์ท', 'สายพ่วง', 'ไฟฉาย', 'เติมลม', 'ปฐมพยาบาล'],
  },
  {
    id: 'pickup-4x4',
    emoji: '🛻',
    title: 'Pickup & 4x4',
    subtitle: 'อุปกรณ์กระบะและออฟโรด',
    matchType: 'pickup',
    categories: ['exterior'],
    keywords: ['ranger', 'raptor', 'd-max', 'dmax', 'triton', 'hilux', 'travo', 'riddara', 'pickup', 'กระบะ'],
  },
  {
    id: 'diy-garage',
    emoji: '🛠️',
    title: 'DIY & Garage',
    subtitle: 'เครื่องมือช่าง',
    matchType: 'keyword',
    keywords: ['เครื่องมือ', 'ประแจ', 'ไขควง', 'บล็อก', 'ซ่อม', 'diy', 'คีม', 'ช่าง'],
  },
  {
    id: 'pet-travel',
    emoji: '🐾',
    title: 'Pet Travel',
    subtitle: 'เดินทางกับสัตว์เลี้ยง',
    matchType: 'keyword',
    keywords: ['สัตว์เลี้ยง', 'หมา', 'แมว', 'สุนัข', 'pet', 'คอก'],
  },
  {
    id: 'family-kids',
    emoji: '🍼',
    title: 'Family & Kids',
    subtitle: 'แม่และเด็ก คาร์ซีท',
    matchType: 'keyword',
    keywords: ['คาร์ซีท', 'เด็ก', 'แม่และเด็ก', 'ทารก', 'baby', 'carseat', 'เบาะเด็ก'],
  },
  {
    id: 'car-lifestyle',
    emoji: '🧳',
    title: 'Car Lifestyle',
    subtitle: 'ของใช้และจัดระเบียบรถ',
    matchType: 'category-or-keyword',
    categories: ['organizer', 'floor-mat', 'sunshade', 'key-case', 'accessories'],
    keywords: ['พรม', 'ถาด', 'กล่องเก็บของ', 'คอนโซล', 'ม่านบังแดด', 'เคสกุญแจ', 'จัดระเบียบ'],
  },
];

export function modelMatchesModule(model, mod) {
  if (!mod || mod.matchType === 'all') return true;
  const cat = String(model?.category || '').toLowerCase();
  const hay = `${model?.name || ''} ${model?.brand || ''} ${model?.slug || ''} ${cat}`.toLowerCase();

  if (mod.matchType === 'ev') {
    return cat.includes('ev') && !cat.includes('hev');
  }
  if (mod.matchType === 'pickup') {
    return cat.includes('pickup') || (mod.keywords || []).some((k) => hay.includes(k));
  }
  return false;
}

export function productMatchesModule(product, modelBySlug, mod) {
  if (!mod || mod.matchType === 'all') return true;
  const model = modelBySlug?.get(product.modelSlug);
  const modelCat = String(model?.category || '').toLowerCase();

  if (mod.matchType === 'ev') {
    return (
      (modelCat.includes('ev') && !modelCat.includes('hev')) ||
      product.category === 'charger'
    );
  }

  if (mod.matchType === 'pickup') {
    if (modelCat.includes('pickup')) return true;
    const hay = `${product.title} ${product.modelName}`.toLowerCase();
    return (mod.keywords || []).some((k) => hay.includes(k));
  }

  if (mod.categories && mod.categories.includes(product.category)) {
    return true;
  }

  if (mod.keywords && mod.keywords.length > 0) {
    const hay = [
      product.title,
      product.modelName,
      product.categoryLabel || '',
      ...(product.tags || []),
    ]
      .join(' ')
      .toLowerCase();
    return mod.keywords.some((k) => hay.includes(k));
  }

  return false;
}
