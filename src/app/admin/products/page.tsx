'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminFetch } from '@/lib/admin-auth';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiBox, FiCheck, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/api/products?active=false');
      const data = await res.json();
      if (data.success && data.data) {
        setProducts(data.data);
      }
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const res = await adminFetch(`/api/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Product deleted');
        fetchProducts();
      } else {
        toast.error(data.error || 'Failed to delete');
      }
    } catch {
      toast.error('Error deleting product');
    }
  };

  const filtered = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return p.name.toLowerCase().includes(q) || (p.nameTa && p.nameTa.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Product Management / பொருட்கள்
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
            Manage your food items, masala powders, multi-weight packs (250g, 1kg) and prices.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-amber-600/20 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <FiPlus className="w-4 h-4" /> Add New Product
        </Link>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center">
        <FiSearch className="text-slate-500 mr-3 w-5 h-5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by product name or tamil name..."
          className="w-full bg-transparent text-sm text-white focus:outline-none placeholder-slate-500"
        />
      </div>

      {/* Products Table */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-20 text-center text-slate-400 text-sm">
            <div className="animate-spin text-3xl mb-2">🍛</div>
            Loading products...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center text-slate-500 text-sm">
            No products found. Click &quot;Add New Product&quot; to create one!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800 uppercase tracking-wider font-bold bg-slate-900/60">
                <tr>
                  <th className="py-3.5 px-4">Item</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Available Variants (அளவு)</th>
                  <th className="py-3.5 px-4">Base Price</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-medium">
                {filtered.map((prod) => {
                  const lowestPrice = prod.variants?.[0]?.offerPrice || prod.variants?.[0]?.price || 0;
                  return (
                    <tr key={prod.id} className="hover:bg-slate-900/50 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-xl shrink-0 overflow-hidden">
                            {prod.image && prod.image !== '/placeholder.jpg' ? (
                              <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                            ) : (
                              '🌶️'
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-white text-sm">{prod.name}</div>
                            {prod.nameTa && <div className="text-[11px] text-amber-400">{prod.nameTa}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 font-semibold">
                        {prod.categoryName || 'General'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {prod.variants?.map((v: any) => (
                            <span
                              key={v.id}
                              className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[11px] font-bold"
                            >
                              {v.label} (₹{v.offerPrice || v.price})
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-black text-amber-400 text-sm">
                        ₹{lowestPrice}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            prod.isActive
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {prod.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/products/${prod.id}/edit`}
                            className="p-2 text-slate-400 hover:text-amber-400 hover:bg-slate-900 rounded-lg transition"
                            title="Edit"
                          >
                            <FiEdit2 className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(prod.id, prod.name)}
                            className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-900 rounded-lg transition"
                            title="Delete"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
