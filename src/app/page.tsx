import ImageEditor from '@/components/ImageEditor'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            FLUX.1 Kontext Image Editor
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Edit images with AI using contextual understanding. Upload an image URL and describe the changes you want to make.
          </p>
        </div>
        <ImageEditor />
      </div>
    </div>
  )
}
