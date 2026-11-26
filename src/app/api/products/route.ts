import { NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import { getAdminFromRequest } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const db = await getDb();
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const search = searchParams.get('search');
    const featured = searchParams.get('featured');
    const active = searchParams.get('active');

    let query = `
      SELECT p.*, c.name as categoryName
      FROM products p
      LEFT JOIN categories c ON p.categoryId = c.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (categoryId) {
      query += ' AND p.categoryId = ?';
      params.push(categoryId);
    }
    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (featured === 'true') {
      query += ' AND p.isFeatured = 1';
    }
    if (active !== 'false') {
      query += ' AND p.isActive = 1';
    }

    query += ' ORDER BY p.sortOrder ASC, p.createdAt DESC';

    const products = (await db.prepare(query).all(...params)) as any[];

    // Attach variants to each product
    const variantStmt = db.prepare(
      'SELECT * FROM product_variants WHERE productId = ? AND isActive = 1 ORDER BY sortOrder ASC'
    );
    const productsWithVariants = await Promise.all(
      products.map(async (product) => ({
        ...product,
        variants: await variantStmt.all(product.id),
      }))
    );

    return NextResponse.json({ success: true, data: productsWithVariants });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const admin = getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = await getDb();
    const body = await request.json();
    const {
      name, nameTa, description, image, images, categoryId,
      isActive, isFeatured, tags, sortOrder, variants,
    } = body;

    if (!name || !categoryId) {
      return NextResponse.json(
        { success: false, error: 'Name and categoryId are required' },
        { status: 400 }
      );
    }

    const productId = generateId();
    await db.prepare(`
      INSERT INTO products (id, name, nameTa, description, image, images, categoryId, isActive, isFeatured, tags, sortOrder)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      productId,
      name,
      nameTa || '',
      description || '',
      image || '/placeholder.jpg',
      JSON.stringify(images || []),
      categoryId,
      isActive !== undefined ? (isActive ? 1 : 0) : 1,
      isFeatured ? 1 : 0,
      tags || '',
      sortOrder || 0
    );

    // Insert variants
    if (variants && Array.isArray(variants)) {
      const insertVariant = db.prepare(`
        INSERT INTO product_variants (id, productId, label, weight, unit, price, offerPrice, stock, isActive, sortOrder)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const v of variants) {
        await insertVariant.run(
          generateId(), productId, v.label, v.weight, v.unit || 'g',
          v.price, v.offerPrice || null, v.stock || 100,
          v.isActive !== undefined ? (v.isActive ? 1 : 0) : 1,
          v.sortOrder || 0
        );
      }
    }

    const product = (await db.prepare('SELECT * FROM products WHERE id = ?').get(productId)) as any;
    const productVariants = await db.prepare('SELECT * FROM product_variants WHERE productId = ?').all(productId);

    return NextResponse.json({
      success: true,
      data: { ...product, variants: productVariants },
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
