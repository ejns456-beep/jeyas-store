'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { FiX, FiPlus, FiMinus, FiTrash2, FiShoppingBag, FiArrowRight } from 'react-icons/fi';

export default function CartDrawer() {
  const { cart, isCartOpen, closeCart, updateQuantity, removeFromCart, getCartTotal, settings } = useStore();

  if (!isCartOpen) return null;

  const subtotal = getCartTotal();
  const freeMin = settings.freeDeliveryMin ?? 500;
  const baseDelivery = settings.deliveryCharge ?? 40;
  const deliveryFee = (freeMin > 0 && subtotal >= freeMin) ? 0 : baseDelivery;
  const grandTotal = subtotal + deliveryFee;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-amber-50">
            <div className="flex items-center gap-2">
              <FiShoppingBag className="text-amber-700 w-6 h-6" />
              <h2 className="text-lg font-bold text-stone-900">Your Basket ({cart.length})</h2>
            </div>
            <button
              onClick={closeCart}
              className="p-2 text-stone-500 hover:text-stone-800 rounded-full hover:bg-amber-100 transition-colors"
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-16">
                <span className="text-6xl block mb-4">🛒</span>
                <p className="text-stone-600 font-medium">Your basket is currently empty.</p>
                <button
                  onClick={closeCart}
                  className="mt-4 px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-full shadow"
                >
                  Explore Products
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.variantId}
                  className="flex gap-4 p-3 bg-stone-50 rounded-xl border border-stone-200"
                >
                  <div className="w-20 h-20 bg-amber-100 rounded-lg flex items-center justify-center text-3xl shrink-0 overflow-hidden">
                    {item.image && item.image !== '/placeholder.jpg' ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      '🌶️'
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-stone-900 text-sm truncate">{item.name}</h3>
                    <span className="inline-block px-2 py-0.5 bg-amber-200 text-amber-900 text-xs rounded-full font-semibold my-1">
                      {item.variantLabel}
                    </span>
                    <div className="text-amber-700 font-extrabold text-sm">
                      ₹{item.price} × {item.quantity} = ₹{item.price * item.quantity}
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-stone-300 rounded-lg bg-white overflow-hidden shadow-sm">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="px-2.5 py-1 text-stone-600 hover:bg-stone-100"
                        >
                          <FiMinus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 py-1 font-bold text-xs text-stone-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="px-2.5 py-1 text-stone-600 hover:bg-stone-100"
                        >
                          <FiPlus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.variantId)}
                        className="text-red-500 hover:text-red-700 p-1"
                        title="Remove"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer / Summary */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-stone-200 bg-stone-50 space-y-3">
              <div className="space-y-1.5 text-sm text-stone-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-stone-900">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-green-600 font-bold">FREE</span>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>
                {deliveryFee > 0 && freeMin > subtotal && (
                  <p className="text-xs text-amber-700">
                    Add ₹{freeMin - subtotal} more for FREE delivery!
                  </p>
                )}
                <div className="border-t border-stone-200 pt-2 flex justify-between font-extrabold text-base text-stone-900">
                  <span>Total Amount</span>
                  <span className="text-amber-700 text-lg">₹{grandTotal}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                onClick={closeCart}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-amber-300 transition-all text-base"
              >
                Proceed to Checkout
                <FiArrowRight className="w-5 h-5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
