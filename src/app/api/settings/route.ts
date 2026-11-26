import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getAdminFromRequest } from '@/lib/auth';

export async function GET() {
  try {
    const db = await getDb();
    const settings = (await db.prepare("SELECT * FROM site_settings WHERE id = 'main'").get()) as any;

    if (!settings) {
      return NextResponse.json({ success: true, data: {} });
    }

    // Parse heroImages JSON if string
    let parsedHero = [];
    try {
      parsedHero = typeof settings.heroImages === 'string' ? JSON.parse(settings.heroImages) : settings.heroImages;
    } catch {
      parsedHero = [];
    }

    return NextResponse.json({
      success: true,
      data: {
        ...settings,
        heroImages: parsedHero,
        // Hide sensitive keys for public GET unless admin
        razorpaySecret: settings.razorpaySecret ? '••••••••' : '',
        whatsappApiKey: settings.whatsappApiKey ? '••••••••' : '',
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const admin = getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const db = await getDb();
    const body = await request.json();

    const allowedFields = [
      'siteName', 'siteNameTa', 'tagline', 'taglineTa', 'logo',
      'bannerImage', 'bannerTitle', 'bannerSubtitle', 'aboutText',
      'phone', 'whatsappNumber', 'email', 'address', 'city', 'pincode',
      'instagram', 'facebook', 'youtube',
      'deliveryCharge', 'freeDeliveryMin', 'minOrderAmount',
      'deliveryPerKm', 'storeLatitude', 'storeLongitude',
      'razorpayKeyId', 'razorpaySecret', 'whatsappApiKey',
      'primaryColor', 'secondaryColor', 'accentColor',
      'heroImages', 'announcement', 'isMaintenanceMode',
    ];

    const updates: string[] = [];
    const values: any[] = [];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        // If razorpaySecret or whatsappApiKey was not changed (i.e. contains masked bullets), ignore
        if ((field === 'razorpaySecret' || field === 'whatsappApiKey') && body[field].includes('••••')) {
          continue;
        }

        updates.push(`${field} = ?`);
        if (field === 'heroImages' && typeof body[field] !== 'string') {
          values.push(JSON.stringify(body[field]));
        } else if (field === 'isMaintenanceMode') {
          values.push(body[field] ? 1 : 0);
        } else {
          values.push(body[field]);
        }
      }
    }

    if (updates.length > 0) {
      updates.push("updatedAt = datetime('now')");
      const query = `UPDATE site_settings SET ${updates.join(', ')} WHERE id = 'main'`;
      await db.prepare(query).run(...values);
    }

    const updated = await db.prepare("SELECT * FROM site_settings WHERE id = 'main'").get();

    return NextResponse.json({
      success: true,
      message: 'Settings updated successfully',
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
