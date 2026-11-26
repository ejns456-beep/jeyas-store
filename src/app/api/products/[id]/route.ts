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

    const product = (await db.prepare(`
      SELECT p.*, c.name as categoryName
      FROM products p
      LEFT JOIN categories c ON p.categoryId = c.id
      WHERE p.id = ?
    `).get(id)) as any;

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    const variants = await db.prepare(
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
    const db = await getDb();
    const body = await request.json();

    const existing = await db.prepare('SELECT * FROM products WHERE id = ?').get(id);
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

    await db.prepare(`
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
      await db.prepare('DELETE FROM product_variants WHERE productId = ?').run(id);
      const insertVariant = db.prepare(`
        INSERT INTO product_variants (id, productId, label, weight, unit, price, offerPrice, stock, isActive, sortOrder)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (let idx = 0; idx < bodyVariants.length; idx++) {
        const v = bodyVariants[idx];
        await insertVariant.run(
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
      }
    }

    const updated = (await db.prepare('SELECT * FROM products WHERE id = ?').get(id)) as any;
    const variants = await db.prepare('SELECT * FROM product_variants WHERE productId = ?').all(id);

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
    const db = await getDb();

    const existing = await db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    await db.prepare('DELETE FROM product_variants WHERE productId = ?').run(id);
    await db.prepare('DELETE FROM products WHERE id = ?').run(id);

    return NextResponse.json({ success: true, data: { message: 'Product deleted' } });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
