import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = await getDb();
    const customer = (await db.prepare('SELECT * FROM customers WHERE id = ?').get(id)) as any;

    if (!customer) {
      return NextResponse.json({ success: false, error: 'Customer not found' }, { status: 404 });
    }

    const orders = await db.prepare('SELECT * FROM orders WHERE customerId = ? ORDER BY createdAt DESC').all(id);

    return NextResponse.json({
      success: true,
      data: {
        ...customer,
        orders,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
