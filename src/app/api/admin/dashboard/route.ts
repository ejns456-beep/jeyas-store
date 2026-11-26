import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getAdminFromRequest } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const admin = getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = await getDb();

    const totalOrders = ((await db.prepare('SELECT COUNT(*) as count FROM orders').get()) as any).count;
    const revenue = ((await db.prepare('SELECT COALESCE(SUM(grandTotal), 0) as total FROM orders WHERE paymentStatus = ?').get('paid')) as any).total;
    const pendingOrders = ((await db.prepare("SELECT COUNT(*) as count FROM orders WHERE status = 'pending'").get()) as any).count;
    const totalCustomers = ((await db.prepare('SELECT COUNT(*) as count FROM customers').get()) as any).count;
    const totalProducts = ((await db.prepare('SELECT COUNT(*) as count FROM products').get()) as any).count;

    const recentOrders = await db.prepare(`
      SELECT o.*, c.name as customerNameFull, c.phone as customerPhoneFull
      FROM orders o
      LEFT JOIN customers c ON o.customerId = c.id
      ORDER BY o.createdAt DESC
      LIMIT 10
    `).all();

    return NextResponse.json({
      success: true,
      data: {
        totalOrders,
        revenue,
        pendingOrders,
        totalCustomers,
        totalProducts,
        recentOrders,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
