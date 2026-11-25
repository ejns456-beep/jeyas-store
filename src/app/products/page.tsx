'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { FiSearch, FiFilter, FiSliders } from 'react-icons/fi';

function ProductsContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category') || '';

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch('/api/categories', { cache: 'no-store' }),
          fetch(`/api/products${selectedCategory ? `?categoryId=${encodeURIComponent(selectedCategory)}` : ''}`, { cache: 'no-store' }),
        ]);
        const catData = await catRes.json();
        const prodData = await prodRes.json();

        if (catData.success) setCategories(catData.data || []);
        if (prodData.success) setProducts(prodData.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [selectedCategory]);

  // Filter & sort
  let filtered = products.filter((p) => {
    if (selectedCategory) {
      const matchCat =
        p.categoryName === selectedCategory ||
        p.categoryId === selectedCategory ||
        (categories.find((c) => c.name === selectedCategory)?.id === p.categoryId);
      if (!matchCat) return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q) || (p.nameTa && p.nameTa.toLowerCase().includes(q));
      const matchDesc = p.description && p.description.toLowerCase().includes(q);
      return matchName || matchDesc;
    }
    return true;
  });

  if (sortBy === 'price-low') {
    filtered.sort((a, b) => {
      const pa = a.variants?.[0]?.offerPrice || a.variants?.[0]?.price || 0;
      const pb = b.variants?.[0]?.offerPrice || b.variants?.[0]?.price || 0;
      return pa - pb;
    });
  } else if (sortBy === 'price-high') {
    filtered.sort((a, b) => {
      const pa = a.variants?.[0]?.offerPrice || a.variants?.[0]?.price || 0;
      const pb = b.variants?.[0]?.offerPrice || b.variants?.[0]?.price || 0;
      return pb - pa;
    });
  } else if (sortBy === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
          All Homemade Foods & Masalas
        </h1>
        <p className="text-stone-600 text-sm sm:text-base mt-1">
          பாரம்பரிய முறையிலான தூய மசாலாக்கள் மற்றும் உணவுகள்.
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search masalas, pickles, snacks..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-amber-500 bg-stone-50/50"
            />
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <FiSliders className="text-stone-500" />
            <span className="text-xs font-semibold text-stone-500 whitespace-nowrap">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-stone-200 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold bg-white text-stone-800 focus:outline-none focus:border-amber-500"
            >
              <option value="popular">Recommended / Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-2 border-t border-stone-100">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === ''
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            All Products ({products.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.name)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === c.name
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {c.name} {c.nameTa ? `(${c.nameTa})` : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="bg-white rounded-2xl p-4 border border-stone-200 animate-pulse space-y-4">
              <div className="aspect-square bg-stone-100 rounded-xl" />
              <div className="h-4 bg-stone-100 rounded w-3/4" />
              <div className="h-3 bg-stone-100 rounded w-1/2" />
              <div className="h-8 bg-stone-100 rounded" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-stone-200">
          <span className="text-6xl block mb-3">🔍</span>
          <h3 className="text-lg font-bold text-stone-900">No products found</h3>
          <p className="text-stone-500 text-sm mt-1">Try clearing your search or picking another category.</p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('');
            }}
            className="mt-4 px-5 py-2 bg-amber-600 text-white text-xs font-bold rounded-full hover:bg-amber-700 transition"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading products...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
