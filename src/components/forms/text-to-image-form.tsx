"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { generateTextToImage } from "@/lib/actions/text-to-image-actions"
import type { GenerateImageInput } from "@/lib/validations/image-generation"
import { SparklesIcon } from "lucide-react"

interface TextToImageFormProps {
  onSuccess?: (imageUrl: string, gcpImageUrl: string, metadata: {
    width: number;
    height: number;
    seed: number;
    fileSize: number;
  }) => void;
}

export function TextToImageForm({ onSuccess }: TextToImageFormProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [inferenceSteps, setInferenceSteps] = useState(28);
  const [guidanceScale, setGuidanceScale] = useState(3.5);

  function handleSubmit(formData: FormData) {
    setError(null);

    const input: GenerateImageInput = {
      prompt: formData.get("prompt") as string,
      image_size: formData.get("image_size") as any || 'landscape_16_9',
      num_inference_steps: inferenceSteps,
      guidance_scale: guidanceScale,
      num_images: 1,
      enable_safety_checker: formData.get("enable_safety_checker") === "true",
      output_format: formData.get("output_format") as any || 'jpeg',
    };

    startTransition(async () => {
      try {
        const result = await generateTextToImage(input);
        if (result.success) {
          // Pass all data to parent via callback
          onSuccess?.(result.imageUrl, result.gcpImageUrl, {
            width: result.width,
            height: result.height,
            seed: result.seed,
            fileSize: result.fileSize,
          });
        } else {
          setError(result.error);
        }
      } catch (error) {
        setError("Failed to generate image. Please try again.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <form action={handleSubmit} className="space-y-6">
        {/* Prompt Input */}
        <div>
          <Label htmlFor="prompt" className="text-base font-semibold">
            Image Prompt
          </Label>
          <Textarea
            id="prompt"
            name="prompt"
            placeholder="Describe the image you want to generate. Be specific about details, style, lighting, and composition. Example: A majestic dragon flying over a misty mountain range at sunset, detailed scales, cinematic lighting, fantasy art"
            required
            disabled={isPending}
            className="min-h-[120px] mt-2 text-base"
            maxLength={2000}
          />
          <p className="text-xs text-muted-foreground mt-2">
            Maximum 2000 characters. Be detailed and specific for best results.
          </p>
        </div>

        {/* Image Size */}
        <div>
          <Label htmlFor="image_size" className="text-sm font-medium">
            Image Size
          </Label>
          <Select name="image_size" defaultValue="landscape_16_9" disabled={isPending}>
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="square_hd">Square HD (1024x1024)</SelectItem>
              <SelectItem value="square">Square (512x512)</SelectItem>
              <SelectItem value="portrait_4_3">Portrait 4:3</SelectItem>
              <SelectItem value="portrait_16_9">Portrait 16:9</SelectItem>
              <SelectItem value="landscape_4_3">Landscape 4:3</SelectItem>
              <SelectItem value="landscape_16_9">Landscape 16:9 (Recommended)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Advanced Settings */}
        <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
          <h3 className="text-sm font-semibold">Advanced Settings</h3>
          
          <div>
            <Label htmlFor="num_inference_steps" className="text-sm">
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
              Higher steps = better quality but slower (recommended: 28-35)
            </p>
          </div>

          <div>
            <Label htmlFor="guidance_scale" className="text-sm">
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
        </div>

        {/* Output Settings */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="output_format" className="text-sm font-medium">
              Output Format
            </Label>
            <Select name="output_format" defaultValue="jpeg" disabled={isPending}>
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="jpeg">JPEG (smaller file)</SelectItem>
                <SelectItem value="png">PNG (better quality)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-end">
            <Label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="enable_safety_checker"
                value="true"
                defaultChecked
                disabled={isPending}
                className="rounded"
              />
              <span className="text-sm">Enable Safety Checker</span>
            </Label>
          </div>
        </div>

        {error && (
          <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200">
            {error}
          </div>
        )}

        <Button 
          type="submit" 
          disabled={isPending} 
          className="w-full h-12 text-lg gap-2"
          size="lg"
        >
          {isPending ? (
            <>
              <SparklesIcon className="h-5 w-5 animate-spin" />
              Generating Image...
            </>
          ) : (
            <>
              <SparklesIcon className="h-5 w-5" />
              Generate Image
            </>
          )}
        </Button>

        {isPending && (
          <div className="space-y-2">
            <Progress value={undefined} className="w-full" />
            <p className="text-sm text-center text-muted-foreground">
          This may take 10-30 seconds...
        </p>
      </div>
    )}
      </form>
    </div>
  );
}

