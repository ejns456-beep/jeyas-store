import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    const db = await getDb();

    const order = (await db.prepare(`
      SELECT id, orderNumber, status, totalAmount, deliveryCharge, grandTotal,
             paymentMethod, paymentStatus, customerName, deliveryAddress, city, pincode,
             deliveryLatitude, deliveryLongitude, createdAt, updatedAt
      FROM orders WHERE orderNumber = ?
    `).get(orderNumber)) as any;

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    const items = await db.prepare(
      'SELECT productName, variantLabel, quantity, price, total FROM order_items WHERE orderId = ?'
    ).all(order.id);

    const statusHistory = await db.prepare(
      'SELECT status, message, createdAt FROM order_status_history WHERE orderId = ? ORDER BY createdAt ASC'
    ).all(order.id);

    return NextResponse.json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: order.totalAmount,
        deliveryCharge: order.deliveryCharge,
        grandTotal: order.grandTotal,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        customerName: order.customerName,
        deliveryAddress: order.deliveryAddress,
        city: order.city,
        pincode: order.pincode,
        deliveryLatitude: order.deliveryLatitude,
        deliveryLongitude: order.deliveryLongitude,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        items,
        statusHistory,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
