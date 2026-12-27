import React from 'react';
import { ExternalLink, Play, Radio, ShieldCheck, Sparkles, Video } from 'lucide-react';

const FACEBOOK_URL = 'https://www.facebook.com/AutoSelectTH';
const YOUTUBE_URL = 'https://www.youtube.com/@AutoSelectTH';
const FACEBOOK_EMBED_URL =
  'https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2FAutoSelectTH&tabs=timeline&width=500&height=340&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=true';

export default function SocialShowcase() {
  return (
    <section
      id="community"
      className="relative overflow-hidden border-t border-zinc-800 bg-zinc-950 py-14 text-white sm:py-16"
    >
      {/* Subtle automotive carbon grid & lime glow matching Hero */}
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-lime-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-zinc-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3.5 py-1.5 text-xs font-semibold text-lime-200">
            <Radio className="h-3.5 w-3.5 text-lime-400" />
            <span>AutoSelect TH Official Channels</span>
          </div>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
            ติดตามผลงาน{' '}
            <span className="text-lime-400">Facebook &amp; YouTube</span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base">
            รวมรีวิวของแต่งตรงรุ่น โปรโมชันเด็ดประจำวัน และคลิปแนะนำอุปกรณ์เสริมสำหรับรถ EV, ไฮบริด และกระบะ
          </p>
        </div>

        {/* Two Balanced Showcase Cards */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Facebook Page Card */}
          <div className="flex flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-2xl shadow-black/40 backdrop-blur sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="./brand/logo_as.png"
                  alt="AutoSelect TH Facebook"
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0 rounded-full object-contain ring-1 ring-lime-400/50"
                />
                <div>
                  <div className="flex items-center gap-1.5 font-display text-base font-bold text-white sm:text-lg">
                    <span>AutoSelect TH</span>
                    <ShieldCheck className="h-4 w-4 text-lime-400" />
                  </div>
                  <div className="text-xs text-zinc-400">facebook.com/AutoSelectTH</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3 py-1 text-[11px] font-semibold text-blue-300 ring-1 ring-blue-400/30">
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.026 4.388 11.02 10.125 11.927v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.093 24 18.099 24 12.073Z" />
                </svg>
                <span>Facebook</span>
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              อัปเดตโพสต์แนะนำของแต่งรถแยกตามรุ่น โปรโมชัน Payday / Double Day และลิงก์ร้านค้าคัดพิเศษทุกวัน
            </p>

            {/* Live Facebook Page Plugin Embed */}
            <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
              <iframe
                title="AutoSelect TH Facebook Page"
                src={FACEBOOK_EMBED_URL}
                width="100%"
                height="340"
                style={{ border: 'none', overflow: 'hidden', display: 'block' }}
                scrolling="no"
                frameBorder="0"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                loading="lazy"
              />
            </div>

            <div className="mt-4 pt-1">
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1877F2] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/30 transition hover:bg-blue-500 active:scale-[0.99]"
              >
                <span>ไปที่เพจ Facebook AutoSelect TH</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* YouTube Channel Card */}
          <div className="flex flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-2xl shadow-black/40 backdrop-blur sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="./brand/logo_as.png"
                  alt="AutoSelect TH YouTube"
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0 rounded-full object-contain ring-1 ring-lime-400/50"
                />
                <div>
                  <div className="flex items-center gap-1.5 font-display text-base font-bold text-white sm:text-lg">
                    <span>AutoSelect TH</span>
                    <Video className="h-4 w-4 text-red-400" />
                  </div>
                  <div className="text-xs text-zinc-400">youtube.com/@AutoSelectTH</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-1 text-[11px] font-semibold text-red-300 ring-1 ring-red-400/30">
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
                </svg>
                <span>YouTube</span>
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              รับชมคลิปรีวิว แกะกล่องของแต่งรถจริง เปรียบเทียบก่อนตัดสินใจซื้อ และแนะนำไอเทมน่าใช้แต่ละรุ่น
            </p>

            {/* Branded YouTube Channel Preview Card */}
            <a
              href={YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative mt-4 flex h-[340px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 transition hover:border-lime-400/50"
            >
              <img
                src="./brand/og-autoselect.png"
                alt="AutoSelect TH YouTube Channel"
                loading="lazy"
                className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/35 to-transparent" />

              {/* Center Play Button */}
              <div className="absolute flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-white shadow-2xl shadow-red-600/40 ring-4 ring-white/15 transition-transform duration-300 group-hover:scale-110">
                <Play className="ml-1 h-7 w-7 fill-white" />
              </div>

              {/* Bottom Highlight Chips */}
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-950/85 px-3 py-1 text-[11px] font-medium text-zinc-200 ring-1 ring-white/10 backdrop-blur-sm">
                  <Sparkles className="h-3 w-3 text-lime-400" />
                  <span>รีวิวของแต่งตรงรุ่น</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-950/85 px-3 py-1 text-[11px] font-medium text-zinc-200 ring-1 ring-white/10 backdrop-blur-sm">
                  <Play className="h-3 w-3 text-red-400" />
                  <span>Shorts &amp; วิดีโอเต็ม</span>
                </span>
              </div>
            </a>

            <div className="mt-4 pt-1">
              <a
                href={YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/30 transition hover:bg-red-500 active:scale-[0.99]"
              >
                <span>เปิดช่อง YouTube @AutoSelectTH</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
