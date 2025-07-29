'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Download, Share2, ExternalLink } from 'lucide-react'
import { Product, MockupConfiguration } from '@/types/product'

interface ProductMockupCardProps {
  product: Product
  configuration: MockupConfiguration
  mockupUrl: string
  onDownload?: () => void
  onShare?: () => void
  onEdit?: () => void
  className?: string
}

export default function ProductMockupCard({
  product,
  configuration,
  mockupUrl,
  onDownload,
  onShare,
  onEdit,
  className = ''
}: ProductMockupCardProps) {
  const variant = product.variants.find(v => v.id === configuration.variantId)
  const template = product.mockupTemplates.find(t => t.id === configuration.templateId)

  return (
    <Card className={`overflow-hidden hover:shadow-lg transition-shadow duration-200 ${className}`}>
      <CardContent className="p-0">
        {/* Mockup Image */}
        <div className="aspect-square bg-gray-100 overflow-hidden">
          <img 
            src={mockupUrl} 
            alt={`${product.name} mockup`}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
        
        {/* Product Info */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">{product.icon}</span>
              <div>
                <h3 className="font-semibold text-lg">{product.name}</h3>
                <p className="text-sm text-gray-600">{variant?.name || 'Unknown variant'}</p>
              </div>
            </div>
            <Badge variant="secondary">{product.category}</Badge>
          </div>

          {/* Configuration Details */}
          <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
            <div>
              <span className="font-medium">Color:</span>
              <span className="ml-1 capitalize">{configuration.color}</span>
            </div>
            <div>
              <span className="font-medium">Size:</span>
              <span className="ml-1">{configuration.size}</span>
            </div>
            <div>
              <span className="font-medium">Template:</span>
              <span className="ml-1">{template?.name || 'Unknown'}</span>
            </div>
            <div>
              <span className="font-medium">Ratio:</span>
              <span className="ml-1">{variant?.aspectRatio || 'N/A'}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-2 pt-2">
            {onDownload && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={onDownload}
                className="flex-1"
              >
                <Download className="w-4 h-4 mr-1" />
                Download
              </Button>
            )}
            {onShare && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={onShare}
                className="flex-1"
              >
                <Share2 className="w-4 h-4 mr-1" />
                Share
              </Button>
            )}
            {onEdit && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={onEdit}
              >
                <ExternalLink className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}