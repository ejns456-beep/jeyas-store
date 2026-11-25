'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { FiCheckCircle, FiClock, FiTruck, FiPackage, FiMapPin, FiPhone, FiArrowLeft } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

interface StatusStep {
  key: string;
  label: string;
  labelTa: string;
  icon: any;
  desc: string;
}

const ORDER_STEPS: StatusStep[] = [
  { key: 'pending', label: 'Order Placed', labelTa: 'ஆர்டர் பெறப்பட்டது', icon: FiClock, desc: 'We have received your order' },
  { key: 'accepted', label: 'Accepted', labelTa: 'ஏற்றுக்கொள்ளப்பட்டது', icon: FiCheckCircle, desc: 'Order confirmed by kitchen' },
  { key: 'preparing', label: 'Preparing', labelTa: 'தயாராகிறது', icon: FiPackage, desc: 'Fresh homemade packing in progress' },
  { key: 'out_for_delivery', label: 'Out for Delivery', labelTa: 'டெலிவரிக்கு புறப்பட்டது', icon: FiTruck, desc: 'Delivery partner on the way' },
  { key: 'delivered', label: 'Delivered', labelTa: 'டெலிவரி முடிந்தது', icon: FiCheckCircle, desc: 'Enjoy your homemade food!' },
];

