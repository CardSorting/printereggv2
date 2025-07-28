import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { imageEditRequests } from '@/lib/db/schema'
import { getImageStatus, getImageResult } from '@/lib/fal'
import { eq } from 'drizzle-orm'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid ID' },
        { status: 400 }
      )
    }

    const [savedRequest] = await db.select()
      .from(imageEditRequests)
      .where(eq(imageEditRequests.id, id))

    if (!savedRequest) {
      return NextResponse.json(
        { error: 'Request not found' },
        { status: 404 }
      )
    }

    if (savedRequest.status === 'completed' || savedRequest.status === 'failed') {
      return NextResponse.json({
        id: savedRequest.id,
        status: savedRequest.status,
        result: savedRequest.result,
        errorMessage: savedRequest.errorMessage
      })
    }

    if (savedRequest.requestId && savedRequest.status === 'queued') {
      try {
        const status = await getImageStatus(savedRequest.requestId)
        
        if (status.status === 'COMPLETED') {
          const result = await getImageResult(savedRequest.requestId)
          
          await db.update(imageEditRequests)
            .set({
              status: 'completed',
              result: result,
              updatedAt: new Date(),
            })
            .where(eq(imageEditRequests.id, id))

          return NextResponse.json({
            id: savedRequest.id,
            status: 'completed',
            result
          })
        } else if (status.status === 'FAILED') {
          await db.update(imageEditRequests)
            .set({
              status: 'failed',
              errorMessage: 'Generation failed',
              updatedAt: new Date(),
            })
            .where(eq(imageEditRequests.id, id))

          return NextResponse.json({
            id: savedRequest.id,
            status: 'failed',
            errorMessage: 'Generation failed'
          })
        }

        return NextResponse.json({
          id: savedRequest.id,
          status: 'processing',
          queueStatus: status.status
        })
      } catch (error) {
        console.error('Error checking status:', error)
        return NextResponse.json({
          id: savedRequest.id,
          status: savedRequest.status
        })
      }
    }

    return NextResponse.json({
      id: savedRequest.id,
      status: savedRequest.status,
      result: savedRequest.result,
      errorMessage: savedRequest.errorMessage
    })
  } catch (error) {
    console.error('Error in status API:', error)
    return NextResponse.json(
      { error: 'Failed to get status' },
      { status: 500 }
    )
  }
}