'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { FiPlus, FiMinus, FiTrash2, FiShoppingBag, FiArrowRight, FiArrowLeft } from 'react-icons/fi';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, clearCart, getCartTotal, settings } = useStore();

  const subtotal = getCartTotal();
  const freeMin = settings.freeDeliveryMin ?? 500;
  const baseDelivery = settings.deliveryCharge ?? 40;
  const deliveryFee = (freeMin > 0 && subtotal >= freeMin) ? 0 : baseDelivery;
  const grandTotal = subtotal + deliveryFee;

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <span className="text-7xl block mb-4">🛒</span>
        <h2 className="text-2xl font-black text-stone-900 mb-2">Your Basket is Empty</h2>
        <p className="text-stone-500 text-sm mb-6">
          சுவையான கைமுறை மசாலாக்கள் மற்றும் உணவுகளை உங்கள் கூடையில் சேர்க்கவும்.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-full shadow-lg transition"
        >
          Browse Products
          <FiArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between border-b border-stone-200 pb-5">
        <div>
          <h1 className="text-3xl font-black text-stone-900 tracking-tight">
            Shopping Basket ({cart.length} items)
          </h1>
          <p className="text-stone-500 text-sm mt-0.5">உங்கள் கூடையில் உள்ள பொருட்கள்</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-bold text-red-500 hover:text-red-700"
        >
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.variantId}
              className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex flex-col sm:flex-row items-center gap-5"
            >
              <div className="w-24 h-24 bg-amber-50 rounded-xl flex items-center justify-center text-4xl shrink-0 overflow-hidden">
                {item.image && item.image !== '/placeholder.jpg' ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  '🌶️'
                )}
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-extrabold text-stone-900 text-base">{item.name}</h3>
                <span className="inline-block px-2.5 py-0.5 bg-amber-100 text-amber-800 text-xs rounded-full font-bold my-1">
                  {item.variantLabel}
                </span>
                <div className="text-amber-700 font-black text-base mt-1">
                  ₹{item.price} each
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center border border-stone-300 rounded-xl bg-white shadow-sm overflow-hidden">
                <button
                  onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                  className="px-3.5 py-2 text-stone-600 hover:bg-stone-100"
                >
                  <FiMinus className="w-4 h-4" />
                </button>
                <span className="px-4 py-2 font-black text-sm text-stone-900">
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                  className="px-3.5 py-2 text-stone-600 hover:bg-stone-100"
                >
                  <FiPlus className="w-4 h-4" />
                </button>
              </div>

              <div className="text-right min-w-[80px]">
                <div className="font-black text-lg text-stone-900">
                  ₹{item.price * item.quantity}
                </div>
                <button
                  onClick={() => removeFromCart(item.variantId)}
                  className="text-xs text-red-500 hover:text-red-700 font-bold mt-1 inline-flex items-center gap-1"
                >
                  <FiTrash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}

          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-bold text-amber-700 hover:underline pt-2"
          >
            <FiArrowLeft className="w-4 h-4" /> Add More Products
          </Link>
        </div>

        {/* Order Summary Box */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-6 h-fit">
          <h2 className="font-extrabold text-stone-900 text-lg border-b border-stone-100 pb-3">
            Order Summary / தொகை விவரம்
          </h2>

          <div className="space-y-3 text-sm text-stone-600">
            <div className="flex justify-between">
              <span>Items Total ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="font-bold text-stone-900">₹{subtotal}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Delivery Charge</span>
              <span>
                {deliveryFee === 0 ? (
                  <span className="text-green-600 font-extrabold bg-green-50 px-2 py-0.5 rounded-full text-xs">
                    FREE
                  </span>
                ) : (
                  <span className="font-bold text-stone-900">₹{deliveryFee}</span>
                )}
              </span>
            </div>

            {deliveryFee > 0 && freeMin > subtotal && (
              <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                💡 Add <b>₹{freeMin - subtotal}</b> more to get FREE delivery!
              </p>
            )}

            <div className="border-t border-stone-200 pt-3 flex justify-between font-black text-lg text-stone-900">
              <span>Grand Total</span>
              <span className="text-amber-700 text-2xl">₹{grandTotal}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white py-4 px-6 rounded-2xl font-black shadow-lg shadow-amber-300 transition-all text-base"
          >
            Proceed to Checkout
            <FiArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
