"use client"

/**
 * Video Story Creator Component
 * 
 * Multi-scene video generation with dynamic prompt inputs.
 * - Allows video title and multiple scene prompts
 * - Starting with 3 scenes, expandable up to 20
 * - Each scene can be individually managed
 * - Follows cursor rules for video handling and UI components
 */

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  VideoIcon, 
  PlusCircleIcon,
  XCircleIcon,
  SparklesIcon,
  LoaderIcon,
  PlayCircleIcon,
  AlertCircleIcon,
  DownloadIcon,
  CheckCircleIcon,
  XIcon,
  CloudUploadIcon
} from "lucide-react"
import { createVideoStorySchema, type CreateVideoStoryInput } from "@/lib/validations"
import { VideoStoryPlayer } from "@/components/video/video-story-player"
import type { Scene as RemotionScene } from "@/remotion/compositions/VideoStoryComposition"
import { generateVideoStory, type SceneGenerationResult } from "@/lib/actions/video-story-generation"

type SceneInput = {
  id: string;
  prompt: string;
}

export function VideoStoryCreator() {
  const [isPending, startTransition] = useTransition()
  const [videoTitle, setVideoTitle] = useState("")
  const [scenes, setScenes] = useState<SceneInput[]>([
    { id: "1", prompt: "" },
    { id: "2", prompt: "" },
    { id: "3", prompt: "" },
  ])
  const [showPreview, setShowPreview] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentScene, setCurrentScene] = useState(0)
  const [generatedScenes, setGeneratedScenes] = useState<SceneGenerationResult[]>([])
  const [generationComplete, setGenerationComplete] = useState(false)

  // Add new scene
  function addScene() {
    if (scenes.length >= 20) {
      setError("Maximum 20 scenes allowed")
      return
    }
    
    const newScene: SceneInput = {
      id: Date.now().toString(),
      prompt: "",
    }
    setScenes([...scenes, newScene])
    setError(null)
  }

  // Remove scene
  function removeScene(id: string) {
    if (scenes.length <= 3) {
      setError("Minimum 3 scenes required")
      return
    }
    
    setScenes(scenes.filter(scene => scene.id !== id))
    setError(null)
  }

  // Update scene prompt
  function updateScenePrompt(id: string, prompt: string) {
    setScenes(scenes.map(scene => 
      scene.id === id ? { ...scene, prompt } : scene
    ))
    // Clear field errors when user types
    if (fieldErrors[`scenes.${scenes.findIndex(s => s.id === id)}.prompt`]) {
      const newFieldErrors = { ...fieldErrors }
      delete newFieldErrors[`scenes.${scenes.findIndex(s => s.id === id)}.prompt`]
      setFieldErrors(newFieldErrors)
    }
  }

  // Handle form submission
  function handleSubmit(formData: FormData) {
    setError(null)
    setFieldErrors({})

    // Construct input object
    const input: CreateVideoStoryInput = {
      videoTitle: videoTitle.trim(),
      scenes: scenes.map(scene => ({ prompt: scene.prompt.trim() })),
      aspectRatio: (formData.get("aspectRatio") as '16:9' | '9:16' | '1:1') || '16:9',
      resolution: (formData.get("resolution") as '720p' | '1080p') || '720p',
      generateAudio: formData.get("generateAudio") === "true",
    }

    // Validate with Zod
    const validation = createVideoStorySchema.safeParse(input)
    
    if (!validation.success) {
      const errors = validation.error.flatten()
      setFieldErrors(errors.fieldErrors as Record<string, string[]>)
      setError("Please fix the validation errors below")
      return
    }

    setIsGenerating(true)
    setProgress(0)
    setShowPreview(true) // Show Remotion preview immediately
    setCurrentScene(0)
    setGeneratedScenes([])
    setGenerationComplete(false)

    startTransition(async () => {
      try {
        console.log("🎬 Generating video story with API:", {
          title: input.videoTitle,
          sceneCount: input.scenes.length,
          settings: {
            aspectRatio: input.aspectRatio,
            resolution: input.resolution,
            generateAudio: input.generateAudio,
          }
        })

        // Call the actual video generation API
        const result = await generateVideoStory(input)

        if (!result.success) {
          throw new Error(result.error)
        }

        // Update progress as scenes complete
        setProgress(100)
        setGeneratedScenes(result.scenes)
        setGenerationComplete(true)
        setIsGenerating(false)
        
        console.log("✅ Video story generation complete!", {
          totalScenes: result.totalScenes,
          uploadedToGCP: result.uploadedToGCP,
          totalDuration: result.totalDuration
        })
      } catch (error) {
        console.error("❌ Video story generation failed:", error)
        setError(error instanceof Error ? error.message : "Failed to generate video story")
        setIsGenerating(false)
        setProgress(0)
      }
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Side - Input Form */}
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SparklesIcon className="h-5 w-5 text-violet-600" />
            Create Video Story
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            {/* Video Title */}
            <div className="space-y-2">
              <Label htmlFor="videoTitle" className="text-sm font-medium">
                Video Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="videoTitle"
                name="videoTitle"
                placeholder="Enter your video title (e.g., 'A Day in the Life')"
                value={videoTitle}
                onChange={(e) => {
                  setVideoTitle(e.target.value)
                  if (fieldErrors.videoTitle) {
                    const newFieldErrors = { ...fieldErrors }
                    delete newFieldErrors.videoTitle
                    setFieldErrors(newFieldErrors)
                  }
                }}
                disabled={isPending || isGenerating}
                className={fieldErrors.videoTitle ? "border-red-500" : ""}
              />
              {fieldErrors.videoTitle && (
                <p className="text-sm text-red-600">{fieldErrors.videoTitle[0]}</p>
              )}
            </div>

            {/* Scene Prompts */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">
                  Scene Prompts ({scenes.length}/20) <span className="text-red-500">*</span>
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addScene}
                  disabled={isPending || isGenerating || scenes.length >= 20}
                  className="gap-2"
                >
                  <PlusCircleIcon className="h-4 w-4" />
                  Add Scene
                </Button>
              </div>

              <div className="space-y-3">
                {scenes.map((scene, index) => {
                  const fieldErrorKey = `scenes.${index}.prompt`
                  const hasError = fieldErrors[fieldErrorKey]
                  
                  return (
                    <div key={scene.id} className="relative">
                      <div className="flex items-start gap-2">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <Label 
                              htmlFor={`scene-${scene.id}`} 
                              className="text-xs text-muted-foreground"
                            >
                              Scene {index + 1}
                            </Label>
                            {scenes.length > 3 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeScene(scene.id)}
                                disabled={isPending || isGenerating}
                                className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <XCircleIcon className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                          <Textarea
                            id={`scene-${scene.id}`}
                            placeholder={`Describe scene ${index + 1}. Be specific about actions, setting, and mood. (e.g., "A serene sunrise over a mountain lake with birds flying across the golden sky")`}
                            value={scene.prompt}
                            onChange={(e) => updateScenePrompt(scene.id, e.target.value)}
                            disabled={isPending || isGenerating}
                            className={`min-h-[100px] resize-none ${hasError ? "border-red-500" : ""}`}
                          />
                          {hasError && (
                            <p className="text-xs text-red-600">{fieldErrors[fieldErrorKey][0]}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <p className="text-xs text-muted-foreground">
                💡 Tip: Each scene will generate an 8-second video clip. All clips will be combined into your final video story.
              </p>
            </div>

            {/* Settings */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="aspectRatio" className="text-sm font-medium">
                  Aspect Ratio
                </Label>
                <Select name="aspectRatio" defaultValue="16:9" disabled={isPending || isGenerating}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                    <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
                    <SelectItem value="1:1">1:1 (Square)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="resolution" className="text-sm font-medium">
                  Resolution
                </Label>
                <Select name="resolution" defaultValue="720p" disabled={isPending || isGenerating}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="720p">720p (Faster)</SelectItem>
                    <SelectItem value="1080p">1080p (Higher Quality)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Audio Option */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="generateAudio"
                name="generateAudio"
                value="true"
                defaultChecked
                disabled={isPending || isGenerating}
                className="rounded border-gray-300"
              />
              <Label htmlFor="generateAudio" className="text-sm">
                Generate Audio (recommended for immersive videos)
              </Label>
            </div>

            {/* Generation Progress */}
            {isGenerating && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <LoaderIcon className="h-4 w-4 animate-spin text-violet-600" />
                  <span className="text-sm font-medium">
                    Generating videos with AI...
                  </span>
                </div>
                <Progress value={progress} className="w-full" />
                <p className="text-xs text-muted-foreground">
                  This may take several minutes. Each scene is being generated and uploaded to cloud storage.
                </p>
              </div>
            )}

            {/* Generation Complete */}
            {generationComplete && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-green-700 font-medium">
                  <CheckCircleIcon className="h-4 w-4" />
                  <span>All scenes generated and uploaded successfully!</span>
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                <AlertCircleIcon className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <Button 
              type="submit" 
              disabled={isPending || isGenerating || !videoTitle.trim() || scenes.some(s => !s.prompt.trim())} 
              className="w-full bg-violet-600 hover:bg-violet-700 text-white gap-2"
            >
              {isPending || isGenerating ? (
                <>
                  <LoaderIcon className="h-4 w-4 animate-spin" />
                  Generating Video Story...
                </>
              ) : (
                <>
                  <SparklesIcon className="h-4 w-4" />
                  Generate Video Story ({scenes.length} scenes)
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Right Side - Preview & Results */}
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <VideoIcon className="h-5 w-5 text-blue-600" />
            Video Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          {showPreview && videoTitle.trim() && scenes.length > 0 ? (
            <div className="space-y-4">
              {/* Preview message */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700 font-medium">
                  👁️ Remotion Preview - This is how your video will look
                </p>
              </div>

              {/* Remotion Video Player */}
              <VideoStoryPlayer
                title={videoTitle}
                scenes={scenes.map(scene => ({
                  prompt: scene.prompt,
                  duration: 8, // Each scene is 8 seconds
                } as RemotionScene))}
                compositionWidth={1920}
                compositionHeight={1080}
                fps={30}
                showControls={true}
              />

              {/* Story Overview */}
              <div className="space-y-2 pt-4">
                <h3 className="font-semibold">{videoTitle}</h3>
                <div className="text-sm text-muted-foreground">
                  {scenes.length} scenes • Total duration: ~{scenes.length * 8 + 4} seconds (includes title & end cards)
                </div>
              </div>

              {/* Generated Videos Section */}
              {generatedScenes.length > 0 && (
                <div className="space-y-2 border-t pt-4">
                  <Label className="text-sm font-medium">Generated Videos (AI):</Label>
                  <div className="space-y-2">
                    {generatedScenes.map((sceneResult) => (
                      <div 
                        key={sceneResult.sceneNumber}
                        className={`p-3 rounded-lg text-sm ${
                          sceneResult.status === 'success' 
                            ? 'bg-green-50 border border-green-200' 
                            : 'bg-red-50 border border-red-200'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {sceneResult.status === 'success' ? (
                            <CheckCircleIcon className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          ) : (
                            <XIcon className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <div className="font-medium text-xs text-muted-foreground">
                                Scene {sceneResult.sceneNumber} • 8 seconds
                              </div>
                              {sceneResult.status === 'success' && sceneResult.gcpUrl && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-7 gap-1"
                                  onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = sceneResult.gcpUrl!;
                                    link.download = `scene-${sceneResult.sceneNumber}.mp4`;
                                    link.click();
                                  }}
                                >
                                  <DownloadIcon className="h-3 w-3" />
                                  Download
                                </Button>
                              )}
                            </div>
                            <p className="text-xs mb-2">{sceneResult.prompt}</p>
                            {sceneResult.status === 'success' ? (
                              <div className="flex items-center gap-2 text-xs text-green-700">
                                <CloudUploadIcon className="h-3 w-3" />
                                <span>Uploaded to cloud storage</span>
                              </div>
                            ) : (
                              <p className="text-xs text-red-700">
                                Error: {sceneResult.error}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Download all button */}
                  {generatedScenes.filter(s => s.status === 'success').length > 1 && (
                    <Button
                      className="w-full gap-2 bg-green-600 hover:bg-green-700 text-white mt-2"
                      onClick={() => {
                        generatedScenes
                          .filter(s => s.status === 'success' && s.gcpUrl)
                          .forEach((scene, index) => {
                            setTimeout(() => {
                              const link = document.createElement('a');
                              link.href = scene.gcpUrl!;
                              link.download = `${videoTitle}-scene-${scene.sceneNumber}.mp4`;
                              link.click();
                            }, index * 500); // Stagger downloads
                          });
                      }}
                    >
                      <DownloadIcon className="h-4 w-4" />
                      Download All Scenes ({generatedScenes.filter(s => s.status === 'success').length} videos)
                    </Button>
                  )}
                </div>
              )}

              {/* Info message */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-700">
                  ℹ️ The Remotion preview shows how your scenes will be animated. Generated videos are available for download above.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <VideoIcon className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No video story yet</h3>
              <p className="text-muted-foreground text-sm">
                Enter a video title and scene prompts to create your AI-powered video story.
              </p>
              <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                <p>✓ Start with at least 3 scenes</p>
                <p>✓ Add up to 20 scenes total</p>
                <p>✓ Each scene is 8 seconds</p>
                <p>✓ Preview with Remotion player</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

