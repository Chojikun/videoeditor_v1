"use client"

/**
 * Image-to-Video Generation Component
 * 
 * IMPORTANT: This component follows mandatory next-video usage patterns.
 * - Uses next-video component for ALL video rendering (no native HTML video elements)
 * - Provides automatic optimization, CDN delivery, and better browser compatibility
 * - Includes proper error handling, accessibility, and loading states
 * - Follows cursor rules for video handling compliance
 */

import { useState, useTransition, useRef } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  VideoIcon, 
  UploadIcon, 
  DownloadIcon, 
  LoaderIcon, 
  SparklesIcon,
  CheckCircleIcon,
  CloudUploadIcon
} from "lucide-react"
import { generateVideoFromImage } from "@/lib/actions/action"
import { uploadGeneratedVideoToGCP } from "@/lib/actions/gcp-upload"
import type { GenerateImageToVideoInput } from "@/lib/validations"
import Video from "next-video"

export function ImageToVideoGenerator() {
  const [isPending, startTransition] = useTransition()
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string>("")
  const [error, setError] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [gcpUploadUrl, setGcpUploadUrl] = useState<string | null>(null)
  const [isUploadingToGCP, setIsUploadingToGCP] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [videoId, setVideoId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Handle image file selection
  function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError("Please select a valid image file")
      return
    }

    // Validate file size (8MB limit)
    if (file.size > 8 * 1024 * 1024) {
      setError("Image must be under 8MB")
      return
    }

    setImageFile(file)
    setError(null)

    // Create preview URL
    const reader = new FileReader()
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  // Handle form submission
  function handleSubmit(formData: FormData) {
    if (!imageFile) {
      setError("Please upload an image first")
      return
    }

    const prompt = formData.get("prompt") as string
    if (!prompt?.trim()) {
      setError("Please enter a prompt")
      return
    }

    setError(null)
    setIsGenerating(true)
    setProgress(10)
    setGcpUploadUrl(null)
    setIsUploadingToGCP(false)
    setUploadError(null)
    setVideoId(null)

    startTransition(async () => {
      try {
        // Convert image file to data URL for server-side processing
        const imageDataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = (e) => {
            const result = e.target?.result as string
            if (result) {
              resolve(result)
            } else {
              reject(new Error("Failed to read image file"))
            }
          }
          reader.onerror = () => reject(new Error("Failed to read image file"))
          reader.readAsDataURL(imageFile)
        })
        
        setProgress(40)

        const input: GenerateImageToVideoInput = {
          prompt: prompt,
          imageUrl: imageDataUrl, // Data URL that can be processed server-side
          aspectRatio: (formData.get("aspectRatio") as 'auto' | '16:9' | '9:16') || 'auto',
          resolution: (formData.get("resolution") as '720p' | '1080p') || '720p',
          generateAudio: formData.get("generateAudio") === "true",
          duration: '8s', // Fixed at 8s for image-to-video
        }

        setProgress(60)

        console.log("🎬 Starting video generation with prompt:", prompt)
        const result = await generateVideoFromImage(input)
        
        if (result.success) {
          setGeneratedVideoUrl(result.data.video.url)
          setProgress(100)
          console.log("✅ Video generation successful!")
          
          // Set generating to false after a short delay
          setTimeout(() => {
            setIsGenerating(false)
            setProgress(0)
          }, 1000)
          
          // Automatically upload to GCP after successful generation
          setIsUploadingToGCP(true)
          setUploadError(null)
          
          try {
            const title = `Image-to-Video - ${prompt.substring(0, 50)}...`
            const uploadResult = await uploadGeneratedVideoToGCP(
              result.data.video.url,
              title,
              `AI-generated video from image with prompt: ${prompt}`,
              "AI Generated Videos",
              "Videos created using AI image-to-video generation",
              {
                generationType: 'image-to-video',
                generationPrompt: prompt,
                generationSettings: {
                  aspectRatio: input.aspectRatio,
                  resolution: input.resolution,
                  duration: input.duration,
                  generateAudio: input.generateAudio,
                },
                requestId: result.requestId,
                originalVideoUrl: result.data.video.url,
              }
            )
            
            if (uploadResult.success) {
              setGcpUploadUrl(uploadResult.videoUrl)
              setVideoId(uploadResult.videoId)
              console.log("✅ Video uploaded to GCP and saved to database:", {
                gcpUrl: uploadResult.videoUrl,
                videoId: uploadResult.videoId
              })
            } else {
              setUploadError(uploadResult.error)
              console.error("❌ GCP upload failed:", uploadResult.error)
            }
          } catch (uploadErr) {
            const errorMessage = uploadErr instanceof Error ? uploadErr.message : "Failed to upload to cloud storage"
            setUploadError(errorMessage)
            console.error("❌ GCP upload error:", uploadErr)
          } finally {
            setIsUploadingToGCP(false)
          }
        } else {
          throw new Error(result.error || "Failed to generate video")
        }
      } catch (error) {
        console.error("❌ Video generation failed:", error)
        setError(error instanceof Error ? error.message : "Failed to generate video")
        setIsGenerating(false)
        setProgress(0)
      }
    })
  }

  // Download video function
  function downloadVideo() {
    if (!generatedVideoUrl) return

    const link = document.createElement('a')
    link.href = generatedVideoUrl
    link.download = 'generated-video.mp4'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Side - Input Form */}
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SparklesIcon className="h-5 w-5 text-violet-600" />
            Create AI Video
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            {/* Image Upload Section */}
            <div className="space-y-4">
              <Label htmlFor="image" className="text-sm font-medium">
                Source Image
              </Label>
              
              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isPending}
                  className="hidden"
                />
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isPending}
                  className="w-full gap-2"
                >
                  <UploadIcon className="h-4 w-4" />
                  Choose Image File
                </Button>
                
                {imagePreview && (
                  <div className="relative h-48 rounded-lg border overflow-hidden">
                    <Image 
                      src={imagePreview} 
                      alt="Preview" 
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-2 right-2 bg-green-600 text-white p-1 rounded-full">
                      <CheckCircleIcon className="h-4 w-4" />
                    </div>
                  </div>
                )}
                
                {imageFile && (
                  <p className="text-sm text-muted-foreground">
                    Selected: {imageFile.name} ({Math.round(imageFile.size / 1024)}KB)
                  </p>
                )}
              </div>
            </div>

            {/* Animation Prompt */}
            <div className="space-y-2">
              <Label htmlFor="prompt" className="text-sm font-medium">
                Animation Prompt
              </Label>
              <Textarea
                id="prompt"
                name="prompt"
                placeholder="Describe how the image should be animated. Include action, style, camera motion, and ambiance. For example: 'The leaves gently sway in the breeze, camera slowly zooms in, soft golden hour lighting'"
                required
                disabled={isPending}
                className="min-h-[120px] resize-none"
              />
              <p className="text-xs text-muted-foreground">
                Be specific about movements, camera angles, and atmosphere for best results.
              </p>
            </div>

            {/* Settings */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="aspectRatio" className="text-sm font-medium">
                  Aspect Ratio
                </Label>
                <Select name="aspectRatio" defaultValue="auto" disabled={isPending}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto</SelectItem>
                    <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                    <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="resolution" className="text-sm font-medium">
                  Resolution
                </Label>
                <Select name="resolution" defaultValue="720p" disabled={isPending}>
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

            {/* Duration info (fixed for image-to-video) */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-700">
                ⏱️ <strong>Duration:</strong> All image-to-video animations are 8 seconds long for optimal quality.
              </p>
            </div>
            
            {/* Hidden duration input since it's fixed at 8s for image-to-video */}
            <input type="hidden" name="duration" value="8s" />

            {/* Audio Option */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="generateAudio"
                name="generateAudio"
                value="true"
                defaultChecked
                disabled={isPending}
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
                  <span className="text-sm font-medium">Generating video...</span>
                </div>
                <Progress value={progress} className="w-full" />
                <p className="text-xs text-muted-foreground">
                  This may take 1-2 minutes. Please wait while AI creates your video.
                </p>
                <div className="mt-2 text-xs text-blue-600">
                  Video will be optimized with next-video for best playback performance
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <Button 
              type="submit" 
              disabled={isPending || !imageFile || isGenerating} 
              className="w-full bg-violet-600 hover:bg-violet-700 text-white gap-2"
            >
              {isPending || isGenerating ? (
                <>
                  <LoaderIcon className="h-4 w-4 animate-spin" />
                  Generating Video...
                </>
              ) : (
                <>
                  <SparklesIcon className="h-4 w-4" />
                  Generate AI Video
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Right Side - Generated Video Result */}
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <VideoIcon className="h-5 w-5 text-blue-600" />
            Generated Video
          </CardTitle>
        </CardHeader>
        <CardContent>
          {generatedVideoUrl ? (
            <div className="space-y-4">
              {/* next-video component - provides automatic optimization, CDN delivery, and better browser compatibility */}
              <div className="relative bg-black rounded-lg overflow-hidden">
                <Video
                  src={generatedVideoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="w-full aspect-video"
                  style={{
                    '--media-primary-color': '#2563eb',
                    '--media-accent-color': '#3b82f6',
                    '--media-secondary-color': 'rgba(37, 99, 235, 0.1)'
                  }}
                  onError={(e) => {
                    console.error('next-video playback error:', e);
                    setError('Video playback failed. Please try downloading the video instead.');
                  }}
                  onLoadStart={() => console.log('next-video: Image-to-video loading started')}
                  onCanPlay={() => console.log('next-video: Image-to-video can play - optimized delivery ready')}
                  aria-label="Generated AI video from image animation"
                  title="AI Generated Video from Image - Click to play/pause"
                />
              </div>
              
              {/* Video Info */}
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                  <span className="text-sm font-medium text-green-800">
                    Video generated successfully!
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-green-600">✓ Optimized with next-video</span>
                  <span className="text-green-600">✓ CDN delivery ready</span>
                </div>
              </div>

              {/* Upload to Cloud Storage Status */}
              {isUploadingToGCP && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-blue-700">
                    <CloudUploadIcon className="h-4 w-4 animate-pulse" />
                    <span>Uploading to cloud storage...</span>
                  </div>
                </div>
              )}
              
              {uploadError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-700">
                    <strong>Upload failed:</strong> {uploadError}
                  </p>
                </div>
              )}
              
              {gcpUploadUrl && videoId && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-green-700">
                      <CloudUploadIcon className="h-4 w-4" />
                      <span>Video saved to cloud storage!</span>
                    </div>
                    <div className="text-xs text-green-600 ml-6">
                      ✓ Saved to database • Available in your dashboard
                    </div>
                  </div>
                </div>
              )}

              {/* Download Buttons */}
              <div className="grid grid-cols-1 gap-2">
                {gcpUploadUrl && (
                  <Button 
                    className="w-full gap-2 bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = gcpUploadUrl;
                      link.download = 'generated-video.mp4';
                      link.click();
                    }}
                  >
                    <DownloadIcon className="h-4 w-4" />
                    Download from Cloud Storage
                  </Button>
                )}
                
                <Button 
                  onClick={downloadVideo}
                  variant="outline"
                  className="w-full gap-2"
                >
                  <DownloadIcon className="h-4 w-4" />
                  Download Original
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <VideoIcon className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No video yet</h3>
              <p className="text-muted-foreground">
                Upload an image and enter a prompt to generate your AI video.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
