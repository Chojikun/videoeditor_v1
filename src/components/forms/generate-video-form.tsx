"use client"

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { generateVideo } from "@/lib/actions/video-generation";
import type { GenerateVideoInput, VideoGenerationResult } from "@/lib/validations";

export function GenerateVideoForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VideoGenerationResult | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    setResult(null);
    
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
        const result = await generateVideo(input);
        if (result.success) {
          setResult(result);
        } else {
          setError(result.error);
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : "Failed to generate video");
      }
    });
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🎬 Generate Video with AI
          <Badge variant="secondary">Powered by fal.ai Veo3</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Video Prompt</label>
            <Textarea
              name="prompt"
              placeholder="Describe the video you want to generate... (e.g., 'A serene sunset over a calm ocean with gentle waves')"
              required
              disabled={isPending}
              className="w-full min-h-24"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Negative Prompt (Optional)</label>
            <Input
              name="negative_prompt"
              placeholder="What you don't want in the video... (e.g., 'blurry, low quality, distorted')"
              disabled={isPending}
            />
          </div>

          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="enhance_prompt"
                defaultChecked
                disabled={isPending}
                className="rounded"
              />
              <span className="text-sm">Enhance prompt automatically</span>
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
              <Progress value={undefined} className="w-full" />
              <p className="text-sm text-muted-foreground text-center">
                🎬 Generating your video... This may take a few minutes.
              </p>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700 text-sm font-medium">❌ Error</p>
              <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
          )}

          {result && result.success && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-md space-y-3">
              <p className="text-green-700 text-sm font-medium">✅ Video generated successfully!</p>
              <video
                src={result.videoUrl}
                controls
                className="w-full rounded-md border"
                poster=""
              >
                Your browser does not support the video tag.
              </video>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Request ID: {result.requestId}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(result.videoUrl);
                  }}
                >
                  Copy Video URL
                </Button>
              </div>
            </div>
          )}

          <Button 
            type="submit" 
            disabled={isPending} 
            className="w-full"
            size="lg"
          >
            {isPending ? "Generating Video..." : "🎬 Generate Video"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
