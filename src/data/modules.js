/**
 * AutoSelect TH — Strict Folder-Mapped Storefront Modules
 * Each module maps 1-to-1 to its exact folder inside X:\FACEBOOK PROJECT2:
 *   Automotive, EV Gadgets, Camping & Outdoor, Car Care & Detailing,
 *   Smart Car, Road Trip & Emergency, Pickup & 4x4, DIY & Garage,
 *   Pet Travel, Family & Kids, Car Lifestyle
 *
 * ZERO keyword guessing — items appear ONLY in the folder/module they belong to.
 */
export const STORE_MODULES = [
  { id: 'automotive', emoji: '🚘', title: 'Automotive', subtitle: 'เลือกสินค้าตามยี่ห้อและรุ่นรถ', folder: 'Automotive' },
  { id: 'ev-gadgets', emoji: '⚡', title: 'EV Gadgets', subtitle: 'อุปกรณ์รถไฟฟ้า', folder: 'EV Gadgets' },
  { id: 'camping', emoji: '🏕️', title: 'Camping & Outdoor', subtitle: 'อุปกรณ์แคมปิ้ง', folder: 'Camping & Outdoor' },
  { id: 'car-care', emoji: '✨', title: 'Car Care & Detailing', subtitle: 'ดูแลและทำความสะอาดรถ', folder: 'Car Care & Detailing' },
  { id: 'smart-car', emoji: '📱', title: 'Smart Car', subtitle: 'เทคโนโลยีและแกดเจ็ต', folder: 'Smart Car' },
  { id: 'road-trip', emoji: '🛣️', title: 'Road Trip & Emergency', subtitle: 'เดินทางและอุปกรณ์ฉุกเฉิน', folder: 'Road Trip & Emergency' },
  { id: 'pickup-4x4', emoji: '🛻', title: 'Pickup & 4x4', subtitle: 'อุปกรณ์กระบะและออฟโรด', folder: 'Pickup & 4x4' },
  { id: 'diy-garage', emoji: '🛠️', title: 'DIY & Garage', subtitle: 'เครื่องมือช่าง', folder: 'DIY & Garage' },
  { id: 'pet-travel', emoji: '🐾', title: 'Pet Travel', subtitle: 'เดินทางกับสัตว์เลี้ยง', folder: 'Pet Travel' },
  { id: 'family-kids', emoji: '🍼', title: 'Family & Kids', subtitle: 'แม่และเด็ก คาร์ซีท', folder: 'Family & Kids' },
  { id: 'car-lifestyle', emoji: '🧳', title: 'Car Lifestyle', subtitle: 'ของใช้และจัดระเบียบรถ', folder: 'Car Lifestyle' },
];

export function modelMatchesModule(model, mod) {
  if (!mod || !model) return false;
  const modelMod = String(model.module || 'automotive').trim();
  return modelMod === mod.id;
}

export function productMatchesModule(product, modelBySlug, mod) {
  if (!mod || !product) return false;
  const prodMod = String(
    product.module || modelBySlug?.get(product.modelSlug)?.module || 'automotive'
  ).trim();
  return prodMod === mod.id;
}
