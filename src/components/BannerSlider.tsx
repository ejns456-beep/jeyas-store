'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiChevronLeft, FiChevronRight, FiShoppingBag } from 'react-icons/fi';
import { BannerSlide } from '@/lib/store';

export default function BannerSlider({ slides }: { slides: BannerSlide[] }) {
  const validSlides = (slides || []).filter((s) => s && s.mediaUrl && s.mediaUrl.trim() !== '');
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (validSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % validSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [validSlides.length]);

  if (validSlides.length === 0) return null;

  const activeIndex = current % validSlides.length;
  const slide = validSlides[activeIndex];
  const targetHref = slide.productId
    ? `/products/${slide.productId}`
    : slide.linkUrl || '/products';

  const isVideo =
    slide.mediaType === 'video' ||
    slide.mediaUrl.startsWith('data:video/') ||
    /\.(mp4|webm|ogg|mov)(\?|$)/i.test(slide.mediaUrl);

  const prevSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrent((prev) => (prev - 1 + validSlides.length) % validSlides.length);
  };

  const nextSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrent((prev) => (prev + 1) % validSlides.length);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div className="relative rounded-3xl overflow-hidden shadow-xl border border-amber-200 bg-stone-900 group">
        <Link href={targetHref} className="block relative aspect-[16/7] sm:aspect-[21/7] w-full overflow-hidden">
          {isVideo ? (
            <video
              key={slide.mediaUrl}
              src={slide.mediaUrl}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={slide.mediaUrl}
              alt={slide.title || 'Special Offer Banner'}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
          )}

          {/* Subtle gradient overlay if title/subtitle or CTA exists */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex flex-col justify-end p-5 sm:p-10 text-white">
            <div className="max-w-2xl space-y-2">
              {slide.title && (
                <h2 className="text-xl sm:text-3xl lg:text-4xl font-black drop-shadow-md">
                  {slide.title}
                </h2>
              )}
              {slide.subtitle && (
                <p className="text-xs sm:text-base text-amber-100 font-medium drop-shadow">
                  {slide.subtitle}
                </p>
              )}
              <span className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-xs sm:text-sm px-4 py-2 rounded-full shadow-lg mt-2 transition">
                <FiShoppingBag className="w-4 h-4" /> Order Now →
              </span>
            </div>
          </div>
        </Link>

        {/* Left / Right Controls */}
        {validSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 sm:p-3 rounded-full backdrop-blur-sm transition z-10"
              aria-label="Previous Slide"
            >
              <FiChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 sm:p-3 rounded-full backdrop-blur-sm transition z-10"
              aria-label="Next Slide"
            >
              <FiChevronRight className="w-5 h-5" />
            </button>

            {/* Dots */}
            <div className="absolute bottom-3 right-5 flex items-center gap-2 z-10">
              {validSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setCurrent(idx);
                  }}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeIndex ? 'w-6 bg-amber-400' : 'w-2 bg-white/60 hover:bg-white'
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
