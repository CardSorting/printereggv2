'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import ProductSelector from './ProductSelector'
import MockupTemplateSelector from './MockupTemplateSelector'
import ProductConfigurator from './ProductConfigurator'
import MockupPreview from './MockupPreview'
import { ProductType, MockupConfiguration } from '@/types/product'

type Step = 'product' | 'template' | 'configure' | 'preview'

interface MockupGeneratorState {
  step: Step
  productType?: ProductType
  variantId?: string
  templateId?: string
  configuration: Partial<MockupConfiguration>
}

export default function MockupGenerator() {
  const [state, setState] = useState<MockupGeneratorState>({
    step: 'product',
    configuration: {}
  })

  const updateState = useCallback((updates: Partial<MockupGeneratorState>) => {
    setState(prev => ({ ...prev, ...updates }))
  }, [])

  const handleProductSelect = useCallback((productType: ProductType) => {
    updateState({
      productType,
      variantId: undefined,
      templateId: undefined,
      configuration: { productType }
    })
  }, [updateState])

  const handleVariantSelect = useCallback((variantId: string) => {
    updateState({
      variantId,
      templateId: undefined,
      configuration: { ...state.configuration, variantId }
    })
  }, [updateState, state.configuration])

  const handleTemplateSelect = useCallback((templateId: string) => {
    updateState({
      templateId,
      configuration: { ...state.configuration, templateId }
    })
  }, [updateState, state.configuration])

  const handleConfigurationUpdate = useCallback((config: Partial<MockupConfiguration>) => {
    updateState({
      configuration: { ...state.configuration, ...config }
    })
  }, [updateState, state.configuration])

  const canProceed = () => {
    switch (state.step) {
      case 'product':
        return !!state.productType
      case 'template':
        return !!state.variantId && !!state.templateId
      case 'configure':
        return !!(state.configuration.color && state.configuration.size)
      case 'preview':
        return true
      default:
        return false
    }
  }

  const nextStep = () => {
    const steps: Step[] = ['product', 'template', 'configure', 'preview']
    const currentIndex = steps.indexOf(state.step)
    if (currentIndex < steps.length - 1 && canProceed()) {
      updateState({ step: steps[currentIndex + 1] })
    }
  }

  const prevStep = () => {
    const steps: Step[] = ['product', 'template', 'configure', 'preview']
    const currentIndex = steps.indexOf(state.step)
    if (currentIndex > 0) {
      updateState({ step: steps[currentIndex - 1] })
    }
  }

  const getStepTitle = () => {
    switch (state.step) {
      case 'product': return 'Select Product'
      case 'template': return 'Choose Template'
      case 'configure': return 'Customize'
      case 'preview': return 'Preview & Generate'
      default: return ''
    }
  }

  const getStepNumber = () => {
    const steps: Step[] = ['product', 'template', 'configure', 'preview']
    return steps.indexOf(state.step) + 1
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      {/* Header with Progress */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <Sparkles className="w-8 h-8 text-purple-600" />
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Mockup Generator
          </h1>
        </div>
        
        {/* Progress Steps */}
        <div className="flex items-center justify-center space-x-4 max-w-2xl mx-auto">
          {['Product', 'Template', 'Customize', 'Preview'].map((stepName, index) => {
            const stepNumber = index + 1
            const isActive = stepNumber === getStepNumber()
            const isCompleted = stepNumber < getStepNumber()
            
            return (
              <div key={stepName} className="flex items-center">
                <div className={`
                  flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-colors
                  ${isActive ? 'bg-purple-600 text-white' : 
                    isCompleted ? 'bg-green-500 text-white' : 
                    'bg-gray-200 text-gray-600'}
                `}>
                  {isCompleted ? '✓' : stepNumber}
                </div>
                <span className={`ml-2 text-sm font-medium ${
                  isActive ? 'text-purple-600' : 'text-gray-500'
                }`}>
                  {stepName}
                </span>
                {index < 3 && (
                  <div className={`w-12 h-0.5 ml-4 ${
                    isCompleted ? 'bg-green-500' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Main Content */}
      <Card className="min-h-[600px]">
        <CardHeader className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
          <CardTitle className="text-xl">
            Step {getStepNumber()}: {getStepTitle()}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {state.step === 'product' && (
            <ProductSelector
              onProductSelect={handleProductSelect}
              selectedProduct={state.productType}
            />
          )}

          {state.step === 'template' && state.productType && (
            <MockupTemplateSelector
              productType={state.productType}
              selectedVariant={state.variantId}
              selectedTemplate={state.templateId}
              onVariantSelect={handleVariantSelect}
              onTemplateSelect={handleTemplateSelect}
            />
          )}

          {state.step === 'configure' && state.productType && state.variantId && (
            <ProductConfigurator
              productType={state.productType}
              variantId={state.variantId}
              configuration={state.configuration}
              onConfigurationUpdate={handleConfigurationUpdate}
            />
          )}

          {state.step === 'preview' && (
            <MockupPreview
              configuration={state.configuration as MockupConfiguration}
            />
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={state.step === 'product'}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous</span>
        </Button>

        <Button
          onClick={nextStep}
          disabled={!canProceed() || state.step === 'preview'}
          className="flex items-center space-x-2"
        >
          <span>Next</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}