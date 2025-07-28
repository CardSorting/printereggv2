import { NextRequest, NextResponse } from 'next/server';
import { deleteImage } from '@/lib/backblaze';

export async function DELETE(request: NextRequest) {
  try {
    const { fileId, fileName } = await request.json();
    
    if (!fileId || !fileName) {
      return NextResponse.json(
        { error: 'fileId and fileName are required' },
        { status: 400 }
      );
    }
    
    await deleteImage(fileId, fileName);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete image' },
      { status: 500 }
    );
  }
}