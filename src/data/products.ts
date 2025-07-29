import { Product } from '@/types/product'

export const products: Product[] = [
  {
    id: 'mug',
    name: 'Coffee Mug',
    category: 'Drinkware',
    icon: '☕',
    description: 'Classic ceramic mug perfect for morning coffee',
    variants: [
      {
        id: 'standard-mug',
        name: 'Standard Mug',
        colors: ['white', 'black', 'blue', 'red'],
        sizes: ['11oz', '15oz'],
        aspectRatio: '1:1',
        previewImage: '/mockups/mug-standard.jpg'
      }
    ],
    mockupTemplates: [
      {
        id: 'mug-front',
        name: 'Front View',
        previewImage: '/mockups/mug-front-template.jpg',
        designArea: { x: 40, y: 30, width: 120, height: 120 },
        productVariantId: 'standard-mug'
      },
      {
        id: 'mug-angle',
        name: 'Angled View',
        previewImage: '/mockups/mug-angle-template.jpg',
        designArea: { x: 35, y: 25, width: 100, height: 130, rotation: -15 },
        productVariantId: 'standard-mug'
      }
    ]
  },
  {
    id: 't-shirt',
    name: 'T-Shirt',
    category: 'Apparel',
    icon: '👕',
    description: 'Comfortable cotton t-shirt for everyday wear',
    variants: [
      {
        id: 'unisex-tee',
        name: 'Unisex T-Shirt',
        colors: ['white', 'black', 'navy', 'gray', 'red'],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        aspectRatio: '1:1',
        previewImage: '/mockups/tshirt-unisex.jpg'
      },
      {
        id: 'fitted-tee',
        name: 'Fitted T-Shirt',
        colors: ['white', 'black', 'pink', 'purple'],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        aspectRatio: '1:1',
        previewImage: '/mockups/tshirt-fitted.jpg'
      }
    ],
    mockupTemplates: [
      {
        id: 'tshirt-front',
        name: 'Front View',
        previewImage: '/mockups/tshirt-front-template.jpg',
        designArea: { x: 50, y: 80, width: 200, height: 200 },
        productVariantId: 'unisex-tee'
      },
      {
        id: 'tshirt-model',
        name: 'On Model',
        previewImage: '/mockups/tshirt-model-template.jpg',
        designArea: { x: 45, y: 75, width: 180, height: 180 },
        productVariantId: 'unisex-tee'
      }
    ]
  },
  {
    id: 'poster',
    name: 'Poster',
    category: 'Wall Art',
    icon: '🖼️',
    description: 'High-quality printed poster for wall decoration',
    variants: [
      {
        id: 'standard-poster',
        name: 'Standard Poster',
        colors: ['white'],
        sizes: ['12x18', '18x24', '24x36'],
        aspectRatio: '3:4',
        previewImage: '/mockups/poster-standard.jpg'
      }
    ],
    mockupTemplates: [
      {
        id: 'poster-wall',
        name: 'On Wall',
        previewImage: '/mockups/poster-wall-template.jpg',
        designArea: { x: 20, y: 20, width: 260, height: 340 },
        productVariantId: 'standard-poster'
      },
      {
        id: 'poster-frame',
        name: 'Framed',
        previewImage: '/mockups/poster-frame-template.jpg',
        designArea: { x: 30, y: 30, width: 240, height: 320 },
        productVariantId: 'standard-poster'
      }
    ]
  },
  {
    id: 'phone-case',
    name: 'Phone Case',
    category: 'Accessories',
    icon: '📱',
    description: 'Protective phone case with custom design',
    variants: [
      {
        id: 'iphone-case',
        name: 'iPhone Case',
        colors: ['clear', 'black', 'white'],
        sizes: ['iPhone 14', 'iPhone 14 Pro', 'iPhone 15', 'iPhone 15 Pro'],
        aspectRatio: '9:16',
        previewImage: '/mockups/phonecase-iphone.jpg'
      }
    ],
    mockupTemplates: [
      {
        id: 'phonecase-back',
        name: 'Back View',
        previewImage: '/mockups/phonecase-back-template.jpg',
        designArea: { x: 10, y: 30, width: 180, height: 320 },
        productVariantId: 'iphone-case'
      },
      {
        id: 'phonecase-hand',
        name: 'In Hand',
        previewImage: '/mockups/phonecase-hand-template.jpg',
        designArea: { x: 15, y: 35, width: 170, height: 300 },
        productVariantId: 'iphone-case'
      }
    ]
  },
  {
    id: 'tote-bag',
    name: 'Tote Bag',
    category: 'Bags',
    icon: '👜',
    description: 'Eco-friendly canvas tote bag',
    variants: [
      {
        id: 'canvas-tote',
        name: 'Canvas Tote',
        colors: ['natural', 'black', 'navy'],
        sizes: ['Standard'],
        aspectRatio: '1:1',
        previewImage: '/mockups/totebag-canvas.jpg'
      }
    ],
    mockupTemplates: [
      {
        id: 'tote-front',
        name: 'Front View',
        previewImage: '/mockups/tote-front-template.jpg',
        designArea: { x: 60, y: 80, width: 180, height: 180 },
        productVariantId: 'canvas-tote'
      },
      {
        id: 'tote-shoulder',
        name: 'On Shoulder',
        previewImage: '/mockups/tote-shoulder-template.jpg',
        designArea: { x: 55, y: 75, width: 160, height: 160 },
        productVariantId: 'canvas-tote'
      }
    ]
  },
  {
    id: 'hoodie',
    name: 'Hoodie',
    category: 'Apparel',
    icon: '🧥',
    description: 'Cozy pullover hoodie with front pocket',
    variants: [
      {
        id: 'pullover-hoodie',
        name: 'Pullover Hoodie',
        colors: ['black', 'gray', 'navy', 'maroon'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        aspectRatio: '1:1',
        previewImage: '/mockups/hoodie-pullover.jpg'
      }
    ],
    mockupTemplates: [
      {
        id: 'hoodie-front',
        name: 'Front View',
        previewImage: '/mockups/hoodie-front-template.jpg',
        designArea: { x: 50, y: 100, width: 200, height: 200 },
        productVariantId: 'pullover-hoodie'
      },
      {
        id: 'hoodie-worn',
        name: 'Being Worn',
        previewImage: '/mockups/hoodie-worn-template.jpg',
        designArea: { x: 45, y: 95, width: 180, height: 180 },
        productVariantId: 'pullover-hoodie'
      }
    ]
  }
]

export const getProductById = (id: string) => products.find(p => p.id === id)
export const getProductsByCategory = (category: string) => products.filter(p => p.category === category)
export const getAllCategories = () => [...new Set(products.map(p => p.category))]