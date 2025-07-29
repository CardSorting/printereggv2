'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getProductById } from '@/data/products'
import { ProductType, MockupTemplate, ProductVariant } from '@/types/product'

interface MockupTemplateSelectorProps {
  productType: ProductType
  selectedVariant?: string
  selectedTemplate?: string
  onVariantSelect: (variantId: string) => void
  onTemplateSelect: (templateId: string) => void
}

export default function MockupTemplateSelector({
  productType,
  selectedVariant,
  selectedTemplate,
  onVariantSelect,
  onTemplateSelect
}: MockupTemplateSelectorProps) {
  const product = getProductById(productType)
  
  if (!product) {
    return <div>Product not found</div>
  }

  const currentVariant = selectedVariant 
    ? product.variants.find(v => v.id === selectedVariant)
    : product.variants[0]

  const availableTemplates = product.mockupTemplates.filter(
    template => !selectedVariant || template.productVariantId === selectedVariant
  )

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-3">
          <span className="text-3xl">{product.icon}</span>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            {product.name} Templates
          </h2>
        </div>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Choose a variant and template for your {product.name.toLowerCase()}. Each template provides a different perspective and style.
        </p>
      </div>

      {/* Variant Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Product Variant</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {product.variants.map((variant) => (
              <Card
                key={variant.id}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md hover:scale-[1.02] ${
                  selectedVariant === variant.id || (!selectedVariant && variant === product.variants[0])
                    ? 'ring-2 ring-purple-500 bg-purple-50'
                    : 'hover:border-purple-300'
                }`}
                onClick={() => onVariantSelect(variant.id)}
              >
                <CardContent className="p-4 text-center">
                  <h3 className="font-medium mb-2">{variant.name}</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Colors:</span> {variant.colors.length}
                    </div>
                    <div>
                      <span className="font-medium">Sizes:</span> {variant.sizes.join(', ')}
                    </div>
                    <Badge variant="outline" className="mt-2">
                      {variant.aspectRatio}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Template Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Mockup Templates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableTemplates.map((template) => (
              <Card
                key={template.id}
                className={`cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02] ${
                  selectedTemplate === template.id
                    ? 'ring-2 ring-purple-500 bg-purple-50'
                    : 'hover:border-purple-300'
                }`}
                onClick={() => onTemplateSelect(template.id)}
              >
                <CardContent className="p-0">
                  {/* Template Preview */}
                  <div className="aspect-square bg-gray-100 rounded-t-lg flex items-center justify-center">
                    <div className="text-6xl opacity-50">{product.icon}</div>
                  </div>
                  
                  <div className="p-4 text-center">
                    <h3 className="font-medium mb-2">{template.name}</h3>
                    <div className="text-xs text-gray-500 space-y-1">
                      <div>Design Area: {template.designArea.width}×{template.designArea.height}</div>
                      {template.designArea.rotation && (
                        <div>Rotation: {template.designArea.rotation}°</div>
                      )}
                    </div>
                    
                    {selectedTemplate === template.id && (
                      <div className="mt-3 pt-3 border-t">
                        <div className="flex items-center justify-center text-purple-600">
                          <span className="text-sm font-medium">Selected</span>
                          <span className="ml-1">✓</span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {availableTemplates.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📐</div>
              <h3 className="text-lg font-medium text-gray-600 mb-2">No templates available</h3>
              <p className="text-gray-500">Select a product variant to see available templates</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Template Details */}
      {selectedTemplate && (
        <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
          <CardHeader>
            <CardTitle className="text-lg text-purple-800">Template Details</CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const template = availableTemplates.find(t => t.id === selectedTemplate)
              if (!template) return null
              
              return (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-purple-700">Template:</span>
                    <div className="text-gray-700">{template.name}</div>
                  </div>
                  <div>
                    <span className="font-medium text-purple-700">Position:</span>
                    <div className="text-gray-700">{template.designArea.x}, {template.designArea.y}</div>
                  </div>
                  <div>
                    <span className="font-medium text-purple-700">Size:</span>
                    <div className="text-gray-700">{template.designArea.width}×{template.designArea.height}</div>
                  </div>
                  <div>
                    <span className="font-medium text-purple-700">Rotation:</span>
                    <div className="text-gray-700">{template.designArea.rotation || 0}°</div>
                  </div>
                </div>
              )
            })()}
          </CardContent>
        </Card>
      )}
    </div>
  )
}