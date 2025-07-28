import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { imageEditRequests } from '@/lib/db/schema'
import { generateImage, FluxKontextInput } from '@/lib/fal'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt, image_url, ...options } = body as FluxKontextInput

    if (!prompt || !image_url) {
      return NextResponse.json(
        { error: 'Prompt and image_url are required' },
        { status: 400 }
      )
    }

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
      status: 'processing',
    }).returning()

    try {
      const result = await generateImage({
        prompt,
        image_url,
        ...options
      })

      await db.update(imageEditRequests)
        .set({
          status: 'completed',
          result: result,
          updatedAt: new Date(),
        })
        .where({ id: savedRequest.id })

      return NextResponse.json({
        id: savedRequest.id,
        status: 'completed',
        result
      })
    } catch (error) {
      await db.update(imageEditRequests)
        .set({
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
          updatedAt: new Date(),
        })
        .where({ id: savedRequest.id })

      throw error
    }
  } catch (error) {
    console.error('Error in generate API:', error)
    return NextResponse.json(
      { error: 'Failed to generate image' },
      { status: 500 }
    )
  }
}