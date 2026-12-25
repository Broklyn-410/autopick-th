import React from 'react';
import { ArrowUp, CarFront } from 'lucide-react';
import { formatThaiDate } from '../lib/format';

export default function Footer({ totalModels, totalProducts, updatedAt, onResetHome }) {
  const formattedDate = formatThaiDate(updatedAt);

  return (
    <footer className="mt-16 border-t border-slate-800 bg-slate-950 text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={onResetHome}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                <CarFront className="h-5 w-5" />
              </div>
              <div className="font-display text-lg font-bold text-white">
                Auto<span className="text-blue-400">Pick</span>{' '}
                <span className="text-xs text-orange-400">TH</span>
              </div>
            </button>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-400">
              รวมของแต่งและอุปกรณ์เสริมรถยนต์แยกตามรุ่น ({totalModels} รุ่น ·{' '}
              {totalProducts.toLocaleString('th-TH')} รายการ)
              {formattedDate ? ` · อัปเดต ${formattedDate}` : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-blue-500 hover:text-white"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>กลับขึ้นด้านบน</span>
          </button>
        </div>

        <div className="mt-8 border-t border-slate-800/80 pt-5 text-[11px] leading-relaxed text-slate-500">
          หมายเหตุ: เว็บไซต์นี้เป็นแหล่งรวบรวมและแนะนำสินค้า (Affiliate)
          ราคาและสต็อกสินค้าอาจเปลี่ยนแปลงตามโปรโมชั่นของร้านค้าปลายทาง
          กรุณาตรวจสอบรายละเอียดล่าสุดที่หน้าร้านค้าก่อนทำการสั่งซื้อ
        </div>
      </div>
    </footer>
  );
}
