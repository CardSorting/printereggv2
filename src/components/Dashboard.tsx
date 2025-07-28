'use client';

import { UserButton, useUser } from "@stackframe/stack";
import ImageEditor from './ImageEditor';

export default function Dashboard() {
  const user = useUser();

  if (!user) {
    return null; // Not signed in, don't show dashboard
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">
            FLUX.1 Kontext
          </h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              Welcome, {user.displayName || user.primaryEmail}
            </span>
            <UserButton />
          </div>
        </div>
      </nav>
      
      <div className="container mx-auto py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            AI Image Editor
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Edit images with AI using contextual understanding. Upload an image URL and describe the changes you want to make.
          </p>
        </div>
        <ImageEditor />
      </div>
    </div>
  );
}