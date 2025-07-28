import { fal } from "@fal-ai/client"

fal.config({
  credentials: process.env.FAL_KEY!
})

export interface FluxKontextInput {
  prompt: string
  image_url: string
  guidance_scale?: number
  num_images?: number
  output_format?: 'jpeg' | 'png'
  safety_tolerance?: '1' | '2' | '3' | '4' | '5' | '6'
  aspect_ratio?: '21:9' | '16:9' | '4:3' | '3:2' | '1:1' | '2:3' | '3:4' | '9:16' | '9:21'
  sync_mode?: boolean
  seed?: number
}

export interface FluxKontextOutput {
  images: Array<{
    height: number
    url: string
    width: number
  }>
  timings: any
  seed: number
  has_nsfw_concepts: boolean[]
  prompt: string
}

export async function generateImage(input: FluxKontextInput) {
  try {
    const result = await fal.subscribe("fal-ai/flux-pro/kontext", {
      input,
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === "IN_PROGRESS") {
          update.logs.map((log) => log.message).forEach(console.log)
        }
      },
    })
    
    return result.data as FluxKontextOutput
  } catch (error) {
    console.error('Error generating image:', error)
    throw error
  }
}

export async function queueImage(input: FluxKontextInput, webhookUrl?: string) {
  try {
    const result = await fal.queue.submit("fal-ai/flux-pro/kontext", {
      input,
      webhookUrl,
    })
    
    return result.request_id
  } catch (error) {
    console.error('Error queuing image:', error)
    throw error
  }
}

export async function getImageStatus(requestId: string) {
  try {
    const status = await fal.queue.status("fal-ai/flux-pro/kontext", {
      requestId,
      logs: true,
    })
    
    return status
  } catch (error) {
    console.error('Error getting image status:', error)
    throw error
  }
}

export async function getImageResult(requestId: string) {
  try {
    const result = await fal.queue.result("fal-ai/flux-pro/kontext", {
      requestId
    })
    
    return result.data as FluxKontextOutput
  } catch (error) {
    console.error('Error getting image result:', error)
    throw error
  }
}