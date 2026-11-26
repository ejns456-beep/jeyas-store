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

    const db = await getDb();
    const favorites = await db.prepare(`
      SELECT f.*, p.name as productName, p.image as productImage,
             p.description, p.categoryId, c.name as categoryName
      FROM favorites f
      JOIN products p ON f.productId = p.id
      LEFT JOIN categories c ON p.categoryId = c.id
      WHERE f.customerId = ?
      ORDER BY f.createdAt DESC
    `).all(customerId);

    // Attach variants to each favorite product
    const variantStmt = db.prepare(
      'SELECT * FROM product_variants WHERE productId = ? AND isActive = 1 ORDER BY sortOrder ASC'
    );
    const favoritesWithVariants = await Promise.all(
      (favorites as any[]).map(async (fav) => ({
        ...fav,
        variants: await variantStmt.all(fav.productId),
      }))
    );

    return NextResponse.json({ success: true, data: favoritesWithVariants });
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
    const { productId } = await request.json();

    if (!productId) {
      return NextResponse.json(
        { success: false, error: 'productId is required' },
        { status: 400 }
      );
    }

    // Toggle: remove if exists, add if not
    const existing = await db.prepare(
      'SELECT * FROM favorites WHERE customerId = ? AND productId = ?'
    ).get(customerId, productId);

    let isFavorite: boolean;
    if (existing) {
      await db.prepare('DELETE FROM favorites WHERE customerId = ? AND productId = ?').run(customerId, productId);
      isFavorite = false;
    } else {
      await db.prepare('INSERT INTO favorites (id, customerId, productId) VALUES (?, ?, ?)').run(
        generateId(), customerId, productId
      );
      isFavorite = true;
    }

    return NextResponse.json({
      success: true,
      data: { productId, isFavorite },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
