"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ImageIcon, DownloadIcon, ExternalLinkIcon } from "lucide-react"
import { TextToImageForm } from "@/components/forms/text-to-image-form"

interface GeneratedImageData {
  imageUrl: string;
  gcpImageUrl: string;
  width: number;
  height: number;
  seed: number;
  fileSize: number;
}

export function TextToImageClient() {
  const [generatedImage, setGeneratedImage] = useState<GeneratedImageData | null>(null);

  async function handleDownload() {
    if (!generatedImage?.gcpImageUrl) return;
    
    try {
      const response = await fetch(generatedImage.gcpImageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const urlParts = generatedImage.gcpImageUrl.split('/');
      const filename = urlParts[urlParts.length - 1] || `generated-image-${Date.now()}.jpg`;
      link.download = filename;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      window.open(generatedImage.gcpImageUrl, '_blank');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Side - Form */}
      <div>
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="text-2xl">Enter Your Prompt</CardTitle>
            <CardDescription>
              Describe the image you want to generate in detail. The more specific you are, the better the results.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TextToImageForm 
              onSuccess={(imageUrl, gcpImageUrl, metadata) => {
                setGeneratedImage({
                  imageUrl,
                  gcpImageUrl,
                  width: metadata.width,
                  height: metadata.height,
                  seed: metadata.seed,
                  fileSize: metadata.fileSize,
                });
              }}
            />
          </CardContent>
        </Card>

        {/* Tips Card */}
        <Card className="mt-6 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-blue-600" />
              Tips for Better Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <h4 className="font-semibold text-blue-900">Be Specific</h4>
              <p className="text-blue-800">Include details about colors, lighting, style, and composition.</p>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900">Use Descriptive Language</h4>
              <p className="text-blue-800">Words like "cinematic", "detailed", "photorealistic" help guide the AI.</p>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900">Mention Art Style</h4>
              <p className="text-blue-800">Specify styles like "oil painting", "digital art", "anime", or "photography".</p>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900">Set the Scene</h4>
              <p className="text-blue-800">Describe the environment, time of day, weather, and atmosphere.</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Side - Generated Image Display */}
      <div>
        <Card className="border-2 h-full min-h-[600px] flex flex-col">
          <CardHeader>
            <CardTitle className="text-2xl">Generated Image</CardTitle>
            <CardDescription>
              Your AI-generated image will appear here
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            {!generatedImage ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center space-y-4 text-muted-foreground">
                  <div className="mx-auto w-24 h-24 bg-gradient-to-br from-pink-100 to-purple-100 rounded-full flex items-center justify-center">
                    <ImageIcon className="h-12 w-12 text-pink-600" />
                  </div>
                  <div>
                    <p className="text-lg font-medium">No image generated yet</p>
                    <p className="text-sm">Fill out the form and click Generate Image to create your artwork</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Generated Image Display */}
                <div className="relative rounded-lg overflow-hidden border-2 border-green-200 bg-green-50/50">
                  <img 
                    src={generatedImage.imageUrl} 
                    alt="Generated image"
                    className="w-full h-auto"
                  />
                </div>

                {/* Image Metadata */}
                <div className="grid grid-cols-2 gap-2 text-xs bg-white p-3 rounded-md border">
                  <div>
                    <span className="font-semibold text-muted-foreground">Dimensions:</span>
                    <p className="text-foreground">{generatedImage.width}x{generatedImage.height}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground">Size:</span>
                    <p className="text-foreground">{(generatedImage.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground">Seed:</span>
                    <p className="text-foreground">{generatedImage.seed}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground">Status:</span>
                    <p className="text-green-600 font-medium">Saved to GCP ✓</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button 
                    onClick={handleDownload}
                    variant="default"
                    className="flex-1 gap-2 bg-green-600 hover:bg-green-700"
                  >
                    <DownloadIcon className="h-4 w-4" />
                    Download from GCP
                  </Button>
                  <Button 
                    onClick={() => window.open(generatedImage.gcpImageUrl, '_blank')}
                    variant="outline"
                    className="flex-1 gap-2"
                  >
                    <ExternalLinkIcon className="h-4 w-4" />
                    View Full Size
                  </Button>
                </div>

                {/* Generate Another Button */}
                <Button 
                  onClick={() => setGeneratedImage(null)}
                  variant="ghost"
                  className="w-full"
                >
                  Generate Another Image
                </Button>

                {/* GCP Info */}
                <div className="text-xs text-center space-y-1 pt-2 border-t">
                  <p className="text-green-700 font-medium">
                    ✓ Image saved to your GCP bucket and database
                  </p>
                  <p className="text-muted-foreground">
                    GCP: <code className="bg-muted px-1 py-0.5 rounded text-[10px]">
                      {generatedImage.gcpImageUrl.split('/').pop()}
                    </code>
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Example Prompts Card */}
        <Card className="mt-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-purple-600" />
              Example Prompts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="p-3 bg-white rounded-md border border-purple-200">
              <p className="text-purple-900 italic">
                "A majestic dragon flying over a misty mountain range at sunset, detailed scales, cinematic lighting, fantasy art"
              </p>
            </div>
            <div className="p-3 bg-white rounded-md border border-purple-200">
              <p className="text-purple-900 italic">
                "A futuristic cyberpunk city at night with neon lights reflecting on wet streets, photorealistic, 4k, cinematic"
              </p>
            </div>
            <div className="p-3 bg-white rounded-md border border-purple-200">
              <p className="text-purple-900 italic">
                "A serene Japanese garden with cherry blossoms, koi pond, traditional architecture, soft morning light, peaceful atmosphere"
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

