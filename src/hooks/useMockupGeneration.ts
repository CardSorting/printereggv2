'use client'

import { useState, useCallback } from 'react'
import { MockupConfiguration } from '@/types/product'
import { getProductById } from '@/data/products'

interface GeneratedMockup {
  height: number
  url: string
  width: number
}

interface MockupResult {
  id: number
  status: string
  result?: {
    images: GeneratedMockup[]
    seed: number
    prompt: string
  }
  errorMessage?: string
}

interface MockupGenerationOptions {
  guidanceScale?: number
  numImages?: number
  safetyTolerance?: string
  customPrompt?: string
}

export function useMockupGeneration() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<MockupResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const generateMockupPrompt = useCallback((
    configuration: MockupConfiguration, 
    customPrompt?: string
  ): string => {
    const product = getProductById(configuration.productType)
    const template = product?.mockupTemplates.find(t => t.id === configuration.templateId)
    
    if (!product || !template) {
      throw new Error('Invalid product configuration')
    }

    const basePrompts = {
      'mug': `A professional product photo of a ${configuration.color} coffee mug on a clean background, studio lighting, high quality, commercial photography`,
      't-shirt': `A ${configuration.color} t-shirt mockup ${template.name.includes('model') ? 'worn by a model' : 'laid flat'}, clean background, professional product photography`,
      'poster': `A framed poster mockup ${template.name.includes('wall') ? 'hanging on a modern wall' : 'with professional framing'}, clean composition, interior design photography`,
      'phone-case': `A ${configuration.color} phone case mockup for ${configuration.size}, ${template.name.includes('hand') ? 'held in hand' : 'showing back view'}, clean background, product photography`,
      'tote-bag': `A ${configuration.color} canvas tote bag mockup ${template.name.includes('shoulder') ? 'on shoulder' : 'front view'}, clean background, lifestyle photography`,
      'hoodie': `A ${configuration.color} pullover hoodie mockup ${template.name.includes('worn') ? 'being worn' : 'front view'}, clean background, apparel photography`,
      'canvas': `A ${configuration.color} canvas print mockup, gallery wall setting, professional art photography`,
      'pillow': `A ${configuration.color} throw pillow mockup, home decor setting, lifestyle photography`
    }

    let prompt = basePrompts[configuration.productType] || `A ${configuration.productType} mockup, professional product photography`
    
    if (customPrompt?.trim()) {
      prompt += `, ${customPrompt.trim()}`
    }

    prompt += ', photorealistic, high resolution, commercial quality'
    
    return prompt
  }, [])

  const generateMockup = useCallback(async (
    configuration: MockupConfiguration,
    options: MockupGenerationOptions = {}
  ) => {
    if (!configuration.designImage) {
      setError('Design image is required')
      return
    }

    const product = getProductById(configuration.productType)
    const variant = product?.variants.find(v => v.id === configuration.variantId)
    const template = product?.mockupTemplates.find(t => t.id === configuration.templateId)

    if (!product || !variant || !template) {
      setError('Invalid product configuration')
      return
    }

    setLoading(true)
    setResult(null)
    setError(null)

    try {
      const prompt = generateMockupPrompt(configuration, options.customPrompt)
      
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt,
          image_url: configuration.designImage,
          guidance_scale: options.guidanceScale || 3.5,
          aspect_ratio: variant.aspectRatio,
          safety_tolerance: options.safetyTolerance || '2',
          num_images: options.numImages || 1,
          sync_mode: true,
          // Kontext parameters for better product placement
          context_strength: 0.8,
          preserve_composition: true,
          product_type: configuration.productType,
          template_id: configuration.templateId,
          design_area: template.designArea,
          // Additional metadata
          product_color: configuration.color,
          product_size: configuration.size,
          template_name: template.name
        }),
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate mockup')
      }

      setResult(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate mockup'
      setError(errorMessage)
      setResult({
        id: Date.now(),
        status: 'failed',
        errorMessage
      })
    } finally {
      setLoading(false)
    }
  }, [generateMockupPrompt])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
    setLoading(false)
  }, [])

  return {
    loading,
    result,
    error,
    generateMockup,
    reset
  }
}