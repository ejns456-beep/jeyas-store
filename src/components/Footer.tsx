'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { FiPhone, FiMail, FiMapPin, FiInstagram, FiFacebook, FiYoutube } from 'react-icons/fi';

export default function Footer() {
  const { settings } = useStore();

  return (
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-12 border-t border-amber-900/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-600 flex items-center justify-center text-white text-xl font-bold">
                🍛
              </div>
              <span className="font-extrabold text-lg text-white">
                {settings.siteName || "Jaya's Homemade"}
              </span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              {settings.tagline || 'பாரம்பரிய முறைப்படி வீட்டில் தூய்மையாகத் தயாரிக்கப்படும் சுவையான மசாலாக்கள் மற்றும் உணவுகள்.'}
            </p>
            <div className="flex items-center gap-3 pt-2 text-stone-400">
              {settings.instagram && (
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="p-2 bg-stone-800 rounded-full hover:text-amber-500 hover:bg-stone-700 transition">
                  <FiInstagram className="w-5 h-5" />
                </a>
              )}
              {settings.facebook && (
                <a href={settings.facebook} target="_blank" rel="noopener noreferrer" className="p-2 bg-stone-800 rounded-full hover:text-amber-500 hover:bg-stone-700 transition">
                  <FiFacebook className="w-5 h-5" />
                </a>
              )}
              {settings.youtube && (
                <a href={settings.youtube} target="_blank" rel="noopener noreferrer" className="p-2 bg-stone-800 rounded-full hover:text-amber-500 hover:bg-stone-700 transition">
                  <FiYoutube className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-4 text-base tracking-wide border-b border-stone-800 pb-2">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-amber-500 transition">Home (முகப்பு)</Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-amber-500 transition">All Products (அனைத்து பொருட்கள்)</Link>
              </li>
              <li>
                <Link href="/products?category=Masala%20Powders" className="hover:text-amber-500 transition">Masalas (மசாலாக்கள்)</Link>
              </li>
              <li>
                <Link href="/products?category=Pickles" className="hover:text-amber-500 transition">Pickles (ஊறுகாய்)</Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-amber-500 transition">Track Your Order (ஆர்டர் ட்ராக்கிங்)</Link>
              </li>
              <li>
                <Link href="/favorites" className="hover:text-amber-500 transition">Favorites (விருப்பங்கள்)</Link>
              </li>
            </ul>
          </div>

          {/* Promises / Trust */}
          <div>
            <h4 className="text-white font-bold mb-4 text-base tracking-wide border-b border-stone-800 pb-2">
              Our Promise
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li className="flex items-center gap-2">
                <span className="text-amber-500">✓</span> 100% No Preservatives (செயற்கை கலப்படமற்றது)
              </li>
              <li className="flex items-center gap-2">
                <span className="text-amber-500">✓</span> Traditional Hand-Pounded Taste
              </li>
              <li className="flex items-center gap-2">
                <span className="text-amber-500">✓</span> Hygienically Packed
              </li>
              <li className="flex items-center gap-2">
                <span className="text-amber-500">✓</span> Fast Doorstep Delivery
              </li>
              <li className="flex items-center gap-2">
                <span className="text-amber-500">✓</span> COD & Instant UPI Payment
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-white font-bold mb-4 text-base tracking-wide border-b border-stone-800 pb-2">
              Contact & Order
            </h4>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="flex items-start gap-3">
                <FiMapPin className="text-amber-500 w-5 h-5 shrink-0 mt-0.5" />
                <span>{settings.address || 'Traditional Kitchen, Tamil Nadu, India'}</span>
              </li>
              <li className="flex items-center gap-3">
                <FiPhone className="text-amber-500 w-5 h-5 shrink-0" />
                <span>{settings.phone || '+91 98765 43210'}</span>
              </li>
              <li className="flex items-center gap-3">
                <FiMail className="text-amber-500 w-5 h-5 shrink-0" />
                <span>{settings.email || 'contact@jayasfood.com'}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-stone-800 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <p>© 2026 {settings.siteName || "Jaya's Homemade Food and Masalas"}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/admin/login" className="text-stone-600 hover:text-stone-400">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
