"use client"

/**
 * Video Story Creator V2 Component
 * 
 * Enhanced version with 3-column table layout:
 * - Column 1: Scene prompt
 * - Column 2: Video preview
 * - Column 3: Download button (disabled until video is ready)
 * 
 * Bottom section: Combined video preview using Remotion
 */

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { 
  VideoIcon, 
  PlusCircleIcon,
  XCircleIcon,
  SparklesIcon,
  LoaderIcon,
  AlertCircleIcon,
  DownloadIcon,
  CheckCircleIcon,
  CloudUploadIcon
} from "lucide-react"
import { createVideoStorySchema, type CreateVideoStoryInput } from "@/lib/validations"
import { generateVideoStory, type SceneGenerationResult } from "@/lib/actions/video-story-generation"
import { CombinedVideoPlayer } from "@/components/video/combined-video-player"
import { combineVideoScenes } from "@/lib/actions/combine-video-scenes"

type SceneInput = {
  id: string;
  prompt: string;
}

export function VideoStoryCreatorV2() {
  const [isPending, startTransition] = useTransition()
  const [videoTitle, setVideoTitle] = useState("")
  const [scenes, setScenes] = useState<SceneInput[]>([
    { id: "1", prompt: "" },
    { id: "2", prompt: "" },
    { id: "3", prompt: "" },
  ])
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [generatedScenes, setGeneratedScenes] = useState<SceneGenerationResult[]>([])
  const [generationComplete, setGenerationComplete] = useState(false)
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9')
  const [resolution, setResolution] = useState<'720p' | '1080p'>('720p')
  const [generateAudio, setGenerateAudio] = useState(true)
  
  // Combined video state
  const [isCombining, setIsCombining] = useState(false)
  const [combinedVideoUrl, setCombinedVideoUrl] = useState<string | null>(null)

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
      aspectRatio,
      resolution,
      generateAudio,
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
    setGeneratedScenes([])
    setGenerationComplete(false)
    setCombinedVideoUrl(null)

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

  // Handle combining videos
  async function handleCombineVideos() {
    if (!generationComplete || generatedScenes.length === 0) {
      setError("No scenes to combine. Please generate videos first.")
      return
    }

    const successfulScenes = generatedScenes.filter(s => s.status === 'success' && s.gcpUrl)
    
    if (successfulScenes.length === 0) {
      setError("No successfully generated scenes to combine.")
      return
    }

    setIsCombining(true)
    setError(null)

    try {
      console.log("🎬 Combining video scenes...")
      
      const result = await combineVideoScenes({
        videoTitle,
        scenes: successfulScenes.map(scene => ({
          videoUrl: scene.gcpUrl!,
          prompt: scene.prompt,
          sceneNumber: scene.sceneNumber,
        })),
        aspectRatio,
        resolution,
      })

      if (!result.success) {
        throw new Error(result.error)
      }

      setCombinedVideoUrl(result.combinedVideoUrl!)
      
      console.log("✅ Videos combined successfully:", result.combinedVideoUrl)
    } catch (error) {
      console.error("❌ Failed to combine videos:", error)
      setError(error instanceof Error ? error.message : "Failed to combine videos")
    } finally {
      setIsCombining(false)
    }
  }

  // Download individual scene
  function downloadScene(sceneUrl: string, sceneNumber: number) {
    const link = document.createElement('a')
    link.href = sceneUrl
    link.download = `${videoTitle}-scene-${sceneNumber}.mp4`
    link.target = '_blank'
    link.click()
  }

  return (
    <div className="space-y-8">
      {/* Top Section - Input Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SparklesIcon className="h-5 w-5 text-violet-600" />
            Create Video Story
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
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

            {/* Settings */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="aspectRatio" className="text-sm font-medium">
                  Aspect Ratio
                </Label>
                <Select 
                  value={aspectRatio} 
                  onValueChange={(value: '16:9' | '9:16' | '1:1') => setAspectRatio(value)}
                  disabled={isPending || isGenerating}
                >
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
                <Select 
                  value={resolution} 
                  onValueChange={(value: '720p' | '1080p') => setResolution(value)}
                  disabled={isPending || isGenerating}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="720p">720p (Faster)</SelectItem>
                    <SelectItem value="1080p">1080p (Higher Quality)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="generateAudio" className="text-sm font-medium">
                  Audio
                </Label>
                <div className="flex items-center h-10 px-3 border rounded-md">
                  <input
                    type="checkbox"
                    id="generateAudio"
                    checked={generateAudio}
                    onChange={(e) => setGenerateAudio(e.target.checked)}
                    disabled={isPending || isGenerating}
                    className="rounded border-gray-300 mr-2"
                  />
                  <Label htmlFor="generateAudio" className="text-sm cursor-pointer">
                    Generate Audio
                  </Label>
                </div>
              </div>
            </div>

            {/* Add Scene Button */}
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
          </div>
        </CardContent>
      </Card>

      {/* Spacer */}
      <Separator className="my-8" />

      {/* Scenes Table - 3 Columns */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <VideoIcon className="h-5 w-5 text-blue-600" />
            Scene Prompts & Videos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4 font-medium text-sm">Scene Prompt</th>
                    <th className="text-left p-4 font-medium text-sm w-80">Video Preview</th>
                    <th className="text-left p-4 font-medium text-sm w-40">Download</th>
                  </tr>
                </thead>
                <tbody>
                  {scenes.map((scene, index) => {
                    const fieldErrorKey = `scenes.${index}.prompt`
                    const hasError = fieldErrors[fieldErrorKey]
                    const generatedScene = generatedScenes.find(s => s.sceneNumber === index + 1)
                    const isReady = generatedScene?.status === 'success' && generatedScene.gcpUrl
                    
                    return (
                      <tr key={scene.id} className="border-b hover:bg-muted/50">
                        {/* Column 1: Scene Prompt */}
                        <td className="p-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between mb-1">
                              <Label 
                                htmlFor={`scene-${scene.id}`} 
                                className="text-xs font-medium text-muted-foreground"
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
                              placeholder={`Describe scene ${index + 1}...`}
                              value={scene.prompt}
                              onChange={(e) => updateScenePrompt(scene.id, e.target.value)}
                              disabled={isPending || isGenerating}
                              className={`min-h-[100px] resize-none ${hasError ? "border-red-500" : ""}`}
                            />
                            {hasError && (
                              <p className="text-xs text-red-600">{fieldErrors[fieldErrorKey][0]}</p>
                            )}
                          </div>
                        </td>

                        {/* Column 2: Video Preview */}
                        <td className="p-4">
                          <div className="w-full h-48 bg-muted rounded-lg overflow-hidden flex items-center justify-center">
                            {isGenerating && !generatedScene && (
                              <div className="text-center space-y-2">
                                <LoaderIcon className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
                                <p className="text-xs text-muted-foreground">Waiting...</p>
                              </div>
                            )}
                            {isGenerating && generatedScene && generatedScene.status === 'success' && (
                              <div className="text-center space-y-2">
                                <LoaderIcon className="h-8 w-8 animate-spin text-violet-600 mx-auto" />
                                <p className="text-xs text-violet-600 font-medium">Generating...</p>
                              </div>
                            )}
                            {isReady && (
                              <video
                                src={generatedScene.gcpUrl}
                                className="w-full h-full object-cover"
                                controls
                                preload="metadata"
                              />
                            )}
                            {generatedScene?.status === 'error' && (
                              <div className="text-center space-y-2 p-4">
                                <AlertCircleIcon className="h-8 w-8 text-red-500 mx-auto" />
                                <p className="text-xs text-red-600">{generatedScene.error}</p>
                              </div>
                            )}
                            {!isGenerating && !generatedScene && (
                              <div className="text-center space-y-2">
                                <VideoIcon className="h-8 w-8 text-muted-foreground mx-auto" />
                                <p className="text-xs text-muted-foreground">No video yet</p>
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Column 3: Download Button */}
                        <td className="p-4">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={!isReady}
                            onClick={() => isReady && downloadScene(generatedScene.gcpUrl!, generatedScene.sceneNumber)}
                            className="w-full gap-2"
                          >
                            <DownloadIcon className="h-4 w-4" />
                            {isReady ? "Download" : "Not Ready"}
                          </Button>
                          {isReady && (
                            <div className="mt-2 flex items-center gap-1 text-xs text-green-600">
                              <CloudUploadIcon className="h-3 w-3" />
                              <span>Uploaded</span>
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Spacer */}
      <Separator className="my-8" />

      {/* Combined Video Section */}
      {generationComplete && generatedScenes.filter(s => s.status === 'success').length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <VideoIcon className="h-5 w-5 text-purple-600" />
              Combined Video Story
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!combinedVideoUrl && !isCombining && (
              <div className="text-center py-8 space-y-4">
                <p className="text-sm text-muted-foreground">
                  Combine all your generated scenes into a single video story with transitions
                </p>
                <Button
                  onClick={handleCombineVideos}
                  className="gap-2 bg-purple-600 hover:bg-purple-700"
                >
                  <SparklesIcon className="h-4 w-4" />
                  Combine All Scenes ({generatedScenes.filter(s => s.status === 'success').length} videos)
                </Button>
              </div>
            )}

            {isCombining && (
              <div className="text-center py-8 space-y-4">
                <LoaderIcon className="h-12 w-12 animate-spin text-purple-600 mx-auto" />
                <p className="text-sm font-medium">Combining videos...</p>
                <p className="text-xs text-muted-foreground">
                  This process uses Remotion to stitch your scenes together
                </p>
              </div>
            )}

            {combinedVideoUrl && (
              <div className="space-y-4">
                <CombinedVideoPlayer
                  videoUrl={combinedVideoUrl}
                  title={videoTitle}
                  sceneCount={generatedScenes.filter(s => s.status === 'success').length}
                />
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    <p className="font-medium">Combined video ready!</p>
                    <p className="text-xs">Uploaded to cloud storage</p>
                  </div>
                  <Button
                    onClick={() => {
                      const link = document.createElement('a')
                      link.href = combinedVideoUrl
                      link.download = `${videoTitle}-combined.mp4`
                      link.target = '_blank'
                      link.click()
                    }}
                    className="gap-2 bg-green-600 hover:bg-green-700"
                  >
                    <DownloadIcon className="h-4 w-4" />
                    Download Combined Video
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Generate Button at Bottom */}
      <div className="sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t pt-6 pb-4">
        <div className="container mx-auto max-w-4xl">
          <Button 
            onClick={() => {
              const formData = new FormData()
              formData.set('aspectRatio', aspectRatio)
              formData.set('resolution', resolution)
              formData.set('generateAudio', generateAudio.toString())
              handleSubmit(formData)
            }}
            disabled={isPending || isGenerating || !videoTitle.trim() || scenes.some(s => !s.prompt.trim())} 
            className="w-full bg-violet-600 hover:bg-violet-700 text-white gap-2 h-14 text-lg shadow-lg"
            size="lg"
          >
            {isPending || isGenerating ? (
              <>
                <LoaderIcon className="h-5 w-5 animate-spin" />
                Generating Video Story...
              </>
            ) : (
              <>
                <SparklesIcon className="h-5 w-5" />
                Generate Video Story ({scenes.length} scenes)
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