export default function OrderTrackingDetailPage() {
  const params = useParams();
  const orderNumber = params?.orderNumber as string;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(orderNumber)}`);
      const data = await res.json();
      if (data.success && data.data) {
        setOrder(data.data);
      } else {
        setError(data.error || 'Order not found');
      }
    } catch (err: any) {
      setError(err.message || 'Error loading tracking details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderNumber) {
      fetchOrder();
      // Auto-poll status every 15 seconds for live updates
      const interval = setInterval(fetchOrder, 15000);
      return () => clearInterval(interval);
    }
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="animate-spin text-4xl mb-4">📍</div>
        <p className="font-bold text-stone-600">Fetching live tracking information...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-stone-900 mb-2">Order Not Found</h2>
        <p className="text-stone-500 mb-6">{error || 'Please check your order number and try again.'}</p>
        <Link href="/track" className="px-6 py-2.5 bg-amber-600 text-white rounded-full font-bold">
          Search Another Order
        </Link>
      </div>
    );
  }

  // Calculate active step index
  const statusOrder = ['pending', 'accepted', 'preparing', 'out_for_delivery', 'delivered'];
  let currentStepIdx = statusOrder.indexOf(order.status);
  if (currentStepIdx === -1) currentStepIdx = 0;

  const isCancelled = order.status === 'cancelled' || order.status === 'rejected';

  // Google Maps link if coordinates available
  const customerMapUrl = order.latitude && order.longitude
    ? `https://www.google.com/maps?q=${order.latitude},${order.longitude}`
    : null;

  const deliveryBoyMapUrl = order.deliveryLatitude && order.deliveryLongitude
    ? `https://www.google.com/maps?q=${order.deliveryLatitude},${order.deliveryLongitude}`
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <Link href="/products" className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-amber-700 mb-2">
            <FiArrowLeft /> Back to Store
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
              Order #{order.orderNumber}
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-amber-100 text-amber-800">
              {order.status}
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Placed on: {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        {/* WhatsApp updates */}
        {order.whatsappNumber && (
          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/${order.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello! Checking on Order #${order.orderNumber}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow transition"
            >
              <FaWhatsapp className="w-4 h-4" /> WhatsApp Status
            </a>
          </div>
        )}
      </div>

      {/* Cancelled Banner */}
      {isCancelled ? (
        <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-700">
          <h3 className="font-bold text-lg mb-1">Order {order.status.toUpperCase()}</h3>
          <p className="text-sm">This order has been {order.status}. If you have any questions, please contact our support.</p>
        </div>
      ) : (
        /* Progress Stepper */
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm">
          <h2 className="font-extrabold text-stone-900 text-lg mb-6">
            Live Order Status / தற்போதைய நிலை
          </h2>

          <div className="relative">
            {/* Desktop Stepper */}
            <div className="hidden sm:grid sm:grid-cols-5 gap-2 relative">
              {ORDER_STEPS.map((step, idx) => {
                const isPassed = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                const IconComponent = step.icon;

                return (
                  <div key={step.key} className="flex flex-col items-center text-center space-y-2">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all ${
                        isCurrent
                          ? 'bg-amber-600 text-white ring-4 ring-amber-100 shadow-md animate-pulse'
                          : isPassed
                          ? 'bg-green-600 text-white'
                          : 'bg-stone-100 text-stone-400'
                      }`}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div className="font-bold text-xs text-stone-900">{step.label}</div>
                    <div className="text-[11px] text-amber-800 font-semibold">{step.labelTa}</div>
                  </div>
                );
              })}
            </div>

            {/* Mobile Vertical Stepper */}
            <div className="sm:hidden space-y-6">
              {ORDER_STEPS.map((step, idx) => {
                const isPassed = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                const IconComponent = step.icon;

                return (
                  <div key={step.key} className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                        isCurrent
                          ? 'bg-amber-600 text-white ring-4 ring-amber-100'
                          : isPassed
                          ? 'bg-green-600 text-white'
                          : 'bg-stone-100 text-stone-400'
                      }`}
                    >
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-stone-900">{step.label}</div>
                      <div className="text-xs text-amber-800 font-semibold">{step.labelTa}</div>
                      <div className="text-xs text-stone-500 mt-0.5">{step.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Live Delivery Location & GPS Tracking */}
      {(deliveryBoyMapUrl || customerMapUrl) && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-3xl border border-amber-200/80 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-amber-900 font-extrabold text-base">
            <FiMapPin className="text-amber-600 w-5 h-5" />
            <span>Delivery GPS Coordinates / நேரடி லொகேஷன்</span>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            {deliveryBoyMapUrl && (
              <a
                href={deliveryBoyMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow flex items-center gap-1.5 transition"
              >
                🚚 View Delivery Partner Live Location on Google Maps
              </a>
            )}

            {customerMapUrl && (
              <a
                href={customerMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white hover:bg-stone-50 border border-stone-300 text-stone-700 text-xs font-bold px-4 py-2.5 rounded-full shadow-sm flex items-center gap-1.5 transition"
              >
                🏠 View Customer Drop-off Address on Google Maps
              </a>
            )}
          </div>
        </div>
      )}

      {/* Order Items & Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4">
          <h3 className="font-extrabold text-stone-900 text-base border-b border-stone-100 pb-3">
            Items Ordered ({order.items?.length || 0})
          </h3>
          <div className="space-y-3">
            {order.items?.map((item: any) => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <div>
                  <div className="font-bold text-stone-900">{item.productName}</div>
                  <div className="text-xs text-stone-500">{item.variantLabel} × {item.quantity}</div>
                </div>
                <div className="font-bold text-stone-900">₹{item.total}</div>
              </div>
            ))}
          </div>

          <div className="border-t border-stone-100 pt-3 space-y-1.5 text-xs text-stone-600">
            <div className="flex justify-between">
              <span>Items Total</span>
              <span className="font-bold text-stone-900">₹{order.totalAmount}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span>{order.deliveryCharge === 0 ? 'FREE' : `₹${order.deliveryCharge}`}</span>
            </div>
            <div className="border-t border-stone-200 pt-2 flex justify-between font-black text-base text-stone-900">
              <span>Total Paid / Payable</span>
              <span className="text-amber-700 font-black">₹{order.grandTotal}</span>
            </div>
          </div>
        </div>

        {/* Delivery Details */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4">
          <h3 className="font-extrabold text-stone-900 text-base border-b border-stone-100 pb-3">
            Customer & Delivery Info
          </h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-xs font-semibold text-stone-400 block">Recipient</span>
              <span className="font-bold text-stone-900">{order.customerName}</span>
            </div>
            <div>
              <span className="text-xs font-semibold text-stone-400 block">Phone</span>
              <span className="font-bold text-stone-900">{order.customerPhone}</span>
            </div>
            <div>
              <span className="text-xs font-semibold text-stone-400 block">Delivery Address</span>
              <span className="text-stone-700">{order.deliveryAddress} {order.city ? `, ${order.city}` : ''} {order.pincode}</span>
            </div>
            <div>
              <span className="text-xs font-semibold text-stone-400 block">Payment Method</span>
              <span className="font-bold text-stone-900 uppercase">{order.paymentMethod} ({order.paymentStatus})</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
