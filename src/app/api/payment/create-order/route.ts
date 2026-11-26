import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import Razorpay from 'razorpay';

export async function POST(request: Request) {
  try {
    const { amount, currency = 'INR', receipt, notes } = await request.json();

    if (!amount || amount <= 0) {
      return NextResponse.json({ success: false, error: 'Valid amount required' }, { status: 400 });
    }

    const db = await getDb();
    const settings = (await db.prepare("SELECT razorpayKeyId, razorpaySecret FROM site_settings WHERE id = 'main'").get()) as any;

    const key_id = process.env.RAZORPAY_KEY_ID || settings?.razorpayKeyId;
    const key_secret = process.env.RAZORPAY_KEY_SECRET || settings?.razorpaySecret;

    if (!key_id || !key_secret) {
      // Mock / Test mode if not configured yet
      return NextResponse.json({
        success: true,
        data: {
          id: 'order_test_' + Date.now(),
          amount: Math.round(amount * 100),
          currency,
          receipt: receipt || 'rcpt_' + Date.now(),
          status: 'created',
          testMode: true,
          keyId: 'rzp_test_placeholder',
        },
      });
    }

    const razorpay = new Razorpay({
      key_id,
      key_secret,
    });

    const options = {
      amount: Math.round(amount * 100), // Razorpay accepts in paise
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      payment_capture: 1,
      notes: notes || {},
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({
      success: true,
      data: {
        ...order,
        keyId: key_id,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Error creating Razorpay order' },
      { status: 500 }
    );
  }
}
