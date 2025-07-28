'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface GeneratedImage {
  height: number
  url: string
  width: number
}

interface GenerationResult {
  id: number
  status: string
  result?: {
    images: GeneratedImage[]
    seed: number
    prompt: string
  }
  errorMessage?: string
}

export default function ImageEditor() {
  const [prompt, setPrompt] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [guidanceScale, setGuidanceScale] = useState(3.5)
  const [aspectRatio, setAspectRatio] = useState('1:1')
  const [safetyTolerance, setSafetyTolerance] = useState('2')
  const [numImages, setNumImages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<GenerationResult | null>(null)

  const handleGenerate = async () => {
    if (!prompt || !imageUrl) {
      alert('Please provide both a prompt and image URL')
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          image_url: imageUrl,
          guidance_scale: guidanceScale,
          aspect_ratio: aspectRatio,
          safety_tolerance: safetyTolerance,
          num_images: numImages,
          sync_mode: true,
        }),
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate image')
      }

      setResult(data)
    } catch (error) {
      console.error('Error generating image:', error)
      alert(error instanceof Error ? error.message : 'Failed to generate image')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>FLUX.1 Kontext Image Editor</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="imageUrl">Source Image URL</Label>
            <Input
              id="imageUrl"
              placeholder="https://example.com/image.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="prompt">Edit Prompt</Label>
            <Textarea
              id="prompt"
              placeholder="Put a donut next to the flour..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="guidanceScale">Guidance Scale</Label>
              <Input
                id="guidanceScale"
                type="number"
                min="1"
                max="20"
                step="0.5"
                value={guidanceScale}
                onChange={(e) => setGuidanceScale(parseFloat(e.target.value))}
              />
            </div>

            <div>
              <Label htmlFor="numImages">Number of Images</Label>
              <Input
                id="numImages"
                type="number"
                min="1"
                max="4"
                value={numImages}
                onChange={(e) => setNumImages(parseInt(e.target.value))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Aspect Ratio</Label>
              <Select value={aspectRatio} onValueChange={setAspectRatio}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="21:9">21:9</SelectItem>
                  <SelectItem value="16:9">16:9</SelectItem>
                  <SelectItem value="4:3">4:3</SelectItem>
                  <SelectItem value="3:2">3:2</SelectItem>
                  <SelectItem value="1:1">1:1</SelectItem>
                  <SelectItem value="2:3">2:3</SelectItem>
                  <SelectItem value="3:4">3:4</SelectItem>
                  <SelectItem value="9:16">9:16</SelectItem>
                  <SelectItem value="9:21">9:21</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Safety Tolerance</Label>
              <Select value={safetyTolerance} onValueChange={setSafetyTolerance}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 (Most Strict)</SelectItem>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                  <SelectItem value="4">4</SelectItem>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="6">6 (Most Permissive)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            onClick={handleGenerate} 
            disabled={loading || !prompt || !imageUrl}
            className="w-full"
          >
            {loading ? 'Generating...' : 'Generate Edited Image'}
          </Button>
        </CardContent>
      </Card>

      {imageUrl && (
        <Card>
          <CardHeader>
            <CardTitle>Source Image</CardTitle>
          </CardHeader>
          <CardContent>
            <img 
              src={imageUrl} 
              alt="Source" 
              className="max-w-full h-auto rounded-lg"
              onError={(e) => {
                e.currentTarget.src = '/placeholder-image.jpg'
              }}
            />
          </CardContent>
        </Card>
      )}

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Images</CardTitle>
          </CardHeader>
          <CardContent>
            {result.status === 'completed' && result.result ? (
              <div className="space-y-4">
                <div className="grid gap-4">
                  {result.result.images.map((image, index) => (
                    <div key={index} className="space-y-2">
                      <img 
                        src={image.url} 
                        alt={`Generated ${index + 1}`}
                        className="max-w-full h-auto rounded-lg"
                      />
                      <p className="text-sm text-gray-600">
                        Dimensions: {image.width} × {image.height}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="text-sm text-gray-600">
                  <p>Seed: {result.result.seed}</p>
                  <p>Prompt: "{result.result.prompt}"</p>
                </div>
              </div>
            ) : result.status === 'failed' ? (
              <div className="text-red-600">
                Error: {result.errorMessage || 'Unknown error occurred'}
              </div>
            ) : (
              <div className="text-blue-600">
                Status: {result.status}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}