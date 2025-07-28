import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { imageEditRequests } from '@/lib/db/schema'
import { queueImage, FluxKontextInput } from '@/lib/fal'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt, image_url, webhookUrl, ...options } = body as FluxKontextInput & { webhookUrl?: string }

    if (!prompt || !image_url) {
      return NextResponse.json(
        { error: 'Prompt and image_url are required' },
        { status: 400 }
      )
    }

    const requestId = await queueImage({
      prompt,
      image_url,
      ...options
    }, webhookUrl)

    const [savedRequest] = await db.insert(imageEditRequests).values({
      prompt,
      imageUrl: image_url,
      guidanceScale: options.guidance_scale || 3.5,
      numImages: options.num_images || 1,
      outputFormat: options.output_format || 'jpeg',
      safetyTolerance: options.safety_tolerance || '2',
      aspectRatio: options.aspect_ratio,
      syncMode: options.sync_mode || false,
      seed: options.seed,
      requestId,
      status: 'queued',
    }).returning()

    return NextResponse.json({
      id: savedRequest.id,
      requestId,
      status: 'queued'
    })
  } catch (error) {
    console.error('Error in queue API:', error)
    return NextResponse.json(
      { error: 'Failed to queue image' },
      { status: 500 }
    )
  }
}