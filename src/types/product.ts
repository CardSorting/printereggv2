export type ProductType = 'mug' | 't-shirt' | 'poster' | 'canvas' | 'phone-case' | 'tote-bag' | 'hoodie' | 'pillow'

export interface ProductVariant {
  id: string
  name: string
  colors: string[]
  sizes: string[]
  aspectRatio: string
  previewImage: string
}

export interface Product {
  id: ProductType
  name: string
  category: string
  icon: string
  description: string
  variants: ProductVariant[]
  mockupTemplates: MockupTemplate[]
}

export interface MockupTemplate {
  id: string
  name: string
  previewImage: string
  designArea: {
    x: number
    y: number
    width: number
    height: number
    rotation?: number
  }
  productVariantId: string
}

export interface MockupConfiguration {
  productType: ProductType
  variantId: string
  color: string
  size: string
  templateId: string
  designImage?: string
}