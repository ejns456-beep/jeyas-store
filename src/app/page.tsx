'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import BannerSlider from '@/components/BannerSlider';
import { useStore } from '@/lib/store';
import { FiArrowRight, FiShield, FiHeart, FiTruck, FiSearch, FiMapPin } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

export default function HomePage() {
  const { settings } = useStore();
  const [categories, setCategories] = useState<any[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [trackOrderNo, setTrackOrderNo] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch('/api/categories', { cache: 'no-store' }),
          fetch('/api/products?featured=true', { cache: 'no-store' }),
        ]);

        const catData = await catRes.json();
        const prodData = await prodRes.json();

        if (catData.success) setCategories(catData.data || []);
        if (prodData.success) setFeaturedProducts(prodData.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const categoryIcons: Record<string, string> = {
    'Masala Powders': '🌶️',
    'Pickles': '🥭',
    'Ready to Cook': '🍲',
    'Snacks': '🥨',
    'Rice & Grains': '🌾',
    'Sweets': '🍯',
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Promotional Offer & New Launch Banner Slider */}
      <BannerSlider slides={settings.heroImages || []} />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-amber-600 via-amber-700 to-orange-800 text-white overflow-hidden shadow-xl">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-center lg:text-left">
              <span className="inline-flex items-center gap-2 bg-amber-500/30 border border-amber-300/40 text-amber-100 text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full backdrop-blur-md">
                <span>✨</span> 100% பாரம்பரிய கைவண்ண தயாரிப்பு
              </span>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                {settings.bannerTitle || "Taste of Pure Home-Cooked Goodness"}
              </h1>

              <p className="text-base sm:text-xl text-amber-100 max-w-xl font-normal leading-relaxed">
                {settings.bannerSubtitle || "Traditional homemade masalas, pickles & food crafted with love, pure ingredients and authentic regional flavours."}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
                <Link
                  href="/products"
                  className="bg-white hover:bg-amber-50 text-amber-900 font-extrabold px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 flex items-center gap-2 text-base"
                >
                  Explore All Products
                  <FiArrowRight className="w-5 h-5" />
                </Link>

                <Link
                  href="/products?category=Masala%20Powders"
                  className="bg-amber-800/60 hover:bg-amber-800 border border-amber-400/50 text-white font-bold px-7 py-4 rounded-full backdrop-blur-md transition-all flex items-center gap-2 text-base"
                >
                  Masalas 🌶️
                </Link>
              </div>

              {/* Quick Track Order Widget */}
              <div className="pt-6 border-t border-amber-500/30">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (trackOrderNo.trim()) {
                      window.location.href = `/track/${encodeURIComponent(trackOrderNo.trim())}`;
                    }
                  }}
                  className="flex items-center max-w-md mx-auto lg:mx-0 bg-white/10 backdrop-blur-md p-1.5 rounded-full border border-amber-300/30"
                >
                  <FiMapPin className="ml-3 text-amber-200 w-5 h-5" />
                  <input
                    type="text"
                    value={trackOrderNo}
                    onChange={(e) => setTrackOrderNo(e.target.value)}
                    placeholder="Enter Order # (e.g. JHF-20241124-0001)"
                    className="bg-transparent px-3 py-2 text-sm text-white placeholder-amber-200/70 focus:outline-none flex-1"
                  />
                  <button
                    type="submit"
                    className="bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold px-4 py-2 rounded-full text-xs transition"
                  >
                    Track
                  </button>
                </form>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="relative flex justify-center">
              <div className="w-full max-w-md bg-white/10 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-white/20 shadow-2xl relative">
                <div className="absolute -top-5 -right-5 bg-gradient-to-r from-yellow-400 to-amber-500 text-stone-900 text-xs font-black uppercase px-4 py-2 rounded-full shadow-lg transform rotate-6">
                  🔥 Freshly Ground
                </div>

                <div className="aspect-square bg-gradient-to-tr from-amber-900 to-orange-950 rounded-2xl flex flex-col items-center justify-center text-center p-8 text-white border border-amber-500/30">
                  <span className="text-8xl mb-4 animate-bounce">🍛</span>
                  <h3 className="text-2xl font-black">Jaya&apos;s Homemade</h3>
                  <p className="text-amber-200 text-sm mt-2">
                    மணம் மாறாத தரம்! சுவை மாறாத பாரம்பரியம்!
                  </p>
                  <div className="mt-6 flex gap-3 text-xs font-bold">
                    <span className="bg-white/20 px-3 py-1.5 rounded-full">✨ No Chemicals</span>
                    <span className="bg-white/20 px-3 py-1.5 rounded-full">🌿 100% Natural</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-amber-700 font-extrabold text-xs uppercase tracking-wider block mb-1">
              Popular Categories
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900">
              Explore Our Specialities / பிரிவுகள்
            </h2>
          </div>
          <Link
            href="/products"
            className="text-amber-700 hover:text-amber-800 font-bold text-sm flex items-center gap-1 group"
          >
            View All <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${encodeURIComponent(cat.name)}`}
              className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-lg transition-all text-center flex flex-col items-center group"
            >
              <div className="w-16 h-16 rounded-2xl bg-amber-50 group-hover:bg-amber-100 flex items-center justify-center text-3xl mb-3 transition-colors shadow-inner">
                {categoryIcons[cat.name] || '🥘'}
              </div>
              <h3 className="font-bold text-stone-900 text-sm group-hover:text-amber-700 transition-colors">
                {cat.name}
              </h3>
              {cat.nameTa && (
                <span className="text-[11px] text-stone-500 font-medium">
                  {cat.nameTa}
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-amber-700 font-extrabold text-xs uppercase tracking-wider block mb-1">
              Customer Favorites
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900">
              Featured Masalas & Foods / சிறந்த தயாரிப்புகள்
            </h2>
          </div>
          <Link
            href="/products"
            className="text-amber-700 hover:text-amber-800 font-bold text-sm flex items-center gap-1 group"
          >
            See All Products <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-2xl p-4 border border-stone-200 animate-pulse space-y-4">
                <div className="aspect-square bg-stone-100 rounded-xl" />
                <div className="h-4 bg-stone-100 rounded w-3/4" />
                <div className="h-3 bg-stone-100 rounded w-1/2" />
                <div className="h-8 bg-stone-100 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose Us */}
      <section className="bg-gradient-to-b from-amber-50/50 to-orange-50/50 py-16 border-y border-amber-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-amber-700 font-extrabold text-xs uppercase tracking-wider block mb-1">
              Pure & Authentic
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-stone-900">
              Why Jaya&apos;s Homemade Food?
            </h2>
            <p className="text-stone-600 text-sm sm:text-base mt-2">
              ஒவ்வொரு பாக்கெட்டிலும் அன்னையின் கைவண்ணமும், அன்பான பாரம்பரிய சுவையும்.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-amber-200/60 shadow-sm flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-3xl mb-4">
                🌿
              </div>
              <h3 className="font-bold text-lg text-stone-900 mb-2">100% தூய இயற்கை மசாலா</h3>
              <p className="text-sm text-stone-600">
                எந்தவித வேதிப்பொருட்களோ, நிறமூட்டிகளோ அல்லது பிரிசர்வேட்டிவ்களோ சேர்க்கப்படாமல் தயாரிக்கப்படுகிறது.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-amber-200/60 shadow-sm flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-3xl mb-4">
                🍲
              </div>
              <h3 className="font-bold text-lg text-stone-900 mb-2">பாரம்பரிய முறையில் அரைப்பு</h3>
              <p className="text-sm text-stone-600">
                கைமுறை வறுவல் மற்றும் தரம் பிரித்த வாசனை மசாலாக்கள் கொண்டு தயாரிக்கப்படுவதால் நறுமணமும் சுவையும் கூடும்.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-amber-200/60 shadow-sm flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-3xl mb-4">
                ⚡
              </div>
              <h3 className="font-bold text-lg text-stone-900 mb-2">விரைவான நேரடி டெலிவரி</h3>
              <p className="text-sm text-stone-600">
                ஆர்டர் செய்ததும் புதிதாக பேக் செய்யப்பட்டு உங்கள் வீட்டிற்கே விரைவாக டெலிவரி செய்யப்படுகிறது.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Live Order Tracking CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-amber-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl text-center md:text-left">
            <span className="bg-amber-500 text-stone-900 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
              Live Delivery GPS Tracking
            </span>
            <h2 className="text-2xl sm:text-4xl font-black">
              Track Your Food & Masala Order in Real-Time!
            </h2>
            <p className="text-stone-300 text-sm sm:text-base">
              உங்களுடைய ஆர்டரின் தற்போதைய நிலை மற்றும் டெலிவரி இருப்பிடத்தை நேரலையாக ட்ராக் செய்து கொள்ளலாம்.
            </p>
          </div>

          <Link
            href="/track"
            className="bg-amber-600 hover:bg-amber-500 text-white font-extrabold px-8 py-4 rounded-full shadow-lg transition-all flex items-center gap-2 whitespace-nowrap text-base"
          >
            Track Order Now 📍
          </Link>
        </div>
      </section>
    </div>
  );
}
