'use client';

import React, { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-auth';
import { FiUsers, FiSearch, FiPhone, FiMapPin, FiShoppingBag } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    adminFetch('/api/customers')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setCustomers(data.data);
        }
      })
      .catch(() => toast.error('Failed to load customers'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.phone.includes(q) || (c.city && c.city.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Customer Directory / வாடிக்கையாளர்கள் ({customers.length})
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
          View registered customer details, total orders, phone numbers and saved addresses.
        </p>
      </div>

      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center">
        <FiSearch className="text-slate-500 mr-3 w-5 h-5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by customer name, phone, city..."
          className="w-full bg-transparent text-sm text-white focus:outline-none placeholder-slate-500"
        />
      </div>

      <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-20 text-center text-slate-400">Loading customers...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center text-slate-500 text-sm">No customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800 uppercase tracking-wider font-bold bg-slate-900/60">
                <tr>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Phone / WhatsApp</th>
                  <th className="py-3.5 px-4">Address & City</th>
                  <th className="py-3.5 px-4">Total Orders</th>
                  <th className="py-3.5 px-4">Total Spent</th>
                  <th className="py-3.5 px-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-medium">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-900/50 transition">
                    <td className="py-3.5 px-4 font-bold text-white text-sm">
                      {c.name}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-amber-400 font-bold">{c.phone}</div>
                      {c.whatsappNumber && c.whatsappNumber !== c.phone && (
                        <div className="text-[11px] text-green-400">WA: {c.whatsappNumber}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-xs truncate">
                      {c.address ? `${c.address}, ${c.city || ''} ${c.pincode || ''}` : 'Not provided'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-800 text-slate-200 px-2.5 py-1 rounded-full font-bold">
                        {c.orderCount || 0} orders
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-black text-amber-400">
                      ₹{c.totalSpent || 0}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
