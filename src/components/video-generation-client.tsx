"use client"

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { generateVideoFromPrompt } from "@/lib/actions/action";
import type { GenerateVideoInput, VideoGenerationResult } from "@/lib/validations";
import Video from "next-video";

export function VideoGenerationClient() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VideoGenerationResult | null>(null);
  const [progress, setProgress] = useState(0);

  function handleSubmit(formData: FormData) {
    setError(null);
    setResult(null);
    setProgress(0);
    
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
              
              <div className="flex-1 bg-black rounded-lg overflow-hidden">
                <Video
                  src={result.videoUrl}
                  autoPlay
                  loop
                  className="w-full h-full object-contain"
                  style={{ maxHeight: "100%" }}
                />
              </div>
              
              <Separator className="my-4" />
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">File Size:</span>
                  <span>{result.data.video.file_size ? `${(result.data.video.file_size / 1024 / 1024).toFixed(2)} MB` : "Unknown"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Format:</span>
                  <span>{result.data.video.content_type || "video/mp4"}</span>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full mt-4"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = result.videoUrl;
                    link.download = result.data.video?.file_name || 'generated-video.mp4';
                    link.click();
                  }}
                >
                  Download Video
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
