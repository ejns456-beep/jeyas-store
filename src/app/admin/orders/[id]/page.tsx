'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { adminFetch } from '@/lib/admin-auth';
import {
  FiArrowLeft,
  FiUser,
  FiPhone,
  FiMapPin,
  FiDollarSign,
  FiClock,
  FiSend,
  FiCheckCircle,
  FiNavigation,
  FiPrinter
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [deliveryLat, setDeliveryLat] = useState('');
  const [deliveryLng, setDeliveryLng] = useState('');
  const [updatingLocation, setUpdatingLocation] = useState(false);

  const fetchOrder = async () => {
    try {
      const res = await adminFetch(`/api/orders/${id}`);
      const data = await res.json();
      if (data.success && data.data) {
        setOrder(data.data);
        setNewStatus(data.data.status);
        if (data.data.deliveryLatitude) setDeliveryLat(data.data.deliveryLatitude.toString());
        if (data.data.deliveryLongitude) setDeliveryLng(data.data.deliveryLongitude.toString());
      }
    } catch {
      toast.error('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchOrder();
  }, [id]);

  // Handle Order Status Change
  const handleStatusUpdate = async () => {
    if (!newStatus || newStatus === order.status) return;
    setUpdating(true);

    try {
      const res = await adminFetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Status updated to ${newStatus.toUpperCase()}`);
        fetchOrder();

        // Prompt / Trigger WhatsApp update automatically
        handleSendWhatsApp(newStatus);
      } else {
        toast.error(data.error || 'Failed to update status');
      }
    } catch {
      toast.error('Error updating order');
    } finally {
      setUpdating(false);
    }
  };

  // Send WhatsApp Notification to Customer
  const handleSendWhatsApp = async (statusToSend?: string) => {
    try {
      const res = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          status: statusToSend || order.status,
        }),
      });
      const data = await res.json();
      if (data.success && data.data?.whatsappUrl) {
        // Open WhatsApp web or app in a new window
        window.open(data.data.whatsappUrl, '_blank');
        toast.success('📱 WhatsApp notification launched!');
      }
    } catch {
      toast.error('Failed to trigger WhatsApp message');
    }
  };

  // Update Delivery Partner Live GPS Location
  const handleCaptureCurrentGps = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setDeliveryLat(lat.toString());
        setDeliveryLng(lng.toString());
        await saveDeliveryLocation(lat, lng);
      },
      (err) => toast.error('GPS error: ' + err.message),
      { enableHighAccuracy: true }
    );
  };

  const saveDeliveryLocation = async (lat: number, lng: number) => {
    setUpdatingLocation(true);
    try {
      const res = await adminFetch(`/api/orders/${id}/location`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deliveryLatitude: lat,
          deliveryLongitude: lng,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('📍 Delivery live GPS location updated! Customer can now see it on their tracking page.');
        fetchOrder();
      }
    } catch {
      toast.error('Failed to update location');
    } finally {
      setUpdatingLocation(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <div className="animate-spin text-3xl mb-2">🍛</div>
        Loading order details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Order not found</h2>
        <Link href="/admin/orders" className="text-amber-500 font-bold hover:underline">
          Back to Orders
        </Link>
      </div>
    );
  }

  const customerMapUrl = order.latitude && order.longitude
    ? `https://www.google.com/maps?q=${order.latitude},${order.longitude}`
    : null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-amber-400 mb-2"
          >
            <FiArrowLeft /> Back to All Orders
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Order #{order.orderNumber}
            </h1>
            <span
              className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                order.status === 'delivered'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : order.status === 'pending'
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
              }`}
            >
              {order.status}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Created on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSendWhatsApp()}
            className="bg-green-600 hover:bg-green-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow transition flex items-center gap-2"
          >
            <FaWhatsapp className="w-4 h-4" /> Send WhatsApp Update
          </button>
          <button
            onClick={() => window.print()}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3 py-2.5 rounded-xl transition flex items-center gap-1.5"
          >
            <FiPrinter /> Print Bill
          </button>
        </div>
      </div>

      {/* Status Controller Panel */}
      <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-base font-black text-white flex items-center gap-2">
          <FiClock className="text-amber-500" /> Update Order Status & Notify Customer
        </h2>

        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 flex-1 w-full"
          >
            <option value="pending">⏳ Pending (புதிய ஆர்டர் - பெறப்பட்டது)</option>
            <option value="accepted">✅ Accepted (உறுதிசெய்யப்பட்டது / சமையலுக்கு அனுப்பப்பட்டது)</option>
            <option value="preparing">🍲 Preparing (உணவு / மசாலா தயாராகிறது)</option>
            <option value="out_for_delivery">🚚 Out for Delivery (டெலிவரிக்கு புறப்பட்டது)</option>
            <option value="delivered">🎉 Delivered (வெற்றிகரமாக வழங்கப்பட்டது)</option>
            <option value="cancelled">❌ Cancelled (ரத்து செய்யப்பட்டது)</option>
          </select>

          <button
            onClick={handleStatusUpdate}
            disabled={updating || newStatus === order.status}
            className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-white font-extrabold px-6 py-2.5 rounded-xl text-sm transition shadow-lg shadow-amber-600/20 disabled:opacity-50"
          >
            {updating ? 'Updating...' : 'Save Status & Notify WhatsApp'}
          </button>
        </div>
      </div>

      {/* Live GPS Delivery Location Panel */}
      <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <FiNavigation className="text-amber-500" /> Live Delivery Tracking (GPS Location)
            </h2>
            <p className="text-xs text-slate-400">
              Share real-time delivery coordinates so customer can see live delivery movement.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCaptureCurrentGps}
            disabled={updatingLocation}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5"
          >
            <FiMapPin /> Update Live GPS to My Location
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">
              Delivery Latitude
            </label>
            <input
              type="text"
              value={deliveryLat}
              onChange={(e) => setDeliveryLat(e.target.value)}
              placeholder="e.g. 9.9252"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">
              Delivery Longitude
            </label>
            <input
              type="text"
              value={deliveryLng}
              onChange={(e) => setDeliveryLng(e.target.value)}
              placeholder="e.g. 78.1198"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        {deliveryLat && deliveryLng && (
          <div className="flex gap-2">
            <button
              onClick={() => saveDeliveryLocation(parseFloat(deliveryLat), parseFloat(deliveryLng))}
              disabled={updatingLocation}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl"
            >
              Save Custom GPS Coordinates
            </button>
            <a
              href={`https://www.google.com/maps?q=${deliveryLat},${deliveryLng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1"
            >
              Open in Google Maps 🗺️
            </a>
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer Information */}
        <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="font-black text-white text-base border-b border-slate-800 pb-3 flex items-center gap-2">
            <FiUser className="text-amber-500" /> Customer Information
          </h3>
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-500 font-bold block">Customer Name</span>
              <span className="text-slate-200 text-sm font-bold">{order.customerName}</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block">Phone Number</span>
              <a href={`tel:${order.customerPhone}`} className="text-amber-400 font-bold text-sm hover:underline">
                {order.customerPhone}
              </a>
            </div>
            {order.whatsappNumber && (
              <div>
                <span className="text-slate-500 font-bold block">WhatsApp</span>
                <span className="text-green-400 font-bold text-sm">{order.whatsappNumber}</span>
              </div>
            )}
            <div>
              <span className="text-slate-500 font-bold block">Delivery Address</span>
              <p className="text-slate-300 text-sm leading-relaxed">
                {order.deliveryAddress} {order.city ? `, ${order.city}` : ''} {order.pincode}
              </p>
            </div>
            {customerMapUrl && (
              <div className="pt-2">
                <a
                  href={customerMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-xl font-bold"
                >
                  <FiMapPin /> Open Customer Address on Google Maps
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Order Items & Totals */}
        <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="font-black text-white text-base border-b border-slate-800 pb-3 flex items-center gap-2">
            <FiDollarSign className="text-amber-500" /> Order Summary
          </h3>
          <div className="space-y-3 text-xs">
            {order.items?.map((item: any) => (
              <div key={item.id} className="flex justify-between items-center py-1 border-b border-slate-900">
                <div>
                  <div className="font-bold text-slate-200">{item.productName}</div>
                  <div className="text-slate-500">{item.variantLabel} × {item.quantity}</div>
                </div>
                <div className="font-bold text-slate-200">₹{item.total}</div>
              </div>
            ))}
            <div className="pt-2 space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span>₹{order.totalAmount}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Delivery Charge</span>
                <span>₹{order.deliveryCharge}</span>
              </div>
              <div className="flex justify-between text-base font-black text-white pt-2 border-t border-slate-800">
                <span>Total Amount</span>
                <span className="text-amber-400 text-lg">₹{order.grandTotal}</span>
              </div>
              <div className="flex justify-between text-slate-400 pt-1">
                <span>Payment</span>
                <span className="font-bold text-slate-300 uppercase">{order.paymentMethod} ({order.paymentStatus})</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
