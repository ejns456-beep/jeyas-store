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

    const category = await db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (!category) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: category });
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

    const existing = await db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    const { name, nameTa, image, description, sortOrder, isActive } = body;

    await db.prepare(`
      UPDATE categories SET
        name = COALESCE(?, name),
        nameTa = COALESCE(?, nameTa),
        image = COALESCE(?, image),
        description = COALESCE(?, description),
        sortOrder = COALESCE(?, sortOrder),
        isActive = COALESCE(?, isActive),
        updatedAt = datetime('now')
      WHERE id = ?
    `).run(
      name ?? null,
      nameTa ?? null,
      image ?? null,
      description ?? null,
      sortOrder ?? null,
      isActive !== undefined ? (isActive ? 1 : 0) : null,
      id
    );

    const updated = await db.prepare('SELECT * FROM categories WHERE id = ?').get(id);

    return NextResponse.json({ success: true, data: updated });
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

    const existing = await db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    // Check if any products use this category
    const productCount = ((await db.prepare(
      'SELECT COUNT(*) as count FROM products WHERE categoryId = ?'
    ).get(id)) as any).count;

    if (productCount > 0) {
      return NextResponse.json(
        { success: false, error: `Cannot delete category with ${productCount} products. Remove or reassign products first.` },
        { status: 400 }
      );
    }

    await db.prepare('DELETE FROM categories WHERE id = ?').run(id);

    return NextResponse.json({ success: true, data: { message: 'Category deleted' } });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
