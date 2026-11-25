import { NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';

function getCustomerId(request: Request): string | null {
  return request.headers.get('x-customer-id');
}

export async function GET(request: Request) {
  try {
    const customerId = getCustomerId(request);
    if (!customerId) {
      return NextResponse.json(
        { success: false, error: 'Customer ID required' },
        { status: 401 }
      );
    }

    const db = getDb();
    const items = db.prepare(`
      SELECT ci.*, p.name as productName, p.image as productImage,
             pv.label as variantLabel, pv.weight, pv.unit, pv.price, pv.offerPrice
      FROM cart_items ci
      JOIN products p ON ci.productId = p.id
      JOIN product_variants pv ON ci.variantId = pv.id
      WHERE ci.customerId = ?
      ORDER BY ci.createdAt DESC
    `).all(customerId);

    return NextResponse.json({ success: true, data: items });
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

    const db = getDb();
    const { productId, variantId, quantity } = await request.json();

    if (!productId || !variantId) {
      return NextResponse.json(
        { success: false, error: 'productId and variantId are required' },
        { status: 400 }
      );
    }

    // Check if already in cart
    const existing = db.prepare(
      'SELECT * FROM cart_items WHERE customerId = ? AND variantId = ?'
    ).get(customerId, variantId) as any;

    if (existing) {
      db.prepare(
        'UPDATE cart_items SET quantity = quantity + ?, updatedAt = datetime(\'now\') WHERE id = ?'
      ).run(quantity || 1, existing.id);
    } else {
      db.prepare(`
        INSERT INTO cart_items (id, customerId, productId, variantId, quantity)
        VALUES (?, ?, ?, ?, ?)
      `).run(generateId(), customerId, productId, variantId, quantity || 1);
    }

    // Return updated cart
    const items = db.prepare(`
      SELECT ci.*, p.name as productName, p.image as productImage,
             pv.label as variantLabel, pv.weight, pv.unit, pv.price, pv.offerPrice
      FROM cart_items ci
      JOIN products p ON ci.productId = p.id
      JOIN product_variants pv ON ci.variantId = pv.id
      WHERE ci.customerId = ?
      ORDER BY ci.createdAt DESC
    `).all(customerId);

    return NextResponse.json({ success: true, data: items });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const customerId = getCustomerId(request);
    if (!customerId) {
      return NextResponse.json(
        { success: false, error: 'Customer ID required' },
        { status: 401 }
      );
    }

    const db = getDb();
    const { cartItemId, quantity } = await request.json();

    if (!cartItemId || !quantity) {
      return NextResponse.json(
        { success: false, error: 'cartItemId and quantity are required' },
        { status: 400 }
      );
    }

    if (quantity < 1) {
      db.prepare('DELETE FROM cart_items WHERE id = ? AND customerId = ?').run(cartItemId, customerId);
    } else {
      db.prepare(
        'UPDATE cart_items SET quantity = ?, updatedAt = datetime(\'now\') WHERE id = ? AND customerId = ?'
      ).run(quantity, cartItemId, customerId);
    }

    const items = db.prepare(`
      SELECT ci.*, p.name as productName, p.image as productImage,
             pv.label as variantLabel, pv.weight, pv.unit, pv.price, pv.offerPrice
      FROM cart_items ci
      JOIN products p ON ci.productId = p.id
      JOIN product_variants pv ON ci.variantId = pv.id
      WHERE ci.customerId = ?
      ORDER BY ci.createdAt DESC
    `).all(customerId);

    return NextResponse.json({ success: true, data: items });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const customerId = getCustomerId(request);
    if (!customerId) {
      return NextResponse.json(
        { success: false, error: 'Customer ID required' },
        { status: 401 }
      );
    }

    const db = getDb();
    const { searchParams } = new URL(request.url);
    const cartItemId = searchParams.get('cartItemId');

    if (cartItemId) {
      db.prepare('DELETE FROM cart_items WHERE id = ? AND customerId = ?').run(cartItemId, customerId);
    } else {
      // Clear entire cart
      db.prepare('DELETE FROM cart_items WHERE customerId = ?').run(customerId);
    }

    return NextResponse.json({ success: true, data: { message: 'Item removed from cart' } });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
