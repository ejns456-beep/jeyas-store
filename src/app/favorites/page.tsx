'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import ProductCard from '@/components/ProductCard';
import { FiHeart, FiArrowLeft, FiShoppingBag } from 'react-icons/fi';

export default function FavoritesPage() {
  const { favorites } = useStore();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        if (data.success && data.data) {
          // Filter products in favorites list
          const favProducts = data.data.filter((p: any) => favorites.includes(p.id));
          setProducts(favProducts);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [favorites]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <Link href="/products" className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-amber-700 mb-2">
          <FiArrowLeft /> Back to Products
        </Link>
        <h1 className="text-3xl font-black text-stone-900 tracking-tight flex items-center gap-3">
          <FiHeart className="text-red-500 fill-red-500" /> My Favorites ({favorites.length})
        </h1>
        <p className="text-stone-500 text-sm mt-1">
          விருப்பப்பட்ட மசாலாக்கள் மற்றும் உணவுகள் பட்டியல்.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-white rounded-2xl p-4 border border-stone-200 animate-pulse space-y-4">
              <div className="aspect-square bg-stone-100 rounded-xl" />
              <div className="h-4 bg-stone-100 rounded w-3/4" />
              <div className="h-8 bg-stone-100 rounded" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-16 text-center max-w-xl mx-auto">
          <span className="text-7xl block mb-4">❤️</span>
          <h2 className="text-xl font-bold text-stone-900 mb-2">No Favorites Yet</h2>
          <p className="text-stone-500 text-sm mb-6">
            Click the heart icon on any product to save it here for quick re-ordering.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-8 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-full transition"
          >
            <FiShoppingBag /> Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
