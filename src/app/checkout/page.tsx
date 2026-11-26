'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { calculateDeliveryDetails } from '@/lib/distance';
import { FiMapPin, FiPhone, FiUser, FiTruck, FiCreditCard, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import toast from 'react-hot-toast';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart, getCartTotal, customer, setCustomer, settings } = useStore();

  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [whatsappNumber, setWhatsappNumber] = useState(customer?.whatsappNumber || '');
  const [address, setAddress] = useState(customer?.address || '');
  const [city, setCity] = useState(customer?.city || '');
  const [pincode, setPincode] = useState(customer?.pincode || '');
  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    customer?.latitude && customer?.longitude
      ? { lat: customer.latitude, lng: customer.longitude }
      : null
  );
  const [locationLoading, setLocationLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'razorpay'>('cod');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!whatsappNumber && phone) {
      setWhatsappNumber(phone);
    }
  }, [phone, whatsappNumber]);

  const subtotal = getCartTotal();
  const { deliveryFee, distanceKm } = calculateDeliveryDetails({
    subtotal,
    deliveryCharge: settings.deliveryCharge,
    freeDeliveryMin: settings.freeDeliveryMin,
    deliveryPerKm: settings.deliveryPerKm,
    storeLatitude: settings.storeLatitude,
    storeLongitude: settings.storeLongitude,
    customerLatitude: location?.lat ?? null,
    customerLongitude: location?.lng ?? null,
  });
  const grandTotal = subtotal + deliveryFee;

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-stone-900 mb-2">No items to checkout</h2>
        <button
          onClick={() => router.push('/products')}
          className="mt-4 px-6 py-2.5 bg-amber-600 text-white rounded-full font-bold"
        >
          Go to Products
        </button>
      </div>
    );
  }

  // Detect GPS location
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocationLoading(false);
        toast.success('📍 Delivery GPS Location captured successfully!');
      },
      (err) => {
        setLocationLoading(false);
        toast.error('Unable to fetch location: ' + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !phone.trim() || !address.trim()) {
      toast.error('Please fill in Name, Phone, and Delivery Address');
      return;
    }

    if (phone.replace(/\D/g, '').length < 10) {
      toast.error('Please enter a valid 10-digit phone number');
      return;
    }

    setPlacing(true);

    try {
      // 1. Create / Update Customer Record
      const custRes = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          whatsappNumber: whatsappNumber || phone,
          address,
          city,
          pincode,
          latitude: location?.lat,
          longitude: location?.lng,
        }),
      });
      const custData = await custRes.json();
      if (!custData.success || !custData.data) {
        throw new Error(custData.error || 'Failed to save customer details');
      }
      const customerRecord = custData.data;
      setCustomer(customerRecord);

      // 2. Prepare Order Payload
      const orderPayload = {
        customerId: customerRecord.id,
        customerName: name,
        customerPhone: phone,
        whatsappNumber: whatsappNumber || phone,
        deliveryAddress: address,
        city,
        pincode,
        latitude: location?.lat || null,
        longitude: location?.lng || null,
        notes,
        totalAmount: subtotal,
        deliveryCharge: deliveryFee,
        discount: 0,
        grandTotal,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
        items: cart.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
          price: i.price,
          total: i.price * i.quantity,
          productName: i.name,
          variantLabel: i.variantLabel,
        })),
      };

      // If COD, create order directly
      if (paymentMethod === 'cod') {
        const orderRes = await fetch('/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-customer-id': customerRecord.id,
          },
          body: JSON.stringify(orderPayload),
        });

        const orderData = await orderRes.json();
        if (!orderData.success) {
          throw new Error(orderData.error || 'Failed to place order');
        }

        const newOrder = orderData.data;

        // Trigger WhatsApp Notification
        fetch('/api/whatsapp/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: newOrder.id,
            status: 'pending',
          }),
        }).catch(() => {});

        clearCart();
        toast.success('🎉 Order placed successfully!');
        router.push(`/track/${newOrder.orderNumber}`);
        return;
      }

      // If Razorpay online payment
      if (paymentMethod === 'razorpay') {
        const rzpRes = await fetch('/api/payment/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: grandTotal,
            receipt: 'rcpt_' + Date.now(),
          }),
        });

        const rzpData = await rzpRes.json();
        if (!rzpData.success) {
          throw new Error(rzpData.error || 'Failed to initialize payment gateway');
        }

        const rzpOrder = rzpData.data;

        // Ensure Razorpay script is loaded
        if (!rzpOrder.testMode && typeof window.Razorpay === 'undefined') {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Failed to load Razorpay Checkout'));
            document.body.appendChild(script);
          });
        }

        // If test mode placeholder (keys not entered yet)
        if (rzpOrder.testMode) {
          // Fallback to placing order with Razorpay test tag
          const orderRes = await fetch('/api/orders', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-customer-id': customerRecord.id,
            },
            body: JSON.stringify({
              ...orderPayload,
              paymentStatus: 'paid (Test Gateway)',
              razorpayOrderId: rzpOrder.id,
            }),
          });
          const orderData = await orderRes.json();
          clearCart();
          toast.success('Payment simulated successfully! Order confirmed.');
          router.push(`/track/${orderData.data.orderNumber}`);
          return;
        }

        // Real Razorpay Checkout modal
        const options = {
          key: rzpOrder.keyId,
          amount: rzpOrder.amount,
          currency: 'INR',
          name: settings.siteName || "Jaya's Homemade Food and Masalas",
          description: `Order Payment for ${cart.length} items`,
          order_id: rzpOrder.id,
          handler: async function (response: any) {
            try {
              // 1. Verify payment signature on backend
              const verifyRes = await fetch('/api/payment/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              });
              const verifyData = await verifyRes.json();
              if (!verifyData.success) {
                toast.error(verifyData.error || 'Payment verification failed');
                setPlacing(false);
                return;
              }

              // 2. Place confirmed & paid order
              const finalOrderRes = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'x-customer-id': customerRecord.id,
                },
                body: JSON.stringify({
                  ...orderPayload,
                  paymentStatus: 'paid',
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                }),
              });

              const finalData = await finalOrderRes.json();
              if (finalData.success && finalData.data) {
                fetch('/api/whatsapp/send', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    orderId: finalData.data.id,
                    status: 'accepted',
                  }),
                }).catch(() => {});

                clearCart();
                toast.success('🎉 Payment successful! Order confirmed.');
                router.push(`/track/${finalData.data.orderNumber}`);
              } else {
                toast.error(finalData.error || 'Order creation failed after payment');
              }
            } catch (err: any) {
              toast.error(err.message || 'Error confirming paid order');
            } finally {
              setPlacing(false);
            }
          },
          modal: {
            ondismiss: function () {
              setPlacing(false);
              toast.error('Payment cancelled or window closed');
            },
          },
          prefill: {
            name,
            contact: phone,
          },
          theme: {
            color: '#D97706',
          },
        };

        const rzpInstance = new window.Razorpay(options);
        rzpInstance.on('payment.failed', function (response: any) {
          setPlacing(false);
          toast.error(response?.error?.description || 'Payment failed. Please try again.');
        });
        rzpInstance.open();
        return;
      }
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-black text-stone-900 tracking-tight">
            Checkout / ஆர்டர் உறுதிசெய்தல்
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            Fill in delivery details and choose your preferred payment method.
          </p>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Customer Details Form */}
          <div className="lg:col-span-2 space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm">
            <h2 className="font-extrabold text-lg text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-3">
              <FiUser className="text-amber-600" /> Customer & Delivery Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Full Name / பெயர் *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Senthil Kumar"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Phone Number / கைபேசி எண் *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1 flex items-center gap-1.5">
                  <FaWhatsapp className="text-green-600" /> WhatsApp Number (for Order Updates)
                </label>
                <input
                  type="tel"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="WhatsApp number for status updates"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  City / ஊர்
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Madurai, Chennai, Coimbatore"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">
                Full Delivery Address / முகவரி *
              </label>
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House No., Street Name, Landmark, Area..."
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Pincode / அஞ்சல் குறியீடு
                </label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="e.g. 625001"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              {/* GPS Location Button */}
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  GPS Location for Fast Delivery
                </label>
                <button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={locationLoading}
                  className={`w-full py-2.5 px-4 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    location
                      ? 'bg-green-50 text-green-800 border-green-500'
                      : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                  }`}
                >
                  <FiMapPin className="w-4 h-4" />
                  {locationLoading
                    ? 'Fetching GPS...'
                    : location
                    ? `✓ Location Added (${location.lat.toFixed(4)}, ${location.lng.toFixed(4)})`
                    : '📍 Share My Exact Location'}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">
                Delivery Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Leave with security, call before arrival"
                className="w-full px-4 py-2 rounded-xl border border-stone-200 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            {/* Payment Options Selection */}
            <div className="pt-4 border-t border-stone-100 space-y-3">
              <h3 className="font-extrabold text-stone-900 text-sm">
                Choose Payment Method / பணம் செலுத்தும் முறை:
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Cash on Delivery */}
                <label
                  className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-amber-600 bg-amber-50/50 shadow-sm'
                      : 'border-stone-200 hover:border-amber-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <div className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                      <FiTruck className="text-amber-700" /> Cash on Delivery (COD)
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Pay with cash or UPI at the time of delivery.
                    </p>
                  </div>
                </label>

                {/* Razorpay Online */}
                <label
                  className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'razorpay'
                      ? 'border-amber-600 bg-amber-50/50 shadow-sm'
                      : 'border-stone-200 hover:border-amber-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="razorpay"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    className="mt-1 text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <div className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                      <FiCreditCard className="text-amber-700" /> UPI / Cards / NetBanking
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Instant & secure checkout via Razorpay (GPay, PhonePe, Paytm, Cards).
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Checkout Order Summary */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4">
              <h2 className="font-extrabold text-stone-900 text-base border-b border-stone-100 pb-3">
                Order Items ({cart.length})
              </h2>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.variantId} className="flex justify-between items-center text-xs">
                    <div>
                      <div className="font-bold text-stone-800">{item.name}</div>
                      <div className="text-stone-500">
                        {item.variantLabel} × {item.quantity}
                      </div>
                    </div>
                    <span className="font-extrabold text-stone-900">
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-stone-100 pt-3 space-y-2 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-stone-900">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>
                    Delivery
                    {distanceKm !== null && (
                      <span className="text-[11px] text-amber-700 ml-1">
                        ({distanceKm} km × ₹{settings.deliveryPerKm ?? 10}/km)
                      </span>
                    )}
                  </span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-green-600 font-bold">FREE</span>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>
                <div className="border-t border-stone-200 pt-2 flex justify-between font-black text-base text-stone-900">
                  <span>Total Payable</span>
                  <span className="text-amber-700 text-xl">₹{grandTotal}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={placing}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white py-4 px-6 rounded-2xl font-black shadow-lg shadow-amber-300 transition-all text-base disabled:opacity-50"
              >
                {placing ? 'Placing Order...' : 'Confirm & Place Order 🍛'}
              </button>

              <p className="text-[11px] text-center text-stone-400">
                🔒 Safe & Secure 100% Homemade Guarantee
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
