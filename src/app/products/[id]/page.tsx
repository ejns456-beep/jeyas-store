'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { FiHeart, FiShoppingBag, FiZap, FiCheck, FiTruck, FiShield, FiArrowLeft } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import Link from 'next/link';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const { addToCart, toggleFavorite, isFavorite, settings } = useStore();

  const [product, setProduct] = useState<any>(null);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        if (data.success && data.data) {
          setProduct(data.data);
          if (data.data.variants && data.data.variants.length > 0) {
            setSelectedVariant(data.data.variants[0]);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-block animate-spin text-4xl mb-4">🌶️</div>
        <p className="text-stone-500 font-semibold">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-stone-900 mb-2">Product Not Found</h2>
        <Link href="/products" className="text-amber-700 font-bold hover:underline">
          Return to Products
        </Link>
      </div>
    );
  }

  const currentPrice = selectedVariant?.offerPrice || selectedVariant?.price || 0;
  const originalPrice = selectedVariant?.price || 0;
  const hasOffer = !!(selectedVariant?.offerPrice && selectedVariant.offerPrice < selectedVariant.price);
  const discountPercent = hasOffer
    ? Math.round(((originalPrice - selectedVariant.offerPrice) / originalPrice) * 100)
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
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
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
      quantity,
    });
    router.push('/checkout');
  };

  const shareText = encodeURIComponent(
    `Check out ${product.name} from ${settings.siteName || "Jaya's Homemade Food and Masalas"}!\nPrice: ₹${currentPrice} (${selectedVariant?.label})`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Back button */}
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-stone-500 hover:text-amber-700 font-semibold text-sm transition"
      >
        <FiArrowLeft className="w-4 h-4" /> Back to All Products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Left: Product Image */}
        <div className="bg-white rounded-3xl border border-stone-200 p-8 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
          {hasOffer && (
            <span className="absolute top-6 left-6 z-10 bg-red-600 text-white font-black text-xs px-3 py-1.5 rounded-full shadow">
              {discountPercent}% OFF
            </span>
          )}

          <button
            onClick={() => toggleFavorite(product.id)}
            className="absolute top-6 right-6 z-10 p-3 rounded-full bg-white shadow-md text-stone-600 hover:text-red-500 transition"
          >
            <FiHeart
              className={`w-6 h-6 ${
                isFavorite(product.id) ? 'fill-red-500 text-red-500' : ''
              }`}
            />
          </button>

          <div className="w-full aspect-square max-w-md flex items-center justify-center bg-amber-50/50 rounded-2xl overflow-hidden">
            {product.image && product.image !== '/placeholder.jpg' ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-9xl">🌶️</span>
            )}
          </div>
        </div>

        {/* Right: Product Details */}
        <div className="space-y-6">
          <div>
            {product.categoryName && (
              <span className="text-xs font-bold text-amber-700 uppercase tracking-wider block mb-2">
                {product.categoryName}
              </span>
            )}
            <h1 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
              {product.name}
            </h1>
            {product.nameTa && (
              <p className="text-base text-amber-800 font-semibold mt-1">
                {product.nameTa}
              </p>
            )}
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 pb-4 border-b border-stone-200">
            <span className="text-3xl sm:text-4xl font-black text-amber-700">
              ₹{currentPrice}
            </span>
            {hasOffer && (
              <span className="text-lg text-stone-400 line-through font-medium">
                ₹{originalPrice}
              </span>
            )}
            <span className="text-xs text-green-700 bg-green-50 border border-green-200 font-bold px-2.5 py-1 rounded-full">
              In Stock
            </span>
          </div>

          {/* Variant Selector (250g, 500g, 1kg, 2kg, etc.) */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-bold text-stone-700 block">
                Choose Weight / அளவு:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {product.variants.map((v: any) => {
                  const isSelected = selectedVariant?.id === v.id;
                  const vPrice = v.offerPrice || v.price;
                  return (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v)}
                      className={`p-3 rounded-2xl border-2 text-left transition-all ${
                        isSelected
                          ? 'border-amber-600 bg-amber-50/70 shadow-sm'
                          : 'border-stone-200 bg-white hover:border-amber-300'
                      }`}
                    >
                      <div className="font-extrabold text-sm text-stone-900">
                        {v.label}
                      </div>
                      <div className="text-xs font-bold text-amber-700 mt-1">
                        ₹{vPrice}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-stone-700">Quantity / எண்ணிக்கை:</span>
            <div className="flex items-center border-2 border-stone-200 rounded-xl bg-white overflow-hidden">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-4 py-2 text-stone-600 hover:bg-stone-100 font-bold"
              >
                -
              </button>
              <span className="px-5 py-2 font-black text-sm text-stone-900">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-4 py-2 text-stone-600 hover:bg-stone-100 font-bold"
              >
                +
              </button>
            </div>
          </div>

          {/* Action Buttons: Add to Cart & Buy Now */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            <button
              onClick={handleAddToCart}
              className={`flex items-center justify-center gap-2 py-4 px-6 rounded-2xl font-bold text-base border-2 transition-all shadow-sm ${
                added
                  ? 'bg-green-600 text-white border-green-600'
                  : 'bg-amber-50 text-amber-900 border-amber-400 hover:bg-amber-100'
              }`}
            >
              {added ? (
                <>
                  <FiCheck className="w-5 h-5" /> Added to Basket
                </>
              ) : (
                <>
                  <FiShoppingBag className="w-5 h-5" /> Add to Basket
                </>
              )}
            </button>

            <button
              onClick={handleBuyNow}
              className="flex items-center justify-center gap-2 py-4 px-6 rounded-2xl font-black text-base bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-lg shadow-amber-300 transition-all"
            >
              <FiZap className="w-5 h-5 fill-white" /> Buy Now
            </button>
          </div>

          {/* WhatsApp Share Button */}
          <div>
            <a
              href={`https://wa.me/?text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-4 py-2 rounded-full hover:bg-green-100 transition"
            >
              <FaWhatsapp className="w-4 h-4" /> Share on WhatsApp with Friends & Family
            </a>
          </div>

          {/* Description & Product Highlights */}
          <div className="border-t border-stone-200 pt-6 space-y-4">
            <h3 className="font-extrabold text-stone-900 text-lg">
              About This Product / விபரம்:
            </h3>
            <p className="text-stone-600 text-sm leading-relaxed whitespace-pre-line">
              {product.description || 'தூய்மையான பாரம்பரிய முறையில் வீட்டிலேயே தயார் செய்யப்பட்ட பிரீமியம் மசாலா/உணவுப் பொருள்.'}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-3 text-xs font-semibold text-stone-700">
              <div className="flex items-center gap-2 p-3 bg-stone-50 rounded-xl border border-stone-200">
                <FiShield className="text-amber-600 w-4 h-4" />
                <span>100% தூய பொருட்கள்</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-stone-50 rounded-xl border border-stone-200">
                <FiTruck className="text-amber-600 w-4 h-4" />
                <span>பாதுகாப்பான பேக்கிங் & விரைவு டெலிவரி</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
