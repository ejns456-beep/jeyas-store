import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getAdminFromRequest } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = await getDb();

    const order = (await db.prepare(
      'SELECT id, orderNumber, status, deliveryLatitude, deliveryLongitude, updatedAt FROM orders WHERE id = ?'
    ).get(id)) as any;

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        deliveryLatitude: order.deliveryLatitude,
        deliveryLongitude: order.deliveryLongitude,
        updatedAt: order.updatedAt,
      },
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
    const { deliveryLatitude, deliveryLongitude } = await request.json();

    if (deliveryLatitude === undefined || deliveryLongitude === undefined) {
      return NextResponse.json(
        { success: false, error: 'deliveryLatitude and deliveryLongitude are required' },
        { status: 400 }
      );
    }

    const order = await db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    await db.prepare(
      "UPDATE orders SET deliveryLatitude = ?, deliveryLongitude = ?, updatedAt = datetime('now') WHERE id = ?"
    ).run(deliveryLatitude, deliveryLongitude, id);

    return NextResponse.json({
      success: true,
      data: {
        orderId: id,
        deliveryLatitude,
        deliveryLongitude,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
