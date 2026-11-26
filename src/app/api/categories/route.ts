import { NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import { getAdminFromRequest } from '@/lib/auth';

export async function GET() {
  try {
    const db = await getDb();
    const categories = await db.prepare(
      'SELECT * FROM categories WHERE isActive = 1 ORDER BY sortOrder ASC, name ASC'
    ).all();

    return NextResponse.json({ success: true, data: categories });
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
    const { name, nameTa, image, description, sortOrder, isActive } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Category name is required' },
        { status: 400 }
      );
    }

    const id = generateId();
    await db.prepare(`
      INSERT INTO categories (id, name, nameTa, image, description, sortOrder, isActive)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, name, nameTa || '', image || '', description || '',
      sortOrder || 0, isActive !== undefined ? (isActive ? 1 : 0) : 1
    );

    const category = await db.prepare('SELECT * FROM categories WHERE id = ?').get(id);

    return NextResponse.json({ success: true, data: category }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
