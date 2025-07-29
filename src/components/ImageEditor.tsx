'use client'

import { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Upload, Wand2, Download, Share2, Settings, Sparkles, Image as ImageIcon, Zap, Clock, CheckCircle, ShoppingBag, Edit3 } from 'lucide-react'
import MobileImageViewer from './MobileImageViewer'
import LoadingSpinner from './LoadingSpinner'
import PromptSuggestions from './PromptSuggestions'
import MockupGenerator from './MockupGenerator'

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

type EditorMode = 'general' | 'mockup'

export default function ImageEditor() {
  const [mode, setMode] = useState<EditorMode>('mockup')
  const [prompt, setPrompt] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [guidanceScale, setGuidanceScale] = useState(3.5)
  const [aspectRatio, setAspectRatio] = useState('1:1')
  const [safetyTolerance, setSafetyTolerance] = useState('2')
  const [numImages, setNumImages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<GenerationResult | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [viewerOpen, setViewerOpen] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const files = Array.from(e.dataTransfer.files)
    const imageFile = files.find(file => file.type.startsWith('image/'))
    
    if (imageFile) {
      handleFileUpload(imageFile)
    }
  }, [])

  const handleFileUpload = async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      setUploadProgress(0)
      
      // Simulate upload progress for better UX
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(90, prev + 10))
      }, 100)
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      
      clearInterval(progressInterval)
      
      if (response.ok) {
        const { url } = await response.json()
        setImageUrl(url)
        setUploadProgress(100)
        
        // Reset progress after success
        setTimeout(() => setUploadProgress(0), 1000)
      } else {
        setUploadProgress(0)
        throw new Error('Upload failed')
      }
    } catch (error) {
      console.error('Upload failed:', error)
      setUploadProgress(0)
    }
  }

  const handleGenerate = async () => {
    if (!prompt || !imageUrl) {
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
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      {/* Hero Section */}
      <div className="text-center space-y-4 py-8">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <Sparkles className="w-8 h-8 text-purple-600" />
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            AI Image Studio
          </h1>
          <Zap className="w-8 h-8 text-blue-600" />
        </div>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Create product mockups or edit images with AI-powered tools. Choose your workflow below.
        </p>
        
        {/* Mode Selector */}
        <div className="flex items-center justify-center space-x-4 mt-6">
          <Button
            variant={mode === 'mockup' ? 'default' : 'outline'}
            onClick={() => setMode('mockup')}
            className="flex items-center space-x-2 px-6 py-3"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Product Mockups</span>
          </Button>
          <Button
            variant={mode === 'general' ? 'default' : 'outline'}
            onClick={() => setMode('general')}
            className="flex items-center space-x-2 px-6 py-3"
          >
            <Edit3 className="w-5 h-5" />
            <span>General Image Editing</span>
          </Button>
        </div>
      </div>

      {/* Render based on mode */}
      {mode === 'mockup' ? (
        <MockupGenerator />
      ) : (
        <div className="space-y-6">
        {/* Main Editor Card */}
      <Card className="overflow-hidden border-0 shadow-2xl bg-gradient-to-br from-white to-gray-50">
        <CardHeader className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
          <CardTitle className="flex items-center space-x-2 text-xl">
            <Wand2 className="w-6 h-6" />
            <span>Image Editor Studio</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Image Upload Section */}
          <div className="space-y-4">
            <Label className="text-lg font-semibold flex items-center space-x-2">
              <ImageIcon className="w-5 h-5" />
              <span>Upload Image</span>
            </Label>
            
            {/* Drag & Drop Zone */}
            <div
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
              onDragLeave={() => setIsDragOver(false)}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer ${
                isDragOver 
                  ? 'border-purple-500 bg-purple-50 transform scale-[1.02]' 
                  : 'border-gray-300 hover:border-purple-400 hover:bg-gray-50'
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
              />
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-700 mb-2">
                Drop your image here or click to browse
              </p>
              <p className="text-sm text-gray-500">
                Supports JPG, PNG, WebP up to 10MB
              </p>
              
              {/* Upload Progress */}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-purple-600">Uploading...</span>
                    <span className="text-sm text-purple-600">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
              
              {uploadProgress === 100 && (
                <div className="mt-4 flex items-center justify-center text-green-600">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  <span className="text-sm font-medium">Upload successful!</span>
                </div>
              )}
            </div>

            {/* URL Input Alternative */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">or paste image URL</span>
              </div>
            </div>
            
            <Input
              placeholder="https://example.com/your-image.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="text-center py-3 border-2 focus:border-purple-500 transition-colors"
            />
          </div>

          {/* Prompt Section */}
          <div className="space-y-4">
            <Label className="text-lg font-semibold flex items-center space-x-2">
              <Wand2 className="w-5 h-5" />
              <span>Describe Your Edit</span>
            </Label>
            <Textarea
              placeholder="Add a rainbow in the sky, change the cat to a dog, make it look vintage..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              className="resize-none border-2 focus:border-purple-500 transition-colors text-lg leading-relaxed"
            />
            <PromptSuggestions 
              onSelectPrompt={setPrompt}
              currentPrompt={prompt}
            />
          </div>

          {/* Advanced Settings */}
          <div className="space-y-4">
            <Label className="text-lg font-semibold flex items-center space-x-2">
              <Settings className="w-5 h-5" />
              <span>Advanced Settings</span>
            </Label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="flex items-center justify-between">
                  <span>Creativity Level</span>
                  <span className="text-sm text-gray-500">{guidanceScale}</span>
                </Label>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="0.5"
                  value={guidanceScale}
                  onChange={(e) => setGuidanceScale(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Conservative</span>
                  <span>Creative</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Generate</Label>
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
                      {num} image{num > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label>Output Format</Label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: '1:1', label: 'Square', icon: '⬛' },
                  { value: '16:9', label: 'Landscape', icon: '▬' },
                  { value: '9:16', label: 'Portrait', icon: '▮' },
                  { value: '4:3', label: 'Classic', icon: '▬' },
                  { value: '3:2', label: 'Photo', icon: '▬' },
                  { value: '21:9', label: 'Cinema', icon: '▬' }
                ].map((ratio) => (
                  <button
                    key={ratio.value}
                    onClick={() => setAspectRatio(ratio.value)}
                    className={`p-3 rounded-lg border-2 text-center transition-all ${
                      aspectRatio === ratio.value
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                  >
                    <div className="text-lg mb-1">{ratio.icon}</div>
                    <div className="text-xs font-medium">{ratio.label}</div>
                    <div className="text-xs text-gray-500">{ratio.value}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label>Content Filter</Label>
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
                  <SelectItem value="6">🚀 Permissive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Generate Button */}
          <Button 
            onClick={handleGenerate} 
            disabled={loading || !prompt || !imageUrl}
            className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transform transition-all duration-200 hover:scale-[1.02] disabled:transform-none disabled:hover:scale-100 shadow-lg hover:shadow-xl"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Creating Magic...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5" />
                <span>Generate AI Edit</span>
                <Zap className="w-5 h-5" />
              </div>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Source Image Preview */}
      {imageUrl && (
        <Card className="overflow-hidden border-0 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-gray-800 to-gray-900 text-white">
            <CardTitle className="flex items-center space-x-2">
              <ImageIcon className="w-5 h-5" />
              <span>Source Image</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="relative group">
              <img 
                src={imageUrl} 
                alt="Source" 
                className="w-full h-auto transition-transform duration-300 group-hover:scale-[1.02]"
                onError={(e) => {
                  e.currentTarget.src = '/placeholder-image.jpg'
                }}
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Section */}
      {result && (
        <Card className="overflow-hidden border-0 shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-green-600 to-teal-600 text-white">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-6 h-6" />
                <span>AI Generated Results</span>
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
                        alt={`AI Generated ${index + 1}`}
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
                              link.download = `ai-generated-${index + 1}.jpg`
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
              </div>
            ) : (
              <LoadingSpinner 
                message={`Status: ${result.status}`}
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
      )}
    </div>
  )
}

// Add custom CSS for the slider
const sliderStyles = `
.slider::-webkit-slider-thumb {
  appearance: none;
  height: 20px;
  width: 20px;
  border-radius: 50%;
  background: linear-gradient(45deg, #9333ea, #3b82f6);
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.slider::-moz-range-thumb {
  height: 20px;
  width: 20px;
  border-radius: 50%;
  background: linear-gradient(45deg, #9333ea, #3b82f6);
  cursor: pointer;
  border: none;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}
`

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style')
  styleSheet.textContent = sliderStyles
  document.head.appendChild(styleSheet)
}