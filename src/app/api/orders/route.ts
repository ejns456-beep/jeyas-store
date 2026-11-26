import { NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import { getAdminFromRequest } from '@/lib/auth';
import { calculateDeliveryDetails } from '@/lib/distance';

function getCustomerId(request: Request): string | null {
  return request.headers.get('x-customer-id');
}

async function generateOrderNumber(db: any): Promise<string> {
  const today = new Date();
  const dateStr = today.getFullYear().toString() +
    (today.getMonth() + 1).toString().padStart(2, '0') +
    today.getDate().toString().padStart(2, '0');

  const todayCount = ((await db.prepare(
    "SELECT COUNT(*) as count FROM orders WHERE orderNumber LIKE ?"
  ).get(`JHF-${dateStr}-%`)) as any).count;

  const seq = (todayCount + 1).toString().padStart(4, '0');
  return `JHF-${dateStr}-${seq}`;
}

export async function GET(request: Request) {
  try {
    const db = await getDb();
    const admin = getAdminFromRequest(request);
    const customerId = getCustomerId(request);

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    let query: string;
    let countQuery: string;
    const params: any[] = [];
    const countParams: any[] = [];

    if (admin) {
      query = `
        SELECT o.*, c.name as customerNameFull, c.phone as customerPhoneFull
        FROM orders o
        LEFT JOIN customers c ON o.customerId = c.id
        WHERE 1=1
      `;
      countQuery = 'SELECT COUNT(*) as count FROM orders WHERE 1=1';

      if (status) {
        query += ' AND o.status = ?';
        countQuery += ' AND status = ?';
        params.push(status);
        countParams.push(status);
      }
    } else if (customerId) {
      query = 'SELECT * FROM orders WHERE customerId = ?';
      countQuery = 'SELECT COUNT(*) as count FROM orders WHERE customerId = ?';
      params.push(customerId);
      countParams.push(customerId);

      if (status) {
        query += ' AND status = ?';
        countQuery += ' AND status = ?';
        params.push(status);
        countParams.push(status);
      }
    } else {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const total = ((await db.prepare(countQuery).get(...countParams)) as any).count;

    query += ' ORDER BY createdAt DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const orders = await db.prepare(query).all(...params);

    return NextResponse.json({
      success: true,
      data: {
        orders,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const customerId = getCustomerId(request);
    if (!customerId) {
      return NextResponse.json(
        { success: false, error: 'Customer ID required' },
        { status: 401 }
      );
    }

    const db = await getDb();
    const body = await request.json();
    const {
      deliveryAddress, city, pincode, customerName, customerPhone,
      whatsappNumber, latitude, longitude, notes, paymentMethod,
      paymentStatus, razorpayOrderId, razorpayPaymentId,
      items: buyNowItems,
    } = body;

    if (!deliveryAddress || !customerName || !customerPhone) {
      return NextResponse.json(
        { success: false, error: 'Delivery address, customer name and phone are required' },
        { status: 400 }
      );
    }

    // Get settings for delivery charge calculation
    const settings = (await db.prepare("SELECT * FROM site_settings WHERE id = 'main'").get()) as any;

    // Determine items: either from buy-now or from cart
    let orderItems: any[] = [];
    if (buyNowItems && Array.isArray(buyNowItems) && buyNowItems.length > 0) {
      for (const item of buyNowItems) {
        const variant = (await db.prepare(`
          SELECT pv.*, p.name as productName
          FROM product_variants pv
          JOIN products p ON pv.productId = p.id
          WHERE pv.id = ?
        `).get(item.variantId)) as any;

        if (!variant) continue;
        const price = variant.offerPrice || variant.price;
        orderItems.push({
          productId: variant.productId,
          variantId: variant.id,
          quantity: item.quantity || 1,
          price,
          total: price * (item.quantity || 1),
          productName: variant.productName,
          variantLabel: variant.label,
        });
      }
    } else {
      // From cart
      const cartItems = (await db.prepare(`
        SELECT ci.*, p.name as productName, pv.label as variantLabel,
               pv.price, pv.offerPrice
        FROM cart_items ci
        JOIN products p ON ci.productId = p.id
        JOIN product_variants pv ON ci.variantId = pv.id
        WHERE ci.customerId = ?
      `).all(customerId)) as any[];

      if (cartItems.length === 0) {
        return NextResponse.json(
          { success: false, error: 'Cart is empty' },
          { status: 400 }
        );
      }

      orderItems = cartItems.map((item) => {
        const price = item.offerPrice || item.price;
        return {
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          price,
          total: price * item.quantity,
          productName: item.productName,
          variantLabel: item.variantLabel,
        };
      });
    }

    if (orderItems.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid items for order' },
        { status: 400 }
      );
    }

    const totalAmount = orderItems.reduce((sum, item) => sum + item.total, 0);
    const { deliveryFee: deliveryCharge } = calculateDeliveryDetails({
      subtotal: totalAmount,
      deliveryCharge: settings?.deliveryCharge,
      freeDeliveryMin: settings?.freeDeliveryMin,
      deliveryPerKm: settings?.deliveryPerKm,
      storeLatitude: settings?.storeLatitude,
      storeLongitude: settings?.storeLongitude,
      customerLatitude: latitude ?? null,
      customerLongitude: longitude ?? null,
    });
    const grandTotal = totalAmount + deliveryCharge;

    const orderId = generateId();
    const orderNumber = await generateOrderNumber(db);
    const resolvedPaymentStatus = paymentStatus || 'pending';
    const resolvedStatus = resolvedPaymentStatus === 'paid' ? 'accepted' : 'pending';

    await db.prepare(`
      INSERT INTO orders (id, orderNumber, customerId, status, totalAmount, deliveryCharge, grandTotal,
        paymentMethod, paymentStatus, razorpayOrderId, razorpayPaymentId,
        deliveryAddress, city, pincode, customerName, customerPhone,
        whatsappNumber, latitude, longitude, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderId, orderNumber, customerId, resolvedStatus, totalAmount, deliveryCharge, grandTotal,
      paymentMethod || 'cod', resolvedPaymentStatus, razorpayOrderId || null, razorpayPaymentId || null,
      deliveryAddress, city || '', pincode || '',
      customerName, customerPhone, whatsappNumber || '', latitude || null, longitude || null,
      notes || ''
    );

    // Insert order items
    const insertItem = db.prepare(`
      INSERT INTO order_items (id, orderId, productId, variantId, quantity, price, total, productName, variantLabel)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of orderItems) {
      await insertItem.run(
        generateId(), orderId, item.productId, item.variantId,
        item.quantity, item.price, item.total, item.productName, item.variantLabel
      );
    }

    // Add initial status history
    await db.prepare(
      'INSERT INTO order_status_history (id, orderId, status, message) VALUES (?, ?, ?, ?)'
    ).run(generateId(), orderId, resolvedStatus, resolvedStatus === 'accepted' ? 'Payment verified & order confirmed' : 'Order placed successfully');

    // Clear cart if ordered from cart
    if (!buyNowItems) {
      await db.prepare('DELETE FROM cart_items WHERE customerId = ?').run(customerId);
    }

    const order = (await db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId)) as any;
    const items = await db.prepare('SELECT * FROM order_items WHERE orderId = ?').all(orderId);

    return NextResponse.json({
      success: true,
      data: { ...order, items },
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
