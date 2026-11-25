'use client';

import React, { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-auth';
import { FiPlus, FiFolder, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [nameTa, setNameTa] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (data.success && data.data) {
        setCategories(data.data);
      }
    } catch {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setCreating(true);
    try {
      const res = await adminFetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, nameTa }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Category added');
        setName('');
        setNameTa('');
        fetchCategories();
      } else {
        toast.error(data.error || 'Failed to add');
      }
    } catch {
      toast.error('Error adding category');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!confirm(`Delete category "${catName}"?`)) return;
    try {
      const res = await adminFetch(`/api/categories/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Category deleted');
        fetchCategories();
      } else {
        toast.error(data.error || 'Failed to delete');
      }
    } catch {
      toast.error('Error deleting category');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Category Management / பிரிவுகள்
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
          Organize your homemade items into categories (Masala Powders, Pickles, Snacks, etc.)
        </p>
      </div>

      {/* Add Category Form */}
      <form onSubmit={handleAdd} className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <FiPlus className="text-amber-500" /> Create New Category
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">
              Category Name (English) *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Traditional Sweets"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">
              பிரிவு பெயர் (தமிழ்)
            </label>
            <input
              type="text"
              value={nameTa}
              onChange={(e) => setNameTa(e.target.value)}
              placeholder="எ.கா. இனிப்புகள்"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={creating}
          className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition disabled:opacity-50"
        >
          {creating ? 'Adding...' : 'Add Category'}
        </button>
      </form>

      {/* Categories List */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 font-bold text-sm text-white">
          Existing Categories ({categories.length})
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">Loading categories...</div>
        ) : (
          <div className="divide-y divide-slate-800">
            {categories.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between hover:bg-slate-900/40 transition">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center text-lg">
                    <FiFolder />
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">{c.name}</div>
                    {c.nameTa && <div className="text-xs text-amber-400">{c.nameTa}</div>}
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(c.id, c.name)}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-slate-900 rounded-lg transition"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
