'use client';

import React, { useEffect, useState } from 'react';
import { adminFetch, getAdminUser, setAdminToken } from '@/lib/admin-auth';
import {
  FiSettings,
  FiGlobe,
  FiPhone,
  FiTruck,
  FiCreditCard,
  FiSave,
  FiUpload,
  FiShield,
  FiShare2,
  FiLock,
  FiImage,
  FiPlus,
  FiTrash2
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Admin credentials state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingCreds, setUpdatingCreds] = useState(false);

  useEffect(() => {
    const user = getAdminUser();
    if (user?.username) {
      setNewUsername(user.username);
    }
  }, []);

  const [formData, setFormData] = useState({
    siteName: "Jaya's Homemade Food and Masalas",
    siteNameTa: 'ஜெயாவின் கைவண்ண உணவுகள் மற்றும் மசாலாக்கள்',
    tagline: 'Pure Homemade Goodness ❤️',
    taglineTa: 'பாரம்பரிய முறைப்படி வீட்டில் தூய்மையாக தயாரிக்கப்பட்டது',
    announcement: '🌿 100% தூய கைமுறை தயாரிப்பு! புதிய ஆர்டர்களுக்கு உடனே டெலிவரி!',
    bannerTitle: 'Taste of Pure Home-Cooked Goodness',
    bannerSubtitle: 'Traditional homemade masalas, pickles & food crafted with love, pure ingredients and authentic regional flavours.',
    logo: '',
    bannerImage: '',
    aboutText: '',
    phone: '',
    whatsappNumber: '',
    email: '',
    address: '',
    city: '',
    pincode: '',
    instagram: '',
    facebook: '',
    youtube: '',
    deliveryCharge: 40,
    freeDeliveryMin: 500,
    minOrderAmount: 100,
    deliveryPerKm: 10,
    storeLatitude: '' as any,
    storeLongitude: '' as any,
    razorpayKeyId: '',
    razorpaySecret: '',
    whatsappApiKey: '',
    primaryColor: '#D97706',
    secondaryColor: '#92400E',
    accentColor: '#FEF3C7',
    heroImages: [] as any[],
    isMaintenanceMode: false,
  });

  const [products, setProducts] = useState<any[]>([]);
  const [uploadingSlideIdx, setUploadingSlideIdx] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/settings', { cache: 'no-store' }).then((res) => res.json()),
      fetch('/api/products', { cache: 'no-store' }).then((res) => res.json()),
    ])
      .then(([settingsData, productsData]) => {
        if (productsData.success && productsData.data) {
          setProducts(productsData.data);
        }
        if (settingsData.success && settingsData.data) {
          const existingSlides = Array.isArray(settingsData.data.heroImages)
            ? settingsData.data.heroImages
            : [];
          const defaultSlides =
            existingSlides.length > 0
              ? existingSlides
              : [
                  { id: 's1', mediaUrl: '', mediaType: 'image', title: '', subtitle: '', productId: '' },
                  { id: 's2', mediaUrl: '', mediaType: 'image', title: '', subtitle: '', productId: '' },
                  { id: 's3', mediaUrl: '', mediaType: 'image', title: '', subtitle: '', productId: '' },
                  { id: 's4', mediaUrl: '', mediaType: 'image', title: '', subtitle: '', productId: '' },
                ];
          setFormData((prev) => ({
            ...prev,
            ...settingsData.data,
            heroImages: defaultSlides,
            isMaintenanceMode: !!settingsData.data.isMaintenanceMode,
          }));
        }
      })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminFetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Website settings saved & updated live! 🎉');
      } else {
        toast.error(data.error || 'Failed to save settings');
      }
    } catch {
      toast.error('Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'general', label: 'General & Branding', icon: FiGlobe },
    { id: 'banners', label: 'Offer Banners (பேனர்கள்)', icon: FiImage },
    { id: 'contact', label: 'Contact & Social', icon: FiPhone },
    { id: 'delivery', label: 'Delivery & Pricing', icon: FiTruck },
    { id: 'payment', label: 'Razorpay & Payment', icon: FiCreditCard },
    { id: 'whatsapp', label: 'WhatsApp API', icon: FaWhatsapp },
    { id: 'security', label: 'Admin Login & Password', icon: FiLock },
  ];

  const handleSlideChange = (idx: number, field: string, value: any) => {
    const updated = [...(formData.heroImages || [])];
    updated[idx] = { ...updated[idx], [field]: value };
    handleChange('heroImages', updated);
  };

  const handleAddSlide = () => {
    const updated = [
      ...(formData.heroImages || []),
      { id: 's_' + Date.now(), mediaUrl: '', mediaType: 'image', title: '', subtitle: '', productId: '' },
    ];
    handleChange('heroImages', updated);
  };

  const handleRemoveSlide = (idx: number) => {
    const updated = (formData.heroImages || []).filter((_: any, i: number) => i !== idx);
    handleChange('heroImages', updated);
  };

  const handleSlideUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlideIdx(idx);
    const body = new FormData();
    body.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body });
      const data = await res.json();
      if (data.success && data.data?.url) {
        const isVid = file.type.startsWith('video/');
        const updated = [...(formData.heroImages || [])];
        updated[idx] = {
          ...updated[idx],
          mediaUrl: data.data.url,
          mediaType: isVid ? 'video' : 'image',
        };
        handleChange('heroImages', updated);
        toast.success(`${isVid ? 'Video' : 'Image'} uploaded for Slide ${idx + 1}! Click Save All Changes.`);
      } else {
        toast.error(data.error || 'Upload failed');
      }
    } catch {
      toast.error('Error uploading media');
    } finally {
      setUploadingSlideIdx(null);
    }
  };

  const handleUpdateCredentials = async () => {
    if (!currentPassword) {
      toast.error('Please enter your current password');
      return;
    }
    if (!newUsername.trim()) {
      toast.error('Username cannot be empty');
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      toast.error('New password and confirm password do not match');
      return;
    }

    setUpdatingCreds(true);
    try {
      const res = await adminFetch('/api/admin/credentials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newUsername: newUsername.trim(),
          newPassword: newPassword.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (data.success && data.data?.token) {
        setAdminToken(data.data.token, data.data.admin);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        toast.success('🔐 Admin Username & Password updated permanently!');
      } else {
        toast.error(data.error || 'Failed to update credentials');
      }
    } catch {
      toast.error('Error updating admin credentials');
    } finally {
      setUpdatingCreds(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <div className="animate-spin text-3xl mb-2">⚙️</div>
        Loading customization settings...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Website Customization / இணையதள அமைப்புகள்
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
            Customize your brand name, banners, delivery rules, Razorpay keys, and WhatsApp integration.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs sm:text-sm px-6 py-3 rounded-xl shadow-lg shadow-amber-600/20 transition flex items-center gap-2 disabled:opacity-50"
        >
          <FiSave className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-amber-600 text-white shadow'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="bg-slate-950 p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        {/* General & Branding */}
        {activeTab === 'general' && (
          <div className="space-y-5">
            <h2 className="text-lg font-black text-white border-b border-slate-800 pb-3">
              General & Storefront Branding
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Brand / Store Name (English)
                </label>
                <input
                  type="text"
                  value={formData.siteName}
                  onChange={(e) => handleChange('siteName', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Store Name (தமிழ்)
                </label>
                <input
                  type="text"
                  value={formData.siteNameTa}
                  onChange={(e) => handleChange('siteNameTa', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Tagline (English)
                </label>
                <input
                  type="text"
                  value={formData.tagline}
                  onChange={(e) => handleChange('tagline', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Top Announcement Bar Text
                </label>
                <input
                  type="text"
                  value={formData.announcement}
                  onChange={(e) => handleChange('announcement', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Homepage Hero Headline
              </label>
              <input
                type="text"
                value={formData.bannerTitle}
                onChange={(e) => handleChange('bannerTitle', e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Homepage Hero Subtitle
              </label>
              <textarea
                rows={2}
                value={formData.bannerSubtitle}
                onChange={(e) => handleChange('bannerSubtitle', e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="pt-2 border-t border-slate-800">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isMaintenanceMode}
                  onChange={(e) => handleChange('isMaintenanceMode', e.target.checked)}
                  className="w-4 h-4 text-amber-600 rounded bg-slate-900 border-slate-700"
                />
                <div>
                  <span className="text-sm font-bold text-white block">Maintenance Mode</span>
                  <span className="text-xs text-slate-400">Temporarily pause customer orders while updating the store</span>
                </div>
              </label>
            </div>
          </div>
        )}

        {/* Offer Banners & New Launches Slider */}
        {activeTab === 'banners' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-black text-white">
                  Offer &amp; New Launch Banner Slides (Image / Video)
                </h2>
                <p className="text-xs text-slate-400">
                  Upload offer images or promo videos (up to 8MB). Link each slide to a product so customers can click &amp; order directly!
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddSlide}
                className="bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 whitespace-nowrap"
              >
                <FiPlus /> Add Another Slide
              </button>
            </div>

            <div className="space-y-4">
              {(formData.heroImages || []).map((slide: any, idx: number) => (
                <div
                  key={slide.id || idx}
                  className="bg-slate-900/70 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-amber-400 uppercase tracking-wider">
                      Slide #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlide(idx)}
                      className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        Image or Video URL / Upload File
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={slide.mediaUrl || ''}
                          onChange={(e) => handleSlideChange(idx, 'mediaUrl', e.target.value)}
                          placeholder="Paste image/video URL or click Upload"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                        />
                        <label className="bg-amber-600 hover:bg-amber-500 text-white px-3 py-2 rounded-xl cursor-pointer text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
                          <FiUpload /> {uploadingSlideIdx === idx ? '...' : 'Upload'}
                          <input
                            type="file"
                            accept="image/*,video/mp4,video/webm"
                            className="hidden"
                            onChange={(e) => handleSlideUpload(idx, e)}
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">Media Type</label>
                      <select
                        value={slide.mediaType || 'image'}
                        onChange={(e) => handleSlideChange(idx, 'mediaType', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="image">Image (Photo / Poster)</option>
                        <option value="video">Video (MP4 / Promo)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        Offer Title (Optional)
                      </label>
                      <input
                        type="text"
                        value={slide.title || ''}
                        onChange={(e) => handleSlideChange(idx, 'title', e.target.value)}
                        placeholder="e.g. 🔥 20% OFF New Launch!"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        Subtitle (Optional)
                      </label>
                      <input
                        type="text"
                        value={slide.subtitle || ''}
                        onChange={(e) => handleSlideChange(idx, 'subtitle', e.target.value)}
                        placeholder="e.g. Fresh Homemade Sambar Masala"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        Click Action → Direct Product Order
                      </label>
                      <select
                        value={slide.productId || ''}
                        onChange={(e) => handleSlideChange(idx, 'productId', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="">All Products Page (/products)</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} {p.nameTa ? `(${p.nameTa})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contact & Social */}
        {activeTab === 'contact' && (
          <div className="space-y-5">
            <h2 className="text-lg font-black text-white border-b border-slate-800 pb-3">
              Contact & Social Media Links
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  WhatsApp Number (for Customer Chat)
                </label>
                <input
                  type="text"
                  value={formData.whatsappNumber}
                  onChange={(e) => handleChange('whatsappNumber', e.target.value)}
                  placeholder="919876543210"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="contact@jayasfood.com"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">City / Pincode</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  placeholder="Madurai, Tamil Nadu"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Kitchen / Store Address</label>
              <textarea
                rows={2}
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-800">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Instagram URL</label>
                <input
                  type="text"
                  value={formData.instagram}
                  onChange={(e) => handleChange('instagram', e.target.value)}
                  placeholder="https://instagram.com/..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Facebook URL</label>
                <input
                  type="text"
                  value={formData.facebook}
                  onChange={(e) => handleChange('facebook', e.target.value)}
                  placeholder="https://facebook.com/..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">YouTube URL</label>
                <input
                  type="text"
                  value={formData.youtube}
                  onChange={(e) => handleChange('youtube', e.target.value)}
                  placeholder="https://youtube.com/..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* Delivery & Pricing */}
        {activeTab === 'delivery' && (
          <div className="space-y-5">
            <h2 className="text-lg font-black text-white border-b border-slate-800 pb-3">
              Delivery Rules & Charges
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Per-KM Delivery Charge (₹ / km)
                </label>
                <input
                  type="number"
                  value={formData.deliveryPerKm}
                  onChange={(e) => handleChange('deliveryPerKm', parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Base / Default Delivery Charge (₹)
                </label>
                <input
                  type="number"
                  value={formData.deliveryCharge}
                  onChange={(e) => handleChange('deliveryCharge', parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Free Delivery Above (₹) (0 = off)
                </label>
                <input
                  type="number"
                  value={formData.freeDeliveryMin}
                  onChange={(e) => handleChange('freeDeliveryMin', parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Minimum Order Amount (₹)
                </label>
                <input
                  type="number"
                  value={formData.minOrderAmount}
                  onChange={(e) => handleChange('minOrderAmount', parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            {/* Store Kitchen GPS for Distance Calculation */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Store / Kitchen GPS Location (for ₹/km Distance Calculation)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Set your kitchen GPS so customer delivery charges are calculated automatically based on distance (km × ₹{formData.deliveryPerKm}/km).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!navigator.geolocation) {
                      toast.error('Geolocation not supported');
                      return;
                    }
                    navigator.geolocation.getCurrentPosition(
                      (pos) => {
                        handleChange('storeLatitude', pos.coords.latitude);
                        handleChange('storeLongitude', pos.coords.longitude);
                        toast.success('📍 Kitchen GPS Location captured! Click Save All Changes.');
                      },
                      (err) => toast.error('GPS error: ' + err.message),
                      { enableHighAccuracy: true }
                    );
                  }}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition whitespace-nowrap"
                >
                  📍 Set Store Current GPS Location
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Store Latitude</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.storeLatitude ?? ''}
                    onChange={(e) => handleChange('storeLatitude', e.target.value ? parseFloat(e.target.value) : null)}
                    placeholder="e.g. 9.9252"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Store Longitude</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.storeLongitude ?? ''}
                    onChange={(e) => handleChange('storeLongitude', e.target.value ? parseFloat(e.target.value) : null)}
                    placeholder="e.g. 78.1198"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Razorpay & Payment */}
        {activeTab === 'payment' && (
          <div className="space-y-5">
            <h2 className="text-lg font-black text-white border-b border-slate-800 pb-3">
              Razorpay Payment Gateway Configuration
            </h2>
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-200 leading-relaxed">
              💡 <b>Razorpay Integration Ready:</b> Enter your live or test Razorpay Key ID &amp; Key Secret below. Once saved, customers can pay seamlessly via <b>UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, and NetBanking</b>. Leave empty to run in simulated test mode.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Razorpay Key ID
                </label>
                <input
                  type="text"
                  value={formData.razorpayKeyId}
                  onChange={(e) => handleChange('razorpayKeyId', e.target.value)}
                  placeholder="rzp_live_... or rzp_test_..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Razorpay Key Secret
                </label>
                <input
                  type="password"
                  value={formData.razorpaySecret}
                  onChange={(e) => handleChange('razorpaySecret', e.target.value)}
                  placeholder="Enter Razorpay Key Secret"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* WhatsApp API */}
        {activeTab === 'whatsapp' && (
          <div className="space-y-5">
            <h2 className="text-lg font-black text-white border-b border-slate-800 pb-3">
              WhatsApp Order Notifications
            </h2>
            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl text-xs text-green-300 leading-relaxed">
              📱 <b>Built-in WhatsApp Updates:</b> Every time you change an order status in the Admin Panel, you can send an instant Tamil/English WhatsApp message with live tracking link directly to the customer&apos;s WhatsApp! If you also use an automated Cloud API provider, add your API Key below.
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                WhatsApp Business API Key / Token (Optional)
              </label>
              <input
                type="password"
                value={formData.whatsappApiKey}
                onChange={(e) => handleChange('whatsappApiKey', e.target.value)}
                placeholder="Optional Cloud API token for background auto-sending"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono"
              />
            </div>
          </div>
        )}

        {/* Admin Login & Password */}
        {activeTab === 'security' && (
          <div className="space-y-5">
            <h2 className="text-lg font-black text-white border-b border-slate-800 pb-3">
              Admin Login ID &amp; Password / அட்மின் கடவுச்சொல் மாற்றம்
            </h2>
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-200 leading-relaxed">
              🔐 உங்கள் Admin Panel Username (ID) மற்றும் Password-ஐ எப்போது வேண்டுமானாலும் இங்கே மாற்றிக்கொள்ளலாம். மாற்றங்கள் உடனடியாக Database-இல் சேமிக்கப்படும்.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Admin Username (User ID) *
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="e.g. jaya_admin"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Current Password (தற்போதைய பாஸ்வேர்ட்) *
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  New Password (புதிய பாஸ்வேர்ட் - மாற்ற வேண்டுமெனில்)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 4 characters (optional)"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleUpdateCredentials}
              disabled={updatingCreds}
              className="bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs sm:text-sm px-6 py-3 rounded-xl shadow-lg transition disabled:opacity-50"
            >
              {updatingCreds ? 'Updating...' : 'Update Admin ID & Password 🔐'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
