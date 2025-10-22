'use client';

import { Player, PlayerRef } from '@remotion/player';
import { useRef, useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { 
  PlayIcon, 
  PauseIcon, 
  Volume2Icon, 
  VolumeXIcon,
  SkipBackIcon,
  SkipForwardIcon,
} from 'lucide-react';
import { MultiVideoComposition, type VideoClip } from '@/remotion/compositions/MultiVideoComposition';

interface MultiVideoPlayerProps {
  clips: VideoClip[];
  width?: number;
  height?: number;
  fps?: number;
  className?: string;
}

export function MultiVideoPlayer({
  clips,
  width = 1920,
  height = 1080,
  fps = 30,
  className,
}: MultiVideoPlayerProps) {
  const playerRef = useRef<PlayerRef>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  // Calculate total duration based on clips
  const totalDuration = useMemo(() => {
    return clips.reduce((total, clip) => {
      const clipDuration = clip.endTime && clip.startTime 
        ? clip.endTime - clip.startTime 
        : 5;
      return total + clipDuration;
    }, 0);
  }, [clips]);

  const durationInFrames = Math.floor(totalDuration * fps);

  // Memoize inputProps to prevent unnecessary re-renders
  const inputProps = useMemo(() => ({
    clips,
    backgroundColor: '#000',
    transitionDuration: 1,
  }), [clips]);

  const handlePlayPause = useCallback(() => {
    if (playerRef.current) {
      if (isPlaying) {
        playerRef.current.pause();
      } else {
        playerRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying]);

  const handleSeek = useCallback((values: number[]) => {
    if (playerRef.current) {
      const frame = Math.floor((values[0] / 100) * durationInFrames);
      playerRef.current.seekTo(frame);
    }
  }, [durationInFrames]);

  const handleVolumeChange = useCallback((values: number[]) => {
    setVolume(values[0]);
    if (playerRef.current) {
      playerRef.current.setVolume(values[0]);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted(!isMuted);
    if (playerRef.current) {
      playerRef.current.mute();
    }
  }, [isMuted]);

  const skipForward = useCallback(() => {
    if (playerRef.current) {
      const currentFrame = playerRef.current.getCurrentFrame();
      const newFrame = Math.min(currentFrame + fps * 5, durationInFrames - 1);
      playerRef.current.seekTo(newFrame);
    }
  }, [fps, durationInFrames]);

  const skipBackward = useCallback(() => {
    if (playerRef.current) {
      const currentFrame = playerRef.current.getCurrentFrame();
      const newFrame = Math.max(currentFrame - fps * 5, 0);
      playerRef.current.seekTo(newFrame);
    }
  }, [fps]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const progress = (currentTime / totalDuration) * 100;

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            Video Preview
            <Badge variant="secondary">{clips.length} Clips</Badge>
          </CardTitle>
          <div className="text-sm text-muted-foreground">
            {formatTime(currentTime)} / {formatTime(totalDuration)}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Video Player */}
        <div className="relative rounded-lg overflow-hidden bg-black">
          <Player
            ref={playerRef}
            component={MultiVideoComposition}
            inputProps={inputProps}
            durationInFrames={durationInFrames}
            compositionWidth={width}
            compositionHeight={height}
            fps={fps}
            style={{
              width: '100%',
              aspectRatio: `${width}/${height}`,
            }}
            controls={false}
            loop={false}
            clickToPlay={false}
            onTimeUpdate={(e: { currentTime: number }) => {
              setCurrentTime(e.currentTime);
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
        </div>

        {/* Controls */}
        <div className="space-y-4">
          {/* Progress Bar */}
          <Slider
            value={[progress]}
            onValueChange={handleSeek}
            max={100}
            step={0.1}
            className="cursor-pointer"
          />

          {/* Control Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={skipBackward}
              >
                <SkipBackIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="default"
                size="icon"
                onClick={handlePlayPause}
              >
                {isPlaying ? (
                  <PauseIcon className="h-4 w-4" />
                ) : (
                  <PlayIcon className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={skipForward}
              >
                <SkipForwardIcon className="h-4 w-4" />
              </Button>
            </div>

            {/* Volume Controls */}
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleMute}
              >
                {isMuted ? (
                  <VolumeXIcon className="h-4 w-4" />
                ) : (
                  <Volume2Icon className="h-4 w-4" />
                )}
              </Button>
              <Slider
                value={[volume]}
                onValueChange={handleVolumeChange}
                max={1}
                step={0.1}
                className="w-24"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

