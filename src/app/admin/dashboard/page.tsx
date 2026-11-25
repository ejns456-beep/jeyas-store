'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminFetch } from '@/lib/admin-auth';
import {
  FiShoppingBag,
  FiDollarSign,
  FiClock,
  FiUsers,
  FiBox,
  FiArrowRight,
  FiEye,
  FiCheckCircle,
  FiTruck,
  FiPlus
} from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await adminFetch('/api/admin/dashboard');
      const data = await res.json();
      if (data.success && data.data) {
        setStats(data.data);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleQuickStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const res = await adminFetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Order status updated to ${newStatus}`);
        fetchDashboard();
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="animate-spin text-4xl mb-3">🍛</div>
        <p className="text-slate-400 font-semibold text-sm">Loading admin dashboard...</p>
      </div>
    );
  }

  const kpis = [
    {
      title: 'Total Revenue',
      value: `₹${stats?.stats?.revenue || 0}`,
      icon: FiDollarSign,
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
    },
    {
      title: 'Total Orders',
      value: stats?.stats?.totalOrders || 0,
      icon: FiShoppingBag,
      color: 'from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30',
    },
    {
      title: 'Pending Orders',
      value: stats?.stats?.pendingOrders || 0,
      icon: FiClock,
      color: 'from-rose-500/20 to-red-500/20 text-rose-400 border-rose-500/30',
    },
    {
      title: 'Total Customers',
      value: stats?.stats?.totalCustomers || 0,
      icon: FiUsers,
      color: 'from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30',
    },
    {
      title: 'Active Products',
      value: stats?.stats?.totalProducts || 0,
      icon: FiBox,
      color: 'from-purple-500/20 to-violet-500/20 text-purple-400 border-purple-500/30',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Real-time status of orders, food preparation, and store metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/products/new"
            className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition flex items-center gap-1.5"
          >
            <FiPlus className="w-4 h-4" /> Add New Product
          </Link>
          <Link
            href="/admin/orders"
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl transition"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className={`bg-slate-950 p-5 rounded-2xl border ${kpi.color} space-y-2`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400">{kpi.title}</span>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white">
                {kpi.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Orders Section */}
      <div className="bg-slate-950 rounded-3xl border border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <FiShoppingBag className="text-amber-500" /> Recent Incoming Orders
            </h2>
            <p className="text-xs text-slate-400">புதிய மற்றும் நிலுவையில் உள்ள ஆர்டர்கள்</p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-bold text-amber-500 hover:text-amber-400 flex items-center gap-1"
          >
            View All Orders <FiArrowRight />
          </Link>
        </div>

        {stats?.recentOrders?.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-sm">
            No orders placed yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800 uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-3">Order #</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Phone</th>
                  <th className="py-3 px-3">Total</th>
                  <th className="py-3 px-3">Payment</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Quick Action</th>
                  <th className="py-3 px-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {stats?.recentOrders?.map((ord: any) => (
                  <tr key={ord.id} className="hover:bg-slate-900/50 transition">
                    <td className="py-3 px-3 font-bold text-white whitespace-nowrap">
                      {ord.orderNumber}
                    </td>
                    <td className="py-3 px-3 text-slate-200">
                      {ord.customerName}
                    </td>
                    <td className="py-3 px-3 text-slate-400">
                      {ord.customerPhone}
                    </td>
                    <td className="py-3 px-3 font-bold text-amber-400">
                      ₹{ord.grandTotal}
                    </td>
                    <td className="py-3 px-3">
                      <span className="uppercase text-[11px] font-bold text-slate-300">
                        {ord.paymentMethod} ({ord.paymentStatus})
                      </span>
                    </td>
                    <td className="py-3 px-3">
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
                    <td className="py-3 px-3">
                      {ord.status === 'pending' && (
                        <button
                          onClick={() => handleQuickStatusChange(ord.id, 'accepted')}
                          className="bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg transition"
                        >
                          Accept
                        </button>
                      )}
                      {ord.status === 'accepted' && (
                        <button
                          onClick={() => handleQuickStatusChange(ord.id, 'preparing')}
                          className="bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg transition"
                        >
                          Mark Preparing
                        </button>
                      )}
                      {ord.status === 'preparing' && (
                        <button
                          onClick={() => handleQuickStatusChange(ord.id, 'out_for_delivery')}
                          className="bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg transition"
                        >
                          Dispatch
                        </button>
                      )}
                      {ord.status === 'out_for_delivery' && (
                        <button
                          onClick={() => handleQuickStatusChange(ord.id, 'delivered')}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg transition"
                        >
                          Delivered
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <Link
                        href={`/admin/orders/${ord.id}`}
                        className="text-slate-400 hover:text-white p-1 inline-block"
                        title="View Full Order"
                      >
                        <FiEye className="w-4 h-4" />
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
