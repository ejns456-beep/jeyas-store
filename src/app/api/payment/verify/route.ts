import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getDb } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId,
    } = await request.json();

    const db = await getDb();
    const settings = (await db.prepare("SELECT razorpaySecret FROM site_settings WHERE id = 'main'").get()) as any;
    const secret = process.env.RAZORPAY_KEY_SECRET || settings?.razorpaySecret;

    // If test mode or secret configured
    let isValid = false;
    if (!secret || razorpay_order_id.startsWith('order_test_')) {
      isValid = true; // In test mode, accept
    } else {
      const generated_signature = crypto
        .createHmac('sha256', secret)
        .update(razorpay_order_id + '|' + razorpay_payment_id)
        .digest('hex');

      isValid = generated_signature === razorpay_signature;
    }

    if (!isValid) {
      return NextResponse.json({ success: false, error: 'Invalid payment signature' }, { status: 400 });
    }

    if (orderId) {
      await db.prepare(`
        UPDATE orders
        SET paymentStatus = 'paid',
            status = 'accepted',
            razorpayOrderId = ?,
            razorpayPaymentId = ?,
            updatedAt = datetime('now')
        WHERE id = ? OR orderNumber = ?
      `).run(razorpay_order_id, razorpay_payment_id, orderId, orderId);

      // Add status history
      const order = (await db.prepare('SELECT id FROM orders WHERE id = ? OR orderNumber = ?').get(orderId, orderId)) as any;
      if (order) {
        await db.prepare(`
          INSERT INTO order_status_history (id, orderId, status, message, createdAt)
          VALUES (?, ?, 'accepted', 'Payment verified via Razorpay. Order confirmed!', datetime('now'))
        `).run('hist_' + Date.now(), order.id);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Payment verified successfully',
      data: { orderId, razorpay_payment_id },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Payment verification failed' },
      { status: 500 }
    );
  }
}
