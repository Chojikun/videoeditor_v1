"use client"

/**
 * Video Story Player Component using Remotion
 * 
 * Provides a fully-featured player with custom controls for video stories.
 * - Play/Pause functionality
 * - Timeline scrubbing with slider
 * - Frame counter
 * - Reset functionality
 * - Loading and error states
 * - Follows Remotion best practices and shadcn/ui design system
 */

import { Player, PlayerRef, RenderLoading, ErrorFallback } from '@remotion/player';
import { useRef, useCallback, useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { 
  PlayIcon, 
  PauseIcon, 
  RotateCcwIcon,
  LoaderIcon
} from 'lucide-react';
import { VideoStoryComposition, type Scene } from '@/remotion/compositions/VideoStoryComposition';
import { AbsoluteFill } from 'remotion';

interface VideoStoryPlayerProps {
  title: string;
  scenes: Scene[];
  compositionWidth?: number;
  compositionHeight?: number;
  fps?: number;
  showControls?: boolean;
}

export const VideoStoryPlayer: React.FC<VideoStoryPlayerProps> = ({
  title,
  scenes,
  compositionWidth = 1920,
  compositionHeight = 1080,
  fps = 30,
  showControls = true,
}) => {
  const playerRef = useRef<PlayerRef>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);

  // Calculate total duration: title card (2s) + scenes + end card (2s)
  const totalDurationInSeconds = useMemo(() => {
    const scenesDuration = scenes.reduce((sum, scene) => sum + scene.duration, 0);
    return 2 + scenesDuration + 2; // title + scenes + end
  }, [scenes]);

  const durationInFrames = Math.floor(totalDurationInSeconds * fps);

  // Memoize input props to prevent re-renders (Remotion best practice)
  const inputProps = useMemo(() => ({
    title,
    scenes,
  }), [title, scenes]);

  // Play/Pause handler
  const handlePlayPause = useCallback(() => {
    if (playerRef.current) {
      if (isPlaying) {
        playerRef.current.pause();
      } else {
        playerRef.current.play();
      }
    }
  }, [isPlaying]);

  // Seek handler for timeline slider
  const handleSeek = useCallback((frame: number) => {
    if (playerRef.current) {
      playerRef.current.seekTo(frame);
    }
  }, []);

  // Reset handler
  const handleReset = useCallback(() => {
    if (playerRef.current) {
      playerRef.current.seekTo(0);
      playerRef.current.pause();
      setIsPlaying(false);
    }
  }, []);

  // Custom loading component
  const renderLoading: RenderLoading = useCallback(({ height, width }) => {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: '#1a1a1a',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div className="text-center space-y-4">
          <LoaderIcon className="h-12 w-12 text-violet-600 animate-spin mx-auto" />
          <div>
            <p className="text-white text-lg font-medium">
              Loading Video Player
            </p>
            <p className="text-gray-400 text-sm mt-2">
              {width}×{height} @ {fps}fps
            </p>
          </div>
          <Progress value={45} className="w-64 mx-auto" />
        </div>
      </AbsoluteFill>
    );
  }, [fps]);

  // Custom error fallback
  const errorFallback: ErrorFallback = useCallback(({ error }) => {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: '#fef2f2',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 40,
        }}
      >
        <Card className="max-w-md border-red-300">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="text-red-600 text-4xl mb-2">⚠️</div>
              <h3 className="text-lg font-semibold text-red-900">
                Video Playback Error
              </h3>
              <p className="text-sm text-red-700">
                Sorry, an error occurred while loading the video composition.
              </p>
              {error && (
                <details className="text-left mt-4">
                  <summary className="text-xs text-red-600 cursor-pointer hover:text-red-800">
                    Technical Details
                  </summary>
                  <pre className="mt-2 p-2 bg-red-50 rounded text-xs text-red-800 overflow-auto">
                    {error.message}
                  </pre>
                </details>
              )}
              <Button 
                variant="outline" 
                onClick={() => window.location.reload()}
                className="mt-4"
              >
                Reload Page
              </Button>
            </div>
          </CardContent>
        </Card>
      </AbsoluteFill>
    );
  }, []);

  // Format time display
  const formatTime = (frame: number): string => {
    const seconds = frame / fps;
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Video Player */}
          <div className="relative rounded-lg overflow-hidden bg-black shadow-2xl">
            <Player
              ref={playerRef}
              component={VideoStoryComposition}
              inputProps={inputProps}
              durationInFrames={durationInFrames}
              compositionWidth={compositionWidth}
              compositionHeight={compositionHeight}
              fps={fps}
              controls={false}
              style={{
                width: '100%',
                height: 'auto',
              }}
              renderLoading={renderLoading}
              errorFallback={errorFallback}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              onTimeUpdate={(e) => setCurrentFrame(Math.floor(e.detail.frame))}
            />
          </div>

          {/* Custom Controls */}
          {showControls && (
            <div className="space-y-4">
              {/* Timeline Slider */}
              <div className="space-y-2">
                <Slider
                  value={[currentFrame]}
                  max={durationInFrames - 1}
                  step={1}
                  onValueChange={([value]) => handleSeek(value)}
                  className="w-full"
                />
                
                {/* Time display */}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{formatTime(currentFrame)}</span>
                  <span>
                    Frame {currentFrame} / {durationInFrames - 1}
                  </span>
                  <span>{formatTime(durationInFrames - 1)}</span>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={handlePlayPause}
                    className="gap-2"
                  >
                    {isPlaying ? (
                      <>
                        <PauseIcon className="h-4 w-4" />
                        Pause
                      </>
                    ) : (
                      <>
                        <PlayIcon className="h-4 w-4" />
                        Play
                      </>
                    )}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleReset}
                    className="gap-2"
                  >
                    <RotateCcwIcon className="h-4 w-4" />
                    Reset
                  </Button>
                </div>

                {/* Video info */}
                <div className="text-sm text-muted-foreground">
                  {scenes.length} scene{scenes.length > 1 ? 's' : ''} • {totalDurationInSeconds}s • {fps}fps
                </div>
              </div>

              {/* Scene indicators */}
              <div className="flex items-center gap-1 overflow-x-auto pb-2">
                {scenes.map((_, index) => {
                  const sceneStartFrame = Math.floor(
                    (2 + scenes.slice(0, index).reduce((sum, s) => sum + s.duration, 0)) * fps
                  );
                  const sceneEndFrame = Math.floor(
                    (2 + scenes.slice(0, index + 1).reduce((sum, s) => sum + s.duration, 0)) * fps
                  );
                  
                  const isActive = currentFrame >= sceneStartFrame && currentFrame < sceneEndFrame;
                  
                  return (
                    <div
                      key={index}
                      onClick={() => handleSeek(sceneStartFrame)}
                      className={`
                        flex-shrink-0 px-3 py-1 rounded text-xs font-medium cursor-pointer transition-all
                        ${isActive 
                          ? 'bg-violet-600 text-white' 
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }
                      `}
                    >
                      Scene {index + 1}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

