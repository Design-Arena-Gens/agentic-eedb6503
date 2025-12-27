'use client'

import { useState, useRef, useEffect } from 'react'

export default function VideoExport({ videoData }: { videoData: any }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentScene, setCurrentScene] = useState(0)
  const [progress, setProgress] = useState(0)
  const animationRef = useRef<number | null>(null)

  const scenes = videoData?.scenes || []

  useEffect(() => {
    if (canvasRef.current && scenes.length > 0) {
      renderScene(currentScene)
    }
  }, [currentScene, scenes])

  const renderScene = (sceneIndex: number) => {
    if (!canvasRef.current || !scenes[sceneIndex]) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = 1280
    canvas.height = 720

    const scene = scenes[sceneIndex]

    ctx.fillStyle = scene.backgroundColor || '#1a1a2e'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    scene.elements?.forEach((element: any) => {
      if (element.type === 'text') {
        ctx.fillStyle = element.fill || '#ffffff'
        ctx.font = `${element.fontSize || 40}px Arial`
        ctx.fillText(element.content || '', element.left, element.top)
      } else if (element.type === 'shape') {
        ctx.fillStyle = element.fill || '#ff0000'
        if (element.shape === 'rect') {
          ctx.fillRect(element.left, element.top, element.width || 200, element.height || 100)
        } else if (element.shape === 'circle') {
          ctx.beginPath()
          ctx.arc(element.left + (element.width || 50), element.top + (element.width || 50), element.width || 50, 0, 2 * Math.PI)
          ctx.fill()
        }
      }
    })
  }

  const playVideo = () => {
    if (scenes.length === 0) return

    setIsPlaying(true)
    setCurrentScene(0)
    setProgress(0)

    let sceneIndex = 0
    let startTime = Date.now()
    const totalDuration = scenes.reduce((sum: number, scene: any) => sum + (scene.duration || 3), 0)

    const animate = () => {
      const elapsed = (Date.now() - startTime) / 1000
      setProgress((elapsed / totalDuration) * 100)

      let accumulatedTime = 0
      for (let i = 0; i < scenes.length; i++) {
        accumulatedTime += scenes[i].duration || 3
        if (elapsed < accumulatedTime) {
          if (sceneIndex !== i) {
            sceneIndex = i
            setCurrentScene(i)
            renderScene(i)
          }
          break
        }
      }

      if (elapsed < totalDuration) {
        animationRef.current = requestAnimationFrame(animate)
      } else {
        setIsPlaying(false)
        setProgress(100)
      }
    }

    animationRef.current = requestAnimationFrame(animate)
  }

  const stopVideo = () => {
    setIsPlaying(false)
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
    setCurrentScene(0)
    setProgress(0)
  }

  const downloadVideo = () => {
    alert('Video export functionality requires server-side processing. In a production environment, this would generate an MP4 file using a service like FFmpeg.')
  }

  const downloadFrames = () => {
    if (!canvasRef.current) return

    scenes.forEach((scene: any, index: number) => {
      renderScene(index)
      setTimeout(() => {
        canvasRef.current?.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `scene-${index + 1}.png`
            a.click()
            URL.revokeObjectURL(url)
          }
        })
      }, index * 100)
    })
  }

  if (!videoData || scenes.length === 0) {
    return (
      <div className="bg-gray-800 rounded-lg p-12 shadow-xl text-center">
        <svg className="w-24 h-24 mx-auto mb-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
        <h3 className="text-2xl font-bold text-gray-400 mb-2">No Video Created Yet</h3>
        <p className="text-gray-500">Create a video in the editor first, then come back here to preview and export.</p>
      </div>
    )
  }

  const totalDuration = scenes.reduce((sum: number, scene: any) => sum + (scene.duration || 3), 0)

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
        <h3 className="text-xl font-bold mb-4 text-youtube">Video Preview</h3>

        <div className="flex justify-center bg-black p-4 rounded-lg mb-6">
          <canvas ref={canvasRef} className="max-w-full h-auto" />
        </div>

        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>Scene {currentScene + 1} of {scenes.length}</span>
            <span>{totalDuration}s total</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
            <div
              className="bg-youtube h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex justify-center gap-4">
          {!isPlaying ? (
            <button
              onClick={playVideo}
              className="bg-youtube hover:bg-red-700 text-white py-3 px-8 rounded-lg font-semibold transition-all shadow-lg shadow-youtube/50 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
              </svg>
              Play Preview
            </button>
          ) : (
            <button
              onClick={stopVideo}
              className="bg-gray-600 hover:bg-gray-700 text-white py-3 px-8 rounded-lg font-semibold transition-all flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd"/>
              </svg>
              Stop
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
          <h3 className="text-xl font-bold mb-4 text-youtube">Export Options</h3>

          <div className="space-y-3">
            <button
              onClick={downloadVideo}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"/>
              </svg>
              Export as MP4 (Pro Feature)
            </button>

            <button
              onClick={downloadFrames}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              Download Scene Images
            </button>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
          <h3 className="text-xl font-bold mb-4 text-youtube">Video Info</h3>

          <div className="space-y-3 text-gray-300">
            <div className="flex justify-between">
              <span className="text-gray-400">Total Scenes:</span>
              <span className="font-semibold">{scenes.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Total Duration:</span>
              <span className="font-semibold">{totalDuration} seconds</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Resolution:</span>
              <span className="font-semibold">1280 x 720</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Format:</span>
              <span className="font-semibold">HD Ready</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
        <h3 className="text-xl font-bold mb-4 text-youtube">Scene Timeline</h3>

        <div className="space-y-2">
          {scenes.map((scene: any, index: number) => (
            <div
              key={index}
              className={`p-4 rounded-lg transition-all ${
                currentScene === index ? 'bg-youtube/20 border-2 border-youtube' : 'bg-gray-700'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-semibold">Scene {index + 1}</span>
                <span className="text-sm text-gray-400">{scene.duration}s</span>
              </div>
              <div className="text-sm text-gray-400 mt-1">
                {scene.elements?.length || 0} elements
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
