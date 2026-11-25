'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { FiHeart, FiShoppingBag, FiZap, FiCheck } from 'react-icons/fi';

interface Variant {
  id: string;
  label: string;
  weight: number;
  unit: string;
  price: number;
  offerPrice?: number;
  stock: number;
}

interface Product {
  id: string;
  name: string;
  nameTa?: string;
  description: string;
  image: string;
  categoryName?: string;
  variants: Variant[];
  isFeatured?: boolean;
}

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, closeCart, favorites, toggleFavorite, isFavorite } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants?.[0]?.id || ''
  );
  const [added, setAdded] = useState(false);

  const selectedVariant =
    product.variants?.find((v) => v.id === selectedVariantId) || product.variants?.[0];

  const currentPrice = selectedVariant?.offerPrice || selectedVariant?.price || 0;
  const originalPrice = selectedVariant?.price || 0;
  const hasOffer = !!(selectedVariant?.offerPrice && selectedVariant.offerPrice < selectedVariant.price);
  const discountPercent = hasOffer
    ? Math.round(((originalPrice - (selectedVariant?.offerPrice || 0)) / originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    if (!selectedVariant) return;
    addToCart({
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      variantLabel: selectedVariant.label,
      price: currentPrice,
      image: product.image,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleBuyNow = () => {
    if (!selectedVariant) return;
    addToCart({
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      variantLabel: selectedVariant.label,
      price: currentPrice,
      image: product.image,
      quantity: 1,
    });
    closeCart();
    router.push('/checkout');
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group relative">
      {/* Discount Badge */}
      {hasOffer && (
        <span className="absolute top-3 left-3 z-10 bg-red-600 text-white font-extrabold text-xs px-2.5 py-1 rounded-full shadow">
          {discountPercent}% OFF
        </span>
      )}

      {/* Favorite Heart Button */}
      <button
        onClick={() => toggleFavorite(product.id)}
        className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/80 backdrop-blur-md hover:bg-white text-stone-600 hover:text-red-500 shadow transition-colors"
        title="Favorite"
      >
        <FiHeart
          className={`w-5 h-5 ${
            isFavorite(product.id) ? 'fill-red-500 text-red-500' : ''
          }`}
        />
      </button>

      {/* Product Image */}
      <Link href={`/products/${product.id}`} className="block relative aspect-square bg-amber-50/50 overflow-hidden">
        {product.image && product.image !== '/placeholder.jpg' ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-6xl text-amber-600">
            <span>🌶️</span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category */}
          {product.categoryName && (
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block mb-1">
              {product.categoryName}
            </span>
          )}

          {/* Title */}
          <Link href={`/products/${product.id}`}>
            <h3 className="font-bold text-stone-900 text-base sm:text-lg group-hover:text-amber-700 transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          {product.nameTa && (
            <p className="text-xs text-stone-500 font-medium mb-1 line-clamp-1">
              {product.nameTa}
            </p>
          )}

          {/* Description */}
          <p className="text-xs text-stone-600 line-clamp-2 mt-1 mb-3">
            {product.description}
          </p>

          {/* Variant Selector Pills */}
          {product.variants && product.variants.length > 0 && (
            <div className="mb-3">
              <label className="text-xs font-semibold text-stone-500 block mb-1.5">
                Select Weight / அளவு:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`text-xs px-2.5 py-1 rounded-lg font-semibold border transition-all ${
                      selectedVariant?.id === v.id
                        ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-amber-400'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          {/* Pricing */}
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-xl sm:text-2xl font-black text-amber-700">
              ₹{currentPrice}
            </span>
            {hasOffer && (
              <span className="text-xs sm:text-sm text-stone-400 line-through font-medium">
                ₹{originalPrice}
              </span>
            )}
          </div>

          {/* Action Buttons: Add to Cart & Buy Now */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleAddToCart}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm border transition-all ${
                added
                  ? 'bg-green-600 text-white border-green-600'
                  : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
              }`}
            >
              {added ? (
                <>
                  <FiCheck className="w-4 h-4" /> Added
                </>
              ) : (
                <>
                  <FiShoppingBag className="w-4 h-4" /> Add to Cart
                </>
              )}
            </button>

            <button
              onClick={handleBuyNow}
              className="flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-sm hover:shadow transition-all"
            >
              <FiZap className="w-4 h-4 fill-white" /> Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
