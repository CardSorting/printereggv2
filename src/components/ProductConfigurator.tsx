'use client'

import { useState, useRef, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Upload, ImageIcon, CheckCircle } from 'lucide-react'
import { getProductById } from '@/data/products'
import { ProductType, MockupConfiguration } from '@/types/product'

interface ProductConfiguratorProps {
  productType: ProductType
  variantId: string
  configuration: Partial<MockupConfiguration>
  onConfigurationUpdate: (config: Partial<MockupConfiguration>) => void
}

export default function ProductConfigurator({
  productType,
  variantId,
  configuration,
  onConfigurationUpdate
}: ProductConfiguratorProps) {
  const [designImageUrl, setDesignImageUrl] = useState(configuration.designImage || '')
  const [customPrompt, setCustomPrompt] = useState('')
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const product = getProductById(productType)
  const variant = product?.variants.find(v => v.id === variantId)

  if (!product || !variant) {
    return <div>Product or variant not found</div>
  }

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
        setDesignImageUrl(url)
        onConfigurationUpdate({ designImage: url })
        setUploadProgress(100)
        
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

  const handleColorSelect = (color: string) => {
    onConfigurationUpdate({ color })
  }

  const handleSizeSelect = (size: string) => {
    onConfigurationUpdate({ size })
  }

  const colorOptions = {
    white: '#FFFFFF',
    black: '#000000',
    navy: '#1F2937',
    blue: '#3B82F6',
    red: '#EF4444',
    gray: '#6B7280',
    pink: '#EC4899',
    purple: '#8B5CF6',
    maroon: '#7F1D1D',
    clear: 'transparent',
    natural: '#F5F5DC'
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-3">
          <span className="text-3xl">{product.icon}</span>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Customize Your {product.name}
          </h2>
        </div>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Upload your design and customize your {product.name.toLowerCase()} with different colors and sizes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Design Upload */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ImageIcon className="w-5 h-5" />
              <span>Upload Your Design</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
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
                Drop your design here or click to browse
              </p>
              <p className="text-sm text-gray-500">
                Supports JPG, PNG, SVG up to 10MB
              </p>
              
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

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">or paste image URL</span>
              </div>
            </div>
            
            <Input
              placeholder="https://example.com/your-design.jpg"
              value={designImageUrl}
              onChange={(e) => {
                setDesignImageUrl(e.target.value)
                onConfigurationUpdate({ designImage: e.target.value })
              }}
              className="text-center py-3 border-2 focus:border-purple-500 transition-colors"
            />

            {designImageUrl && (
              <div className="mt-4 border rounded-lg overflow-hidden">
                <img 
                  src={designImageUrl} 
                  alt="Design preview" 
                  className="w-full h-32 object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder-image.jpg'
                  }}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Options */}
        <Card>
          <CardHeader>
            <CardTitle>Product Options</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Color Selection */}
            <div className="space-y-3">
              <Label className="text-lg font-medium">Color</Label>
              <div className="grid grid-cols-4 gap-3">
                {variant.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => handleColorSelect(color)}
                    className={`relative p-4 rounded-lg border-2 transition-all ${
                      configuration.color === color
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                  >
                    <div 
                      className="w-8 h-8 rounded-full mx-auto mb-2 border"
                      style={{ 
                        backgroundColor: colorOptions[color as keyof typeof colorOptions] || color,
                        border: color === 'white' ? '1px solid #e5e7eb' : 'none'
                      }}
                    />
                    <span className="text-sm font-medium capitalize">{color}</span>
                    {configuration.color === color && (
                      <div className="absolute top-2 right-2 text-purple-600">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div className="space-y-3">
              <Label className="text-lg font-medium">Size</Label>
              <div className="grid grid-cols-2 gap-3">
                {variant.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => handleSizeSelect(size)}
                    className={`p-4 rounded-lg border-2 text-center transition-all ${
                      configuration.size === size
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                  >
                    <span className="font-medium">{size}</span>
                    {configuration.size === size && (
                      <CheckCircle className="w-4 h-4 mx-auto mt-1 text-purple-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Prompt for AI Enhancement */}
            <div className="space-y-3">
              <Label className="text-lg font-medium">AI Enhancement (Optional)</Label>
              <Textarea
                placeholder="Describe how you'd like to enhance your design placement (e.g., 'make it vintage style', 'add shadow effects', 'bright lighting')..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                rows={3}
                className="resize-none border-2 focus:border-purple-500 transition-colors"
              />
              <p className="text-sm text-gray-500">
                This will be used to enhance the mockup generation with AI
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Configuration Summary */}
      {(configuration.color || configuration.size) && (
        <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
          <CardHeader>
            <CardTitle className="text-lg text-purple-800">Configuration Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium text-purple-700">Product:</span>
                <div className="text-gray-700">{variant.name}</div>
              </div>
              <div>
                <span className="font-medium text-purple-700">Color:</span>
                <div className="text-gray-700 capitalize">{configuration.color || 'Not selected'}</div>
              </div>
              <div>
                <span className="font-medium text-purple-700">Size:</span>
                <div className="text-gray-700">{configuration.size || 'Not selected'}</div>
              </div>
              <div>
                <span className="font-medium text-purple-700">Design:</span>
                <div className="text-gray-700">{designImageUrl ? 'Uploaded' : 'Not uploaded'}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}