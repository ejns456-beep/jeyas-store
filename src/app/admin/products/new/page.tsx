'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { adminFetch } from '@/lib/admin-auth';
import { FiArrowLeft, FiPlus, FiTrash2, FiUpload, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

interface VariantInput {
  label: string;
  weight: number;
  unit: string;
  price: number;
  offerPrice: number;
  stock: number;
}

export default function AdminNewProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);

  const [name, setName] = useState('');
  const [nameTa, setNameTa] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [image, setImage] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);

  // Multi-weight packaging variants (250g, 500g, 1kg, 2kg, etc.)
  const [variants, setVariants] = useState<VariantInput[]>([
    { label: '250g Pack', weight: 250, unit: 'g', price: 150, offerPrice: 135, stock: 100 },
    { label: '500g Pack', weight: 500, unit: 'g', price: 280, offerPrice: 250, stock: 100 },
    { label: '1 Kg Pack', weight: 1000, unit: 'g', price: 520, offerPrice: 480, stock: 50 },
  ]);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setCategories(data.data);
          if (data.data.length > 0) setCategoryId(data.data[0].id);
        }
      });
  }, []);

  const handleAddVariant = () => {
    setVariants([
      ...variants,
      { label: 'Custom Pack', weight: 250, unit: 'g', price: 100, offerPrice: 90, stock: 50 },
    ]);
  };

  const handleRemoveVariant = (index: number) => {
    if (variants.length <= 1) {
      toast.error('Product must have at least one variant');
      return;
    }
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index: number, field: keyof VariantInput, value: any) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.data?.url) {
        setImage(data.data.url);
        toast.success('Image uploaded successfully!');
      } else {
        toast.error(data.error || 'Failed to upload image');
      }
    } catch {
      toast.error('Error uploading image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !categoryId) {
      toast.error('Please enter product name and select category');
      return;
    }

    setSaving(true);
    try {
      const res = await adminFetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          nameTa,
          description,
          categoryId,
          image: image || '/placeholder.jpg',
          isFeatured,
          isActive,
          variants,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Product created successfully with all variants!');
        router.push('/admin/products');
      } else {
        toast.error(data.error || 'Failed to create product');
      }
    } catch {
      toast.error('Error saving product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-amber-400 mb-2"
          >
            <FiArrowLeft /> Back to Products
          </Link>
          <h1 className="text-2xl font-black text-white">Add New Product / புதிய பொருள்</h1>
          <p className="text-xs text-slate-400">
            Create a product and configure multi-weight variants (250g, 500g, 1kg, 2kg).
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info Card */}
        <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-white">General Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Product Name (English) *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Traditional Sambar Powder"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                பொருள் பெயர் (தமிழ்)
              </label>
              <input
                type="text"
                value={nameTa}
                onChange={(e) => setNameTa(e.target.value)}
                placeholder="எ.கா. பாரம்பரிய சாம்பார் பொடி"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Category *
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.nameTa ? `(${c.nameTa})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Product Image (Upload / URL)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/placeholder.jpg or URL"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
                <label className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2.5 rounded-xl cursor-pointer text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
                  <FiUpload /> {uploading ? '...' : 'Upload'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">
              Description / பொருட்கள் விபரம்
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Fresh hand-ground spices made with authentic Tamil Nadu mom's recipe..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-300">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded bg-slate-900 border-slate-700"
              />
              Show on Homepage (Featured Product)
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-300">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded bg-slate-900 border-slate-700"
              />
              Active in Store
            </label>
          </div>
        </div>

        {/* Multi-Weight Packaging Variants Section */}
        <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-white">
                Multi-Weight Variants / பல்வேறு அளவுகள் (250g, 500g, 1kg)
              </h2>
              <p className="text-xs text-slate-400">
                Add packaging options. Customer can pick their preferred weight on the store.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddVariant}
              className="bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1"
            >
              <FiPlus /> Add Variant
            </button>
          </div>

          <div className="space-y-3">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="grid grid-cols-2 sm:grid-cols-6 gap-2 bg-slate-900 p-3 rounded-2xl border border-slate-800 items-end"
              >
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">
                    Label (e.g. 250g Pack)
                  </label>
                  <input
                    type="text"
                    required
                    value={v.label}
                    onChange={(e) => handleVariantChange(idx, 'label', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">
                    Weight (g)
                  </label>
                  <input
                    type="number"
                    required
                    value={v.weight}
                    onChange={(e) => handleVariantChange(idx, 'weight', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">
                    Original Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={v.price}
                    onChange={(e) => handleVariantChange(idx, 'price', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">
                    Offer Price (₹)
                  </label>
                  <input
                    type="number"
                    value={v.offerPrice}
                    onChange={(e) => handleVariantChange(idx, 'offerPrice', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div className="flex items-center gap-1">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">
                      Stock
                    </label>
                    <input
                      type="number"
                      value={v.stock}
                      onChange={(e) => handleVariantChange(idx, 'stock', parseInt(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      className="p-2 text-red-400 hover:text-red-300 rounded-lg hover:bg-slate-800 mt-4"
                      title="Delete Variant"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-black py-4 px-6 rounded-2xl text-base shadow-lg shadow-amber-600/20 transition disabled:opacity-50"
        >
          {saving ? 'Saving Product...' : 'Publish Product to Store 🚀'}
        </button>
      </form>
    </div>
  );
}
