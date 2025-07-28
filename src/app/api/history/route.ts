import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { imageEditRequests } from '@/lib/db/schema'
import { desc } from 'drizzle-orm'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const requests = await db.select()
      .from(imageEditRequests)
      .orderBy(desc(imageEditRequests.createdAt))
      .limit(limit)
      .offset(offset)

    return NextResponse.json({
      requests: requests.map(req => ({
        id: req.id,
        prompt: req.prompt,
        status: req.status,
        createdAt: req.createdAt,
        updatedAt: req.updatedAt,
        result: req.result
      }))
    })
  } catch (error) {
    console.error('Error in history API:', error)
    return NextResponse.json(
      { error: 'Failed to get history' },
      { status: 500 }
    )
  }
}