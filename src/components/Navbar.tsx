'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { FiShoppingBag, FiHeart, FiSearch, FiMenu, FiX, FiMapPin, FiPhone } from 'react-icons/fi';
import CartDrawer from './CartDrawer';

export default function Navbar() {
  const { cart, favorites, openCart, settings, setSettings } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    // Fetch live settings on mount
    fetch('/api/settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setSettings(data.data);
        }
      })
      .catch(() => {});
  }, [setSettings]);

  return (
    <>
      {/* Announcement Bar */}
      {settings.announcement && (
        <div className="bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 text-white text-xs sm:text-sm py-2 px-4 text-center font-medium shadow-inner flex items-center justify-center gap-2">
          <span>🌶️</span>
          <span>{settings.announcement}</span>
        </div>
      )}

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b border-amber-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Brand Logo & Name */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white text-2xl font-bold shadow-md shadow-amber-200 group-hover:scale-105 transition-transform">
                🍛
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-lg sm:text-xl text-stone-900 tracking-tight group-hover:text-amber-700 transition-colors">
                  {settings.siteName || "Jaya's Homemade Food & Masalas"}
                </span>
                <span className="text-xs text-amber-700 font-semibold">
                  {settings.tagline || '100% Traditional Homemade Goodness'}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-8 font-medium text-stone-700">
              <Link href="/" className="hover:text-amber-600 transition-colors py-1">
                Home
              </Link>
              <Link href="/products" className="hover:text-amber-600 transition-colors py-1">
                All Products
              </Link>
              <Link href="/products?category=Masala%20Powders" className="hover:text-amber-600 transition-colors py-1">
                Masalas 🌶️
              </Link>
              <Link href="/products?category=Pickles" className="hover:text-amber-600 transition-colors py-1">
                Pickles 🥭
              </Link>
              <Link href="/track" className="hover:text-amber-600 transition-colors py-1 flex items-center gap-1 text-sm font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200">
                <FiMapPin className="text-amber-600" />
                Track Order
              </Link>
            </nav>

            {/* Actions: Search, Wishlist, Cart */}
            <div className="flex items-center gap-4">
              {/* Favorites Button */}
              <Link
                href="/favorites"
                className="relative p-2.5 rounded-full hover:bg-amber-50 text-stone-700 hover:text-amber-600 transition-colors"
                title="Favorites"
              >
                <FiHeart className="w-6 h-6" />
                {favorites.length > 0 && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-white">
                    {favorites.length}
                  </span>
                )}
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                onClick={openCart}
                className="relative flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 rounded-full font-semibold shadow-md shadow-amber-200 hover:shadow-lg transition-all"
              >
                <FiShoppingBag className="w-5 h-5" />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <span className="bg-white text-amber-700 font-extrabold text-xs px-2 py-0.5 rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Mobile Hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-stone-700 hover:text-amber-600 focus:outline-none"
              >
                {mobileMenuOpen ? <FiX className="w-7 h-7" /> : <FiMenu className="w-7 h-7" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-amber-100 px-4 pt-2 pb-6 space-y-3">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-base font-semibold text-stone-800 hover:bg-amber-50 rounded-lg"
            >
              Home
            </Link>
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-base font-semibold text-stone-800 hover:bg-amber-50 rounded-lg"
            >
              All Products
            </Link>
            <Link
              href="/products?category=Masala%20Powders"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-base font-semibold text-stone-800 hover:bg-amber-50 rounded-lg"
            >
              Homemade Masalas 🌶️
            </Link>
            <Link
              href="/products?category=Pickles"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-base font-semibold text-stone-800 hover:bg-amber-50 rounded-lg"
            >
              Authentic Pickles 🥭
            </Link>
            <Link
              href="/track"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-base font-semibold text-amber-700 bg-amber-50 rounded-lg"
            >
              📍 Track Order Live
            </Link>
            <Link
              href="/favorites"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-base font-semibold text-stone-800 hover:bg-amber-50 rounded-lg"
            >
              ❤️ My Favorites ({favorites.length})
            </Link>
          </div>
        )}
      </header>

      {/* Cart Drawer Modal */}
      <CartDrawer />
    </>
  );
}
