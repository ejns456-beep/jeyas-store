import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const data = await request.formData();
    const file: File | null = data.get('file') as unknown as File;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
    }

    // Limit to 8MB so images and short promo videos persist in the database
    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: 'File size must be under 8MB' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const mimeType = file.type || 'image/jpeg';
    const dataUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;

    return NextResponse.json({
      success: true,
      data: { url: dataUrl, filename: file.name, mimeType },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Error uploading file' },
      { status: 500 }
    );
  }
}
