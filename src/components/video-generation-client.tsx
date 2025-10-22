"use client"

/**
 * Text-to-Video Generation Component
 * 
 * IMPORTANT: This component follows mandatory next-video usage patterns.
 * - Uses next-video component for ALL video rendering (no native HTML video elements)
 * - Provides automatic optimization, CDN delivery, and better browser compatibility
 * - Includes proper error handling, accessibility, and loading states
 * - Follows cursor rules for video handling compliance
 */

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { generateVideoFromPrompt } from "@/lib/actions/action";
import { uploadGeneratedVideoToGCP } from "@/lib/actions/gcp-upload";
import type { GenerateVideoInput, VideoGenerationResult } from "@/lib/validations";
import { DownloadIcon, CloudUploadIcon } from "lucide-react";
import Video from "next-video";

export function VideoGenerationClient() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VideoGenerationResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [gcpUploadUrl, setGcpUploadUrl] = useState<string | null>(null);
  const [isUploadingToGCP, setIsUploadingToGCP] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [videoId, setVideoId] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    setResult(null);
    setProgress(0);
    setGcpUploadUrl(null);
    setIsUploadingToGCP(false);
    setUploadError(null);
    setVideoId(null);
    
    const input: GenerateVideoInput = {
      prompt: formData.get("prompt") as string,
      aspect_ratio: (formData.get("aspect_ratio") as "16:9" | "9:16" | "1:1") || "16:9",
      duration: "8s",
      resolution: (formData.get("resolution") as "720p" | "1080p") || "720p",
      negative_prompt: formData.get("negative_prompt") as string || undefined,
      enhance_prompt: formData.get("enhance_prompt") === "on",
      auto_fix: true,
      generate_audio: formData.get("generate_audio") === "on",
    };

    startTransition(async () => {
      try {
        // Simulate progress for better UX
        const progressInterval = setInterval(() => {
          setProgress(prev => {
            if (prev >= 90) {
              clearInterval(progressInterval);
              return 90;
            }
            return prev + Math.random() * 10;
          });
        }, 1000);

        const result = await generateVideoFromPrompt(input);
        
        clearInterval(progressInterval);
        setProgress(100);
        
        if (result.success) {
          setResult(result);
          
          // Automatically upload to GCP after successful generation
          setIsUploadingToGCP(true);
          setUploadError(null);
          
          try {
            const title = `Generated Video - ${input.prompt.substring(0, 50)}...`;
            const uploadResult = await uploadGeneratedVideoToGCP(
              result.videoUrl,
              title,
              `AI-generated video from prompt: ${input.prompt}`,
              "AI Generated Videos",
              "Videos created using AI text-to-video generation",
              {
                generationType: 'text-to-video',
                generationPrompt: input.prompt,
                generationSettings: {
                  aspectRatio: input.aspect_ratio,
                  resolution: input.resolution,
                  duration: input.duration,
                  generateAudio: input.generate_audio,
                  enhancePrompt: input.enhance_prompt,
                  negativePrompt: input.negative_prompt,
                },
                requestId: result.requestId,
                originalVideoUrl: result.videoUrl,
              }
            );
            
            if (uploadResult.success) {
              setGcpUploadUrl(uploadResult.videoUrl);
              setVideoId(uploadResult.videoId);
              console.log("✅ Video uploaded to GCP and saved to database:", {
                gcpUrl: uploadResult.videoUrl,
                videoId: uploadResult.videoId
              });
            } else {
              setUploadError(uploadResult.error);
              console.error("❌ GCP upload failed:", uploadResult.error);
            }
          } catch (uploadErr) {
            const errorMessage = uploadErr instanceof Error ? uploadErr.message : "Failed to upload to cloud storage";
            setUploadError(errorMessage);
            console.error("❌ GCP upload error:", uploadErr);
          } finally {
            setIsUploadingToGCP(false);
          }
        } else {
          setError(result.error);
        }
      } catch {
        setError("Failed to generate video");
        setProgress(0);
      }
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-200px)]">
      {/* Left Side - Input Form */}
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🎬 Video Prompt
            <Badge variant="outline">AI Generation</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <form action={handleSubmit} className="flex flex-col h-full space-y-6">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-3">
                Describe your video
              </label>
              <Textarea
                name="prompt"
                placeholder="A serene sunset over a calm ocean with gentle waves, golden hour lighting, cinematic shot..."
                required
                disabled={isPending}
                className="h-32 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Aspect Ratio</label>
                <Select name="aspect_ratio" defaultValue="16:9" disabled={isPending}>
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

            <div>
              <label className="block text-sm font-medium mb-2">Duration</label>
              <Select name="duration" defaultValue="8s" disabled={true}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="8s">8 seconds (Fixed)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Resolution</label>
              <Select name="resolution" defaultValue="720p" disabled={isPending}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="720p">720p (HD)</SelectItem>
                  <SelectItem value="1080p">1080p (Full HD)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Negative Prompt (Optional)
              </label>
              <Textarea
                name="negative_prompt"
                placeholder="blurry, low quality, distorted..."
                disabled={isPending}
                className="h-20 resize-none"
              />
            </div>

            <div className="flex gap-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="enhance_prompt"
                  defaultChecked
                  disabled={isPending}
                  className="rounded"
                />
                <span className="text-sm">Enhance prompt</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="generate_audio"
                  defaultChecked
                  disabled={isPending}
                  className="rounded"
                />
                <span className="text-sm">Generate audio</span>
              </label>
            </div>

            {isPending && (
              <div className="space-y-3">
                <Progress value={progress} className="w-full" />
                <p className="text-sm text-muted-foreground text-center">
                  Generating your video... This may take a few minutes.
                </p>
              </div>
            )}

            <Button 
              type="submit" 
              disabled={isPending} 
              className="w-full"
              size="lg"
            >
              {isPending ? "Generating Video..." : "Generate Video"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Right Side - Video Result */}
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🎥 Generated Video
            {result && <Badge variant="default">Ready</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          {!result && !error && !isPending && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <div className="text-6xl mb-4">🎬</div>
                <p className="text-lg font-medium">No video generated yet</p>
                <p className="text-sm">Enter a prompt and click generate to create your video</p>
              </div>
            </div>
          )}

          {isPending && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4 animate-pulse">🎬</div>
                <p className="text-lg font-medium">Creating your video...</p>
                <p className="text-sm text-muted-foreground">Please wait while AI generates your content</p>
                <div className="mt-4 text-xs text-muted-foreground">
                  Video will be optimized with next-video for best playback performance
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">❌</div>
                <p className="text-lg font-medium text-destructive">Generation Failed</p>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
            </div>
          )}

          {result && result.success && (
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <Badge variant="outline">✅ Generation Complete</Badge>
                <Badge variant="secondary">Request ID: {result.requestId.slice(0, 8)}...</Badge>
              </div>
              
              {/* next-video component - provides automatic optimization, CDN delivery, and better browser compatibility */}
              <div className="flex-1 bg-black rounded-lg overflow-hidden">
                <Video
                  src={result.videoUrl}
                  poster={result.data.video?.poster_url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="w-full h-full object-contain"
                  style={{ 
                    maxHeight: "100%",
                    '--media-primary-color': '#8b5cf6',
                    '--media-accent-color': '#a855f7',
                    '--media-secondary-color': 'rgba(139, 92, 246, 0.1)'
                  }}
                  onError={(e) => {
                    console.error('next-video playback error:', e);
                    setError('Video playback failed. Please try downloading the video instead.');
                  }}
                  onLoadStart={() => console.log('next-video: Loading started')}
                  onCanPlay={() => console.log('next-video: Can play - optimized delivery ready')}
                  aria-label="Generated AI video preview"
                  title="AI Generated Video - Click to play/pause"
                />
              </div>
              
              <Separator className="my-4" />
              
              {/* Upload to Cloud Storage Status */}
              {isUploadingToGCP && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-blue-700">
                    <CloudUploadIcon className="h-4 w-4 animate-pulse" />
                    <span>Uploading to cloud storage...</span>
                  </div>
                </div>
              )}
              
              {uploadError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-700">
                    <strong>Upload failed:</strong> {uploadError}
                  </p>
                </div>
              )}
              
              {gcpUploadUrl && videoId && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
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
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">File Size:</span>
                  <span>{result.data.video.file_size ? `${(result.data.video.file_size / 1024 / 1024).toFixed(2)} MB` : "Unknown"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Format:</span>
                  <span>{result.data.video.content_type || "video/mp4"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Optimization:</span>
                  <span className="text-green-600">✓ next-video CDN</span>
                </div>
                
                {/* Download Buttons */}
                <div className="grid grid-cols-1 gap-2 mt-4">
                  {gcpUploadUrl && (
                    <Button 
                      className="w-full gap-2 bg-green-600 hover:bg-green-700"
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
                    variant="outline" 
                    className="w-full gap-2"
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = result.videoUrl;
                      link.download = result.data.video?.file_name || 'generated-video.mp4';
                      link.click();
                    }}
                  >
                    <DownloadIcon className="h-4 w-4" />
                    Download Original
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
