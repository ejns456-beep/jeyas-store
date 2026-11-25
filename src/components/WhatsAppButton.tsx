'use client';

import React from 'react';
import { useStore } from '@/lib/store';
import { FaWhatsapp } from 'react-icons/fa';

export default function WhatsAppButton() {
  const { settings } = useStore();
  const phone = settings.whatsappNumber || settings.phone || '919876543210';
  const cleanPhone = phone.replace(/\D/g, '');

  const text = encodeURIComponent(
    `வணக்கம்! ${settings.siteName || "Jaya's Homemade Food and Masalas"} - எனக்கு உணவுகள் & மசாலாக்கள் பற்றி மேலும் விவரங்கள் வேண்டும்.`
  );

  const whatsappUrl = `https://wa.me/${cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone}?text=${text}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all flex items-center justify-center group"
      title="Chat on WhatsApp"
    >
      <FaWhatsapp className="w-7 h-7" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out font-bold text-sm pl-0 group-hover:pl-2">
        WhatsApp Chat
      </span>
    </a>
  );
}
