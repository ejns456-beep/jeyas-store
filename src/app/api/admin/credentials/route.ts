import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDb } from '@/lib/db';
import { getAdminFromRequest, signToken } from '@/lib/auth';

export async function PUT(request: Request) {
  try {
    const adminPayload = getAdminFromRequest(request);
    if (!adminPayload || !adminPayload.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { currentPassword, newUsername, newPassword, newName } = await request.json();

    if (!currentPassword) {
      return NextResponse.json(
        { success: false, error: 'Current password is required to make changes' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const admin = (await db.prepare('SELECT * FROM admins WHERE id = ?').get(adminPayload.id)) as any;

    if (!admin) {
      return NextResponse.json(
        { success: false, error: 'Admin account not found' },
        { status: 404 }
      );
    }

    const isPasswordValid = bcrypt.compareSync(currentPassword, admin.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, error: 'Current password is incorrect' },
        { status: 401 }
      );
    }

    const updatedUsername = newUsername?.trim() || admin.username;
    const updatedName = newName?.trim() || admin.name;
    const updatedPasswordHash =
      newPassword && newPassword.trim().length >= 4
        ? bcrypt.hashSync(newPassword.trim(), 10)
        : admin.password;

    if (newPassword && newPassword.trim().length > 0 && newPassword.trim().length < 4) {
      return NextResponse.json(
        { success: false, error: 'New password must be at least 4 characters long' },
        { status: 400 }
      );
    }

    await db.prepare(
      'UPDATE admins SET username = ?, password = ?, name = ? WHERE id = ?'
    ).run(updatedUsername, updatedPasswordHash, updatedName, admin.id);

    const newToken = signToken({ id: admin.id, username: updatedUsername, role: 'admin' });

    return NextResponse.json({
      success: true,
      message: 'Admin login credentials updated successfully',
      data: {
        token: newToken,
        admin: {
          id: admin.id,
          username: updatedUsername,
          name: updatedName,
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
