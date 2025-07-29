'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { products, getAllCategories } from '@/data/products'
import { Product, ProductType } from '@/types/product'

interface ProductSelectorProps {
  onProductSelect: (productType: ProductType) => void
  selectedProduct?: ProductType
}

export default function ProductSelector({ onProductSelect, selectedProduct }: ProductSelectorProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const categories = ['All', ...getAllCategories()]
  
  const filteredProducts = selectedCategory === 'All' 
    ? products 
    : products.filter(p => p.category === selectedCategory)

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
          Choose Your Product
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Select the product you'd like to create a mockup for. Each product comes with multiple templates and customization options.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 justify-center">
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            onClick={() => setSelectedCategory(category)}
            className="rounded-full"
          >
            {category}
          </Button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <Card 
            key={product.id}
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02] ${
              selectedProduct === product.id 
                ? 'ring-2 ring-purple-500 bg-purple-50' 
                : 'hover:border-purple-300'
            }`}
            onClick={() => onProductSelect(product.id)}
          >
            <CardHeader className="text-center pb-2">
              <div className="text-4xl mb-2">{product.icon}</div>
              <CardTitle className="text-lg">{product.name}</CardTitle>
              <Badge variant="secondary" className="w-fit mx-auto">
                {product.category}
              </Badge>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm text-gray-600 mb-4">{product.description}</p>
              
              <div className="space-y-2 text-xs text-gray-500">
                <div>
                  <span className="font-medium">{product.variants.length}</span> variant{product.variants.length > 1 ? 's' : ''}
                </div>
                <div>
                  <span className="font-medium">{product.mockupTemplates.length}</span> template{product.mockupTemplates.length > 1 ? 's' : ''}
                </div>
              </div>

              {selectedProduct === product.id && (
                <div className="mt-4 pt-3 border-t">
                  <div className="flex items-center justify-center text-purple-600">
                    <span className="text-sm font-medium">Selected</span>
                    <span className="ml-1">✓</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">🔍</div>
          <h3 className="text-lg font-medium text-gray-600 mb-2">No products found</h3>
          <p className="text-gray-500">Try selecting a different category</p>
        </div>
      )}
    </div>
  )
}