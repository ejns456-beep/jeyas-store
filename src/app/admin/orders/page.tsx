'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminFetch } from '@/lib/admin-auth';
import { FiSearch, FiFilter, FiEye, FiPhone, FiMapPin, FiClock } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const url = `/api/orders${statusFilter ? `?status=${statusFilter}` : ''}`;
      const res = await adminFetch(url);
      const data = await res.json();
      if (data.success && data.data) {
        setOrders(Array.isArray(data.data) ? data.data : (data.data.orders || []));
      }
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const filteredOrders = orders.filter((o) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.includes(q)
    );
  });

  const statuses = [
    { label: 'All Orders', value: '' },
    { label: 'Pending (புதியவை)', value: 'pending' },
    { label: 'Accepted (உறுதி)', value: 'accepted' },
    { label: 'Preparing (தயாராகிறது)', value: 'preparing' },
    { label: 'Out for Delivery (புறப்பட்டது)', value: 'out_for_delivery' },
    { label: 'Delivered (முடிந்தது)', value: 'delivered' },
    { label: 'Cancelled (ரத்து)', value: 'cancelled' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Order Management / ஆர்டர்கள்
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
            Accept orders, change progress status, dispatch food & notify customers via WhatsApp.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order number, customer name, or phone..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => setStatusFilter(s.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                statusFilter === s.value
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-20 text-center text-slate-400 text-sm">
            <div className="animate-spin text-3xl mb-2">🍛</div>
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-20 text-center text-slate-500 text-sm">
            No matching orders found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800 uppercase tracking-wider font-bold bg-slate-900/60">
                <tr>
                  <th className="py-3.5 px-4">Order #</th>
                  <th className="py-3.5 px-4">Customer Details</th>
                  <th className="py-3.5 px-4">Items / Details</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-medium">
                {filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-900/50 transition">
                    <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                      {ord.orderNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-200">{ord.customerName}</div>
                      <div className="text-slate-400 flex items-center gap-1 mt-0.5">
                        <FiPhone className="w-3 h-3 text-amber-500" /> {ord.customerPhone}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-xs mt-0.5">
                        {ord.deliveryAddress}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      {ord.items && ord.items.length > 0 ? (
                        <div className="space-y-0.5">
                          {ord.items.slice(0, 2).map((it: any) => (
                            <div key={it.id} className="text-[11px]">
                              {it.productName} ({it.variantLabel}) × {it.quantity}
                            </div>
                          ))}
                          {ord.items.length > 2 && (
                            <div className="text-[10px] text-amber-400">
                              +{ord.items.length - 2} more items
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-500">Order items</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-black text-amber-400 text-sm">
                      ₹{ord.grandTotal}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="uppercase text-[11px] font-bold text-slate-300">
                        {ord.paymentMethod}
                      </span>
                      <div className="text-[10px] text-slate-500">({ord.paymentStatus})</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-black uppercase ${
                          ord.status === 'delivered'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : ord.status === 'pending'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : ord.status === 'accepted'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/admin/orders/${ord.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600/20 text-amber-400 hover:bg-amber-600 hover:text-white rounded-lg font-bold text-xs transition"
                      >
                        <FiEye /> View & Manage
                      </Link>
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
