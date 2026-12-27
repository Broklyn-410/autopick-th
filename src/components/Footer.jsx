import React from 'react';
import { ArrowUp } from 'lucide-react';
import { formatThaiDate } from '../lib/format';

export default function Footer({ totalModels, totalProducts, updatedAt, onResetHome }) {
  const formattedDate = formatThaiDate(updatedAt);

  return (
    <footer className="mt-16 border-t border-zinc-800 bg-zinc-950 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={onResetHome}
              className="group flex items-center gap-2.5 text-left"
              aria-label="กลับหน้าแรก AutoSelect TH"
            >
              <img
                src="./brand/logo_as.png"
                alt="AutoSelect TH"
                width={38}
                height={38}
                className="h-9 w-9 shrink-0 rounded-full object-contain ring-1 ring-lime-400/50 transition group-hover:ring-lime-300"
              />
              <div className="font-display text-lg font-bold text-white">
                Auto<span className="text-zinc-200">Select</span>{' '}
                <span className="text-xs font-extrabold text-lime-400">TH</span>
              </div>
            </button>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-zinc-400">
              AutoSelect TH — รวมของแต่งและอุปกรณ์เสริมรถยนต์แยกตามรุ่น ({totalModels} รุ่น ·{' '}
              {totalProducts.toLocaleString('th-TH')} รายการ)
              {formattedDate ? ` · อัปเดต ${formattedDate}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://www.facebook.com/AutoSelectTH"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-blue-400 hover:text-white"
            >
              <span>Facebook</span>
            </a>
            <a
              href="https://www.youtube.com/@AutoSelectTH"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-red-400 hover:text-white"
            >
              <span>YouTube</span>
            </a>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-lime-400/70 hover:text-lime-300"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>กลับขึ้นด้านบน</span>
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-800/80 pt-5 text-[11px] leading-relaxed text-zinc-500">
          หมายเหตุ: เว็บไซต์ AutoSelect TH เป็นแหล่งรวบรวมและแนะนำสินค้า (Affiliate)
          ราคาและสต็อกสินค้าอาจเปลี่ยนแปลงตามโปรโมชั่นของร้านค้าปลายทาง
          กรุณาตรวจสอบรายละเอียดล่าสุดที่หน้าร้านค้าก่อนทำการสั่งซื้อ
        </div>
      </div>
    </footer>
  );
}
