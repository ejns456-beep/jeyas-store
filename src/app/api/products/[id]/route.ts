import { NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import { getAdminFromRequest } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();

    const product = db.prepare(`
      SELECT p.*, c.name as categoryName
      FROM products p
      LEFT JOIN categories c ON p.categoryId = c.id
      WHERE p.id = ?
    `).get(id) as any;

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    const variants = db.prepare(
      'SELECT * FROM product_variants WHERE productId = ? ORDER BY sortOrder ASC'
    ).all(id);

    return NextResponse.json({
      success: true,
      data: { ...product, variants },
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
    const db = getDb();
    const body = await request.json();

    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    const {
      name, nameTa, description, image, images, categoryId,
      isActive, isFeatured, tags, sortOrder, variants: bodyVariants,
    } = body;

    db.prepare(`
      UPDATE products SET
        name = COALESCE(?, name),
        nameTa = COALESCE(?, nameTa),
        description = COALESCE(?, description),
        image = COALESCE(?, image),
        images = COALESCE(?, images),
        categoryId = COALESCE(?, categoryId),
        isActive = COALESCE(?, isActive),
        isFeatured = COALESCE(?, isFeatured),
        tags = COALESCE(?, tags),
        sortOrder = COALESCE(?, sortOrder),
        updatedAt = datetime('now')
      WHERE id = ?
    `).run(
      name ?? null,
      nameTa ?? null,
      description ?? null,
      image ?? null,
      images ? JSON.stringify(images) : null,
      categoryId ?? null,
      isActive !== undefined ? (isActive ? 1 : 0) : null,
      isFeatured !== undefined ? (isFeatured ? 1 : 0) : null,
      tags ?? null,
      sortOrder ?? null,
      id
    );

    // Update product variants if provided
    if (Array.isArray(bodyVariants) && bodyVariants.length > 0) {
      db.prepare('DELETE FROM product_variants WHERE productId = ?').run(id);
      const insertVariant = db.prepare(`
        INSERT INTO product_variants (id, productId, label, weight, unit, price, offerPrice, stock, isActive, sortOrder)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      bodyVariants.forEach((v: any, idx: number) => {
        insertVariant.run(
          v.id || generateId(),
          id,
          v.label || '250g Pack',
          Number(v.weight) || 250,
          v.unit || 'g',
          Number(v.price) || 0,
          v.offerPrice !== undefined && v.offerPrice !== null && v.offerPrice !== '' ? Number(v.offerPrice) : null,
          Number(v.stock) || 100,
          v.isActive !== undefined ? (v.isActive ? 1 : 0) : 1,
          idx + 1
        );
      });
    }

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as any;
    const variants = db.prepare('SELECT * FROM product_variants WHERE productId = ?').all(id);

    return NextResponse.json({
      success: true,
      data: { ...updated, variants },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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
    const db = getDb();

    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    db.prepare('DELETE FROM product_variants WHERE productId = ?').run(id);
    db.prepare('DELETE FROM products WHERE id = ?').run(id);

    return NextResponse.json({ success: true, data: { message: 'Product deleted' } });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
