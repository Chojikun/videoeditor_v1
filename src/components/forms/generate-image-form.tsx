"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent } from "@/components/ui/card"
import { generateImageFromText } from "@/lib/actions/image-generation"
import type { GenerateImageInput } from "@/lib/validations/image-generation"

interface GeneratedImage {
  url: string;
  width: number;
  height: number;
  content_type: string;
}

interface GenerateImageFormProps {
  videoListId?: number;
  onSuccess?: (images: GeneratedImage[]) => void;
}

export function GenerateImageForm({ videoListId, onSuccess }: GenerateImageFormProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [inferenceSteps, setInferenceSteps] = useState(28);
  const [guidanceScale, setGuidanceScale] = useState(3.5);
  const [numImages, setNumImages] = useState(1);

  function handleSubmit(formData: FormData) {
    setError(null);
    setGeneratedImages([]);

    const input: GenerateImageInput = {
      prompt: formData.get("prompt") as string,
      image_size: formData.get("image_size") as any || 'landscape_16_9',
      num_inference_steps: inferenceSteps,
      guidance_scale: guidanceScale,
      num_images: numImages,
      enable_safety_checker: formData.get("enable_safety_checker") === "true",
      output_format: formData.get("output_format") as any || 'jpeg',
      videoListId,
    };

    startTransition(async () => {
      try {
        const result = await generateImageFromText(input);
        if (result.success) {
          setGeneratedImages(result.data.images);
          onSuccess?.(result.data.images);
        }
      } catch (error) {
        setError("Failed to generate image. Please try again.");
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {/* Prompt Input */}
      <div>
        <Label htmlFor="prompt">Image Prompt</Label>
        <Textarea
          id="prompt"
          name="prompt"
          placeholder="Describe the image you want to generate. Be specific about details, style, lighting, and composition."
          required
          disabled={isPending}
          className="min-h-[120px]"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Example: "A majestic dragon flying over a misty mountain range at sunset, detailed scales, cinematic lighting, fantasy art"
        </p>
      </div>

      {/* Image Size */}
      <div>
        <Label htmlFor="image_size">Image Size</Label>
        <Select name="image_size" defaultValue="landscape_16_9" disabled={isPending}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="square_hd">Square HD (1024x1024)</SelectItem>
            <SelectItem value="square">Square (512x512)</SelectItem>
            <SelectItem value="portrait_4_3">Portrait 4:3</SelectItem>
            <SelectItem value="portrait_16_9">Portrait 16:9</SelectItem>
            <SelectItem value="landscape_4_3">Landscape 4:3</SelectItem>
            <SelectItem value="landscape_16_9">Landscape 16:9</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Advanced Settings */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="num_inference_steps">
            Inference Steps: {inferenceSteps}
          </Label>
          <Slider
            id="num_inference_steps"
            min={1}
            max={50}
            step={1}
            value={[inferenceSteps]}
            onValueChange={([value]) => setInferenceSteps(value)}
            disabled={isPending}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Higher steps = better quality but slower generation (recommended: 28-35)
          </p>
        </div>

        <div>
          <Label htmlFor="guidance_scale">
            Guidance Scale: {guidanceScale.toFixed(1)}
          </Label>
          <Slider
            id="guidance_scale"
            min={0}
            max={20}
            step={0.5}
            value={[guidanceScale]}
            onValueChange={([value]) => setGuidanceScale(value)}
            disabled={isPending}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">
            How closely to follow the prompt (recommended: 3-7)
          </p>
        </div>

        <div>
          <Label htmlFor="num_images">
            Number of Images: {numImages}
          </Label>
          <Slider
            id="num_images"
            min={1}
            max={4}
            step={1}
            value={[numImages]}
            onValueChange={([value]) => setNumImages(value)}
            disabled={isPending}
            className="mt-2"
          />
        </div>
      </div>

      {/* Output Format */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="output_format">Output Format</Label>
          <Select name="output_format" defaultValue="jpeg" disabled={isPending}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="jpeg">JPEG (smaller file)</SelectItem>
              <SelectItem value="png">PNG (better quality)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-end">
          <Label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="enable_safety_checker"
              value="true"
              defaultChecked
              disabled={isPending}
            />
            Enable Safety Checker
          </Label>
        </div>
      </div>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
          {error}
        </div>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Generating Image..." : `Generate ${numImages} Image${numImages > 1 ? 's' : ''}`}
      </Button>

      {/* Generated Images Display */}
      {generatedImages.length > 0 && (
        <div className="space-y-4 mt-6">
          <h3 className="font-semibold">Generated Images:</h3>
          <div className="grid grid-cols-2 gap-4">
            {generatedImages.map((image, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <img 
                    src={image.url} 
                    alt={`Generated image ${index + 1}`}
                    className="w-full rounded-md"
                  />
                  <div className="mt-2 text-xs text-muted-foreground">
                    {image.width}x{image.height} • {image.content_type}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}

