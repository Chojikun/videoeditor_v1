"use client"

/**
 * Combined Video Player Component
 * 
 * Simple video player for displaying the final combined video
 */

import { Card, CardContent } from "@/components/ui/card"
import { VideoIcon } from "lucide-react"

interface CombinedVideoPlayerProps {
  videoUrl: string
  title: string
  sceneCount: number
}

export function CombinedVideoPlayer({ videoUrl, title, sceneCount }: CombinedVideoPlayerProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Video Player */}
          <div className="relative rounded-lg overflow-hidden bg-black shadow-2xl">
            <video
              src={videoUrl}
              className="w-full h-auto"
              controls
              preload="metadata"
            >
              Your browser does not support the video tag.
            </video>
          </div>

          {/* Video Info */}
          <div className="flex items-center justify-between text-sm">
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-muted-foreground text-xs">
                {sceneCount} scenes combined
              </p>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <VideoIcon className="h-4 w-4" />
              <span className="text-xs">Combined Video</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

