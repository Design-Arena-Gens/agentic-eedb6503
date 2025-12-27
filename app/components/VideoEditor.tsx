'use client'

import { useState, useRef, useEffect } from 'react'
import { fabric } from 'fabric'

interface Scene {
  id: string
  duration: number
  backgroundColor: string
  elements: {
    type: 'text' | 'shape' | 'image'
    content?: string
    fill?: string
    left: number
    top: number
    fontSize?: number
    width?: number
    height?: number
    shape?: 'rect' | 'circle'
  }[]
}

export default function VideoEditor({ onSave }: { onSave: (data: any) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [canvas, setCanvas] = useState<fabric.Canvas | null>(null)
  const [scenes, setScenes] = useState<Scene[]>([
    {
      id: '1',
      duration: 3,
      backgroundColor: '#1a1a2e',
      elements: []
    }
  ])
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0)
  const [selectedTool, setSelectedTool] = useState<'text' | 'shape' | 'image' | null>(null)

  useEffect(() => {
    if (canvasRef.current && !canvas) {
      const fabricCanvas = new fabric.Canvas(canvasRef.current, {
        width: 1280,
        height: 720,
        backgroundColor: scenes[currentSceneIndex].backgroundColor,
      })
      setCanvas(fabricCanvas)
    }
  }, [])

  useEffect(() => {
    if (canvas) {
      loadScene(currentSceneIndex)
    }
  }, [currentSceneIndex, canvas])

  const loadScene = (index: number) => {
    if (!canvas) return

    canvas.clear()
    canvas.backgroundColor = scenes[index].backgroundColor

    scenes[index].elements.forEach(element => {
      if (element.type === 'text') {
        const text = new fabric.Text(element.content || 'Edit me', {
          left: element.left,
          top: element.top,
          fontSize: element.fontSize || 40,
          fill: element.fill || '#ffffff',
          fontFamily: 'Arial',
        })
        canvas.add(text)
      } else if (element.type === 'shape') {
        if (element.shape === 'rect') {
          const rect = new fabric.Rect({
            left: element.left,
            top: element.top,
            width: element.width || 200,
            height: element.height || 100,
            fill: element.fill || '#ff0000',
          })
          canvas.add(rect)
        } else if (element.shape === 'circle') {
          const circle = new fabric.Circle({
            left: element.left,
            top: element.top,
            radius: element.width || 50,
            fill: element.fill || '#0000ff',
          })
          canvas.add(circle)
        }
      }
    })

    canvas.renderAll()
  }

  const addText = () => {
    if (!canvas) return

    const text = new fabric.Text('Your Text Here', {
      left: 100,
      top: 100,
      fontSize: 40,
      fill: '#ffffff',
      fontFamily: 'Arial',
    })
    canvas.add(text)
    canvas.setActiveObject(text)
    canvas.renderAll()
    saveCurrentScene()
  }

  const addShape = (shape: 'rect' | 'circle') => {
    if (!canvas) return

    if (shape === 'rect') {
      const rect = new fabric.Rect({
        left: 100,
        top: 100,
        width: 200,
        height: 100,
        fill: '#ff0000',
      })
      canvas.add(rect)
      canvas.setActiveObject(rect)
    } else {
      const circle = new fabric.Circle({
        left: 100,
        top: 100,
        radius: 50,
        fill: '#0000ff',
      })
      canvas.add(circle)
      canvas.setActiveObject(circle)
    }

    canvas.renderAll()
    saveCurrentScene()
  }

  const saveCurrentScene = () => {
    if (!canvas) return

    const objects = canvas.getObjects()
    const elements = objects.map(obj => {
      if (obj.type === 'text') {
        const text = obj as fabric.Text
        return {
          type: 'text' as const,
          content: text.text,
          left: text.left || 0,
          top: text.top || 0,
          fontSize: text.fontSize,
          fill: text.fill as string,
        }
      } else if (obj.type === 'rect') {
        const rect = obj as fabric.Rect
        return {
          type: 'shape' as const,
          shape: 'rect' as const,
          left: rect.left || 0,
          top: rect.top || 0,
          width: rect.width,
          height: rect.height,
          fill: rect.fill as string,
        }
      } else if (obj.type === 'circle') {
        const circle = obj as fabric.Circle
        return {
          type: 'shape' as const,
          shape: 'circle' as const,
          left: circle.left || 0,
          top: circle.top || 0,
          width: circle.radius,
          fill: circle.fill as string,
        }
      }
      return {
        type: 'text' as const,
        left: 0,
        top: 0,
      }
    })

    const updatedScenes = [...scenes]
    updatedScenes[currentSceneIndex].elements = elements
    setScenes(updatedScenes)
    onSave({ scenes: updatedScenes })
  }

  const addScene = () => {
    const newScene: Scene = {
      id: String(scenes.length + 1),
      duration: 3,
      backgroundColor: '#1a1a2e',
      elements: []
    }
    setScenes([...scenes, newScene])
    setCurrentSceneIndex(scenes.length)
  }

  const updateSceneDuration = (duration: number) => {
    const updatedScenes = [...scenes]
    updatedScenes[currentSceneIndex].duration = duration
    setScenes(updatedScenes)
    onSave({ scenes: updatedScenes })
  }

  const updateBackgroundColor = (color: string) => {
    if (!canvas) return

    const updatedScenes = [...scenes]
    updatedScenes[currentSceneIndex].backgroundColor = color
    setScenes(updatedScenes)
    canvas.backgroundColor = color
    canvas.renderAll()
    onSave({ scenes: updatedScenes })
  }

  const deleteObject = () => {
    if (!canvas) return
    const activeObject = canvas.getActiveObject()
    if (activeObject) {
      canvas.remove(activeObject)
      canvas.renderAll()
      saveCurrentScene()
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
          <h3 className="text-xl font-bold mb-4 text-youtube">Tools</h3>

          <div className="space-y-3">
            <button
              onClick={addText}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold transition-all"
            >
              + Add Text
            </button>

            <button
              onClick={() => addShape('rect')}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-semibold transition-all"
            >
              + Add Rectangle
            </button>

            <button
              onClick={() => addShape('circle')}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-4 rounded-lg font-semibold transition-all"
            >
              + Add Circle
            </button>

            <button
              onClick={deleteObject}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg font-semibold transition-all"
            >
              Delete Selected
            </button>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
          <h3 className="text-xl font-bold mb-4 text-youtube">Scene Settings</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Duration (seconds)</label>
              <input
                type="number"
                min="1"
                max="30"
                value={scenes[currentSceneIndex].duration}
                onChange={(e) => updateSceneDuration(Number(e.target.value))}
                className="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Background Color</label>
              <input
                type="color"
                value={scenes[currentSceneIndex].backgroundColor}
                onChange={(e) => updateBackgroundColor(e.target.value)}
                className="w-full h-10 bg-gray-700 rounded border border-gray-600"
              />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
          <h3 className="text-xl font-bold mb-4 text-youtube">Scenes</h3>

          <div className="space-y-2 mb-4">
            {scenes.map((scene, index) => (
              <button
                key={scene.id}
                onClick={() => {
                  saveCurrentScene()
                  setCurrentSceneIndex(index)
                }}
                className={`w-full text-left px-4 py-2 rounded transition-all ${
                  currentSceneIndex === index
                    ? 'bg-youtube text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                Scene {index + 1} ({scene.duration}s)
              </button>
            ))}
          </div>

          <button
            onClick={addScene}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-semibold transition-all"
          >
            + Add Scene
          </button>
        </div>
      </div>

      <div className="lg:col-span-3">
        <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
          <h3 className="text-xl font-bold mb-4 text-youtube">Canvas</h3>
          <div className="flex justify-center bg-black p-4 rounded-lg">
            <canvas ref={canvasRef} />
          </div>
          <p className="text-gray-400 text-sm mt-4 text-center">
            Click and drag objects to move them. Use the corner handles to resize.
          </p>
        </div>
      </div>
    </div>
  )
}
