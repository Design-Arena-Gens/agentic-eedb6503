'use client'

import { useState } from 'react'
import VideoEditor from './components/VideoEditor'
import VideoExport from './components/VideoExport'

export default function Home() {
  const [activeTab, setActiveTab] = useState<'create' | 'export'>('create')
  const [videoData, setVideoData] = useState<any>(null)

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <svg className="w-12 h-12 text-youtube" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-youtube via-pink-500 to-purple-500 bg-clip-text text-transparent">
              YouTube Video Creator
            </h1>
          </div>
          <p className="text-gray-400 text-lg">Create professional videos with text, images, and animations</p>
        </header>

        <div className="flex justify-center gap-4 mb-8">
          <button
            onClick={() => setActiveTab('create')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'create'
                ? 'bg-youtube text-white shadow-lg shadow-youtube/50'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Create Video
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'export'
                ? 'bg-youtube text-white shadow-lg shadow-youtube/50'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Export & Preview
          </button>
        </div>

        {activeTab === 'create' ? (
          <VideoEditor onSave={setVideoData} />
        ) : (
          <VideoExport videoData={videoData} />
        )}
      </div>
    </main>
  )
}
