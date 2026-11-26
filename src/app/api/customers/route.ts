import { NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import { getAdminFromRequest } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const admin = getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const db = await getDb();
    const customers = await db.prepare(`
      SELECT c.*, 
        (SELECT COUNT(*) FROM orders WHERE customerId = c.id) as orderCount,
        (SELECT COALESCE(SUM(grandTotal), 0) FROM orders WHERE customerId = c.id AND paymentStatus = 'paid') as totalSpent
      FROM customers c
      ORDER BY c.createdAt DESC
    `).all();

    return NextResponse.json({ success: true, data: customers });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const db = await getDb();
    const body = await request.json();
    const { name, phone, email, whatsappNumber, address, city, pincode, latitude, longitude } = body;

    if (!phone) {
      return NextResponse.json({ success: false, error: 'Phone number is required' }, { status: 400 });
    }

    let customer = (await db.prepare('SELECT * FROM customers WHERE phone = ?').get(phone)) as any;

    if (!customer) {
      const id = generateId();
      await db.prepare(`
        INSERT INTO customers (id, name, phone, email, whatsappNumber, address, city, pincode, latitude, longitude)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        name || 'Customer',
        phone,
        email || '',
        whatsappNumber || phone,
        address || '',
        city || '',
        pincode || '',
        latitude || null,
        longitude || null
      );
      customer = await db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
    } else {
      // Update details if provided
      await db.prepare(`
        UPDATE customers
        SET name = COALESCE(NULLIF(?, ''), name),
            email = COALESCE(NULLIF(?, ''), email),
            whatsappNumber = COALESCE(NULLIF(?, ''), whatsappNumber),
            address = COALESCE(NULLIF(?, ''), address),
            city = COALESCE(NULLIF(?, ''), city),
            pincode = COALESCE(NULLIF(?, ''), pincode),
            latitude = COALESCE(?, latitude),
            longitude = COALESCE(?, longitude),
            updatedAt = datetime('now')
        WHERE id = ?
      `).run(name || '', email || '', whatsappNumber || '', address || '', city || '', pincode || '', latitude || null, longitude || null, customer.id);
      customer = await db.prepare('SELECT * FROM customers WHERE id = ?').get(customer.id);
    }

    return NextResponse.json({ success: true, data: customer });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
