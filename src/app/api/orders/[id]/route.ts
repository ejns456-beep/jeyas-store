import { NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import { getAdminFromRequest } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = await getDb();

    const order = (await db.prepare(`
      SELECT o.*, c.name as customerNameFull, c.phone as customerPhoneFull
      FROM orders o
      LEFT JOIN customers c ON o.customerId = c.id
      WHERE o.id = ?
    `).get(id)) as any;

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    const items = await db.prepare('SELECT * FROM order_items WHERE orderId = ?').all(id);
    const statusHistory = await db.prepare(
      'SELECT * FROM order_status_history WHERE orderId = ? ORDER BY createdAt ASC'
    ).all(id);

    return NextResponse.json({
      success: true,
      data: { ...order, items, statusHistory },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const db = await getDb();
    const body = await request.json();
    const { status, message } = body;

    const validStatuses = ['pending', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'rejected', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const order = (await db.prepare('SELECT * FROM orders WHERE id = ?').get(id)) as any;
    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    // Update order status
    await db.prepare(
      "UPDATE orders SET status = ?, updatedAt = datetime('now') WHERE id = ?"
    ).run(status, id);

    // If delivered, mark payment as paid for COD
    if (status === 'delivered' && order.paymentMethod === 'cod') {
      await db.prepare(
        "UPDATE orders SET paymentStatus = 'paid', updatedAt = datetime('now') WHERE id = ?"
      ).run(id);
    }

    // Add status history entry
    await db.prepare(
      'INSERT INTO order_status_history (id, orderId, status, message) VALUES (?, ?, ?, ?)'
    ).run(generateId(), id, status, message || `Order status changed to ${status}`);

    const updated = (await db.prepare('SELECT * FROM orders WHERE id = ?').get(id)) as any;
    const statusHistory = await db.prepare(
      'SELECT * FROM order_status_history WHERE orderId = ? ORDER BY createdAt ASC'
    ).all(id);

    return NextResponse.json({
      success: true,
      data: { ...updated, statusHistory },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
