'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiSearch, FiMapPin, FiTruck } from 'react-icons/fi';

export default function TrackSearchPage() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderNumber.trim()) {
      router.push(`/track/${encodeURIComponent(orderNumber.trim())}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="max-w-xl mx-auto text-center space-y-6">
        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center text-4xl mx-auto text-amber-700 shadow-inner">
          <FiTruck className="w-10 h-10" />
        </div>

        <div>
          <h1 className="text-3xl font-black text-stone-900 tracking-tight">
            Track Your Order / ஆர்டர் ட்ராக்கிங்
          </h1>
          <p className="text-stone-600 text-sm mt-2">
            Enter your Order ID from your confirmation SMS or WhatsApp to view real-time preparation and delivery status.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-3 rounded-2xl border border-stone-200 shadow-md flex gap-2">
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g. JHF-20241124-0001"
            className="flex-1 px-4 py-3 rounded-xl border border-stone-200 text-sm font-semibold focus:outline-none focus:border-amber-600 uppercase"
          />
          <button
            type="submit"
            className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold px-6 py-3 rounded-xl text-sm transition"
          >
            Track Status
          </button>
        </form>

        <p className="text-xs text-stone-400">
          Tip: You can also click the tracking link sent to your WhatsApp number.
        </p>
      </div>
    </div>
  );
}
