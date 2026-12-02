import { NextResponse } from 'next/server';
import connectDB from '../../../../../lib/mongodb';
import ChatMessage from '../../../../../models/ChatMessage';
import { requireAdmin } from '../../../../../lib/security';
import { PRIVATE_NO_STORE_HEADERS } from '../../../../../lib/cache';

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await connectDB();

    const pendingCount = await ChatMessage.countDocuments({ 
      isQuestion: true,
      status: 'pending'
    });

    return NextResponse.json({ pendingCount }, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (error) {
    console.error('Get pending count error:', error);
    return NextResponse.json({ error: 'Failed to get pending count' }, { status: 500 });
  }
}
