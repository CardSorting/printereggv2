'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sparkles, Download, Share2, Wand2, ImageIcon, Settings, Clock, CheckCircle } from 'lucide-react'
import { getProductById } from '@/data/products'
import { MockupConfiguration } from '@/types/product'
import LoadingSpinner from './LoadingSpinner'
import MobileImageViewer from './MobileImageViewer'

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

interface MockupPreviewProps {
  configuration: MockupConfiguration
}

export default function MockupPreview({ configuration }: MockupPreviewProps) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<MockupResult | null>(null)
  const [viewerOpen, setViewerOpen] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [customPrompt, setCustomPrompt] = useState('')
  const [guidanceScale, setGuidanceScale] = useState(3.5)
  const [numImages, setNumImages] = useState(1)
  const [safetyTolerance, setSafetyTolerance] = useState('2')

  const product = getProductById(configuration.productType)
  const variant = product?.variants.find(v => v.id === configuration.variantId)
  const template = product?.mockupTemplates.find(t => t.id === configuration.templateId)

  if (!product || !variant || !template) {
    return <div>Configuration incomplete</div>
  }

  const generateMockupPrompt = useCallback(() => {
    const basePrompts = {
      'mug': `A professional product photo of a ${configuration.color} coffee mug on a clean background, studio lighting, high quality, commercial photography`,
      't-shirt': `A ${configuration.color} t-shirt mockup ${template.name.includes('model') ? 'worn by a model' : 'laid flat'}, clean background, professional product photography`,
      'poster': `A framed poster mockup ${template.name.includes('wall') ? 'hanging on a modern wall' : 'with professional framing'}, clean composition, interior design photography`,
      'phone-case': `A ${configuration.color} phone case mockup for ${configuration.size}, ${template.name.includes('hand') ? 'held in hand' : 'showing back view'}, clean background, product photography`,
      'tote-bag': `A ${configuration.color} canvas tote bag mockup ${template.name.includes('shoulder') ? 'on shoulder' : 'front view'}, clean background, lifestyle photography`,
      'hoodie': `A ${configuration.color} pullover hoodie mockup ${template.name.includes('worn') ? 'being worn' : 'front view'}, clean background, apparel photography`
    }

    let prompt = basePrompts[configuration.productType] || `A ${configuration.productType} mockup, professional product photography`
    
    if (customPrompt.trim()) {
      prompt += `, ${customPrompt.trim()}`
    }

    prompt += ', photorealistic, high resolution, commercial quality'
    
    return prompt
  }, [configuration, template, customPrompt])

  const handleGenerateMockup = async () => {
    if (!configuration.designImage) {
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const prompt = generateMockupPrompt()
      
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt,
          image_url: configuration.designImage,
          guidance_scale: guidanceScale,
          aspect_ratio: variant.aspectRatio,
          safety_tolerance: safetyTolerance,
          num_images: numImages,
          sync_mode: true,
          // Kontext parameters for better product placement
          context_strength: 0.8,
          preserve_composition: true,
          product_type: configuration.productType,
          template_id: configuration.templateId,
          design_area: template.designArea
        }),
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate mockup')
      }

      setResult(data)
    } catch (error) {
      console.error('Error generating mockup:', error)
      setResult({
        id: Date.now(),
        status: 'failed',
        errorMessage: error instanceof Error ? error.message : 'Failed to generate mockup'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-3">
          <span className="text-3xl">{product.icon}</span>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Generate Your Mockup
          </h2>
        </div>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Preview and generate your {product.name.toLowerCase()} mockup with AI-powered realistic placement.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuration Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="w-5 h-5" />
              <span>Mockup Configuration</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Product:</span>
                  <div className="text-gray-600">{product.name}</div>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Variant:</span>
                  <div className="text-gray-600">{variant.name}</div>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Template:</span>
                  <div className="text-gray-600">{template.name}</div>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Color:</span>
                  <div className="text-gray-600 capitalize">{configuration.color}</div>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Size:</span>
                  <div className="text-gray-600">{configuration.size}</div>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Aspect Ratio:</span>
                  <div className="text-gray-600">{variant.aspectRatio}</div>
                </div>
              </div>
            </div>

            {configuration.designImage && (
              <div>
                <Label className="text-sm font-medium text-gray-700">Your Design</Label>
                <div className="mt-2 border rounded-lg overflow-hidden">
                  <img 
                    src={configuration.designImage} 
                    alt="Design preview" 
                    className="w-full h-32 object-cover"
                  />
                </div>
              </div>
            )}

            {/* AI Enhancement Prompt */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">AI Enhancement Prompt (Optional)</Label>
              <Textarea
                placeholder="Add specific styling requests (e.g., 'vintage filter', 'bright studio lighting', 'lifestyle setting')..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                rows={3}
                className="resize-none text-sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Generation Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Wand2 className="w-5 h-5" />
              <span>Generation Settings</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center justify-between">
                  <span>AI Creativity Level</span>
                  <span className="text-sm text-gray-500">{guidanceScale}</span>
                </Label>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="0.5"
                  value={guidanceScale}
                  onChange={(e) => setGuidanceScale(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Precise</span>
                  <span>Creative</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Number of Variations</Label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4].map((num) => (
                    <button
                      key={num}
                      onClick={() => setNumImages(num)}
                      className={`flex-1 py-2 px-4 rounded-lg border-2 transition-all ${
                        numImages === num
                          ? 'border-purple-500 bg-purple-50 text-purple-700'
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Content Safety</Label>
                <Select value={safetyTolerance} onValueChange={setSafetyTolerance}>
                  <SelectTrigger className="border-2 focus:border-purple-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">🔒 Strict</SelectItem>
                    <SelectItem value="2">🛡️ High</SelectItem>
                    <SelectItem value="3">⚖️ Balanced</SelectItem>
                    <SelectItem value="4">🔓 Moderate</SelectItem>
                    <SelectItem value="5">🌟 Flexible</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button 
              onClick={handleGenerateMockup} 
              disabled={loading || !configuration.designImage}
              className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transform transition-all duration-200 hover:scale-[1.02] disabled:transform-none disabled:hover:scale-100 shadow-lg hover:shadow-xl"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Generating Mockup...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-5 h-5" />
                  <span>Generate AI Mockup</span>
                  <Wand2 className="w-5 h-5" />
                </div>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Preview Area */}
      {!configuration.designImage && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-6 text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h3 className="text-lg font-medium text-yellow-800 mb-2">Design Required</h3>
            <p className="text-yellow-700">Please go back and upload your design to generate a mockup.</p>
          </CardContent>
        </Card>
      )}

      {/* Generated Results */}
      {result && (
        <Card className="overflow-hidden border-0 shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-green-600 to-teal-600 text-white">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-6 h-6" />
                <span>AI Generated Mockups</span>
              </div>
              {result.status === 'completed' && (
                <div className="flex space-x-2">
                  <button className="p-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="p-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {result.status === 'completed' && result.result ? (
              <div className="space-y-6">
                <div className={`grid gap-6 ${
                  result.result.images.length === 1 ? 'grid-cols-1' : 
                  result.result.images.length === 2 ? 'grid-cols-1 md:grid-cols-2' :
                  'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                }`}>
                  {result.result.images.map((image, index) => (
                    <div key={index} className="group relative overflow-hidden rounded-xl shadow-lg cursor-pointer">
                      <img 
                        src={image.url} 
                        alt={`${product.name} Mockup ${index + 1}`}
                        className="w-full h-auto transition-transform duration-500 group-hover:scale-105"
                        onClick={() => {
                          setCurrentImageIndex(index)
                          setViewerOpen(true)
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute bottom-4 left-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <p className="text-sm font-medium">
                          {image.width} × {image.height}
                        </p>
                        <div className="flex space-x-2 mt-2">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation()
                              const link = document.createElement('a')
                              link.href = image.url
                              link.download = `${product.name.toLowerCase()}-mockup-${index + 1}.jpg`
                              link.click()
                            }}
                            className="px-3 py-1 bg-white/20 rounded-lg text-xs hover:bg-white/30 transition-colors"
                          >
                            Download
                          </button>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation()
                              navigator.clipboard.writeText(image.url)
                            }}
                            className="px-3 py-1 bg-white/20 rounded-lg text-xs hover:bg-white/30 transition-colors"
                          >
                            Share
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <span className="font-medium">Generation Details:</span>
                  </div>
                  <p className="text-sm text-gray-700">
                    <span className="font-medium">Prompt:</span> "{result.result.prompt}"
                  </p>
                  <p className="text-sm text-gray-700">
                    <span className="font-medium">Seed:</span> {result.result.seed}
                  </p>
                </div>
              </div>
            ) : result.status === 'failed' ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">❌</span>
                </div>
                <h3 className="text-lg font-semibold text-red-600 mb-2">Generation Failed</h3>
                <p className="text-red-500">
                  {result.errorMessage || 'An unexpected error occurred'}
                </p>
                <Button 
                  onClick={handleGenerateMockup}
                  variant="outline"
                  className="mt-4"
                >
                  Try Again
                </Button>
              </div>
            ) : (
              <LoadingSpinner 
                message={`Status: ${result.status} - Creating your ${product.name.toLowerCase()} mockup...`}
                progress={result.status === 'queued' ? 25 : result.status === 'processing' ? 75 : undefined}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Mobile Image Viewer */}
      {result?.result?.images && (
        <MobileImageViewer
          isOpen={viewerOpen}
          images={result.result.images}
          currentIndex={currentImageIndex}
          onClose={() => setViewerOpen(false)}
          onNext={() => setCurrentImageIndex(prev => 
            prev < result.result!.images.length - 1 ? prev + 1 : 0
          )}
          onPrevious={() => setCurrentImageIndex(prev => 
            prev > 0 ? prev - 1 : result.result!.images.length - 1
          )}
        />
      )}
    </div>
  )
}