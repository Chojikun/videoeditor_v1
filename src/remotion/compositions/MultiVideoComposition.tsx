/**
 * Multi-Video Composition for Remotion
 * 
 * This composition combines multiple videos from GCP bucket into a single video
 * with transitions, text overlays, and effects.
 */

import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
  interpolate,
  OffthreadVideo,
} from 'remotion';

export interface VideoClip {
  id: string;
  videoUrl: string;
  title: string;
  startTime?: number; // in seconds
  endTime?: number; // in seconds
  transition?: 'fade' | 'slide' | 'none';
  textOverlay?: string;
}

export interface MultiVideoCompositionProps {
  clips: VideoClip[];
  backgroundColor?: string;
  transitionDuration?: number; // in seconds
}

// Individual video clip component with transitions
const VideoClipComponent: React.FC<{
  clip: VideoClip;
  index: number;
  transitionDuration: number;
}> = ({ clip, index, transitionDuration }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const transitionFrames = transitionDuration * fps;

  // Fade in at the start
  const fadeIn = interpolate(
    frame,
    [0, transitionFrames],
    [0, 1],
    {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    }
  );

  // Fade out at the end
  const fadeOut = interpolate(
    frame,
    [durationInFrames - transitionFrames, durationInFrames],
    [1, 0],
    {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    }
  );

  // Apply transition based on type
  let opacity = 1;
  let translateX = 0;

  if (clip.transition === 'fade') {
    opacity = Math.min(fadeIn, fadeOut);
  } else if (clip.transition === 'slide') {
    opacity = Math.min(fadeIn, fadeOut);
    translateX = interpolate(
      frame,
      [0, transitionFrames],
      [100, 0],
      {
        extrapolateRight: 'clamp',
        extrapolateLeft: 'clamp',
      }
    );
  } else {
    // No transition
    opacity = 1;
  }

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `translateX(${translateX}%)`,
      }}
    >
      {/* Video element */}
      <OffthreadVideo
        src={clip.videoUrl}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
        startFrom={clip.startTime ? clip.startTime * fps : 0}
        endAt={clip.endTime ? clip.endTime * fps : undefined}
      />

      {/* Text overlay if provided */}
      {clip.textOverlay && (
        <AbsoluteFill
          style={{
            justifyContent: 'flex-end',
            alignItems: 'center',
            padding: 40,
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              backdropFilter: 'blur(10px)',
              padding: '20px 40px',
              borderRadius: 12,
              maxWidth: '80%',
            }}
          >
            <p
              style={{
                fontSize: 32,
                fontWeight: 'bold',
                color: 'white',
                margin: 0,
                textAlign: 'center',
              }}
            >
              {clip.textOverlay}
            </p>
          </div>
        </AbsoluteFill>
      )}

      {/* Clip number badge */}
      <div
        style={{
          position: 'absolute',
          top: 20,
          left: 20,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(10px)',
          padding: '8px 16px',
          borderRadius: 20,
        }}
      >
        <span
          style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: 'white',
          }}
        >
          Clip {index + 1}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// Main multi-video composition
export const MultiVideoComposition: React.FC<MultiVideoCompositionProps> = ({
  clips,
  backgroundColor = '#000',
  transitionDuration = 1,
}) => {
  const { fps } = useVideoConfig();

  // Calculate frame positions for each clip
  let currentFrame = 0;
  const clipFrames = clips.map((clip, index) => {
    const startFrame = currentFrame;
    // Default to 8 seconds per clip (standard for fal.ai Veo3 Fast) if not specified
    const clipDuration = clip.endTime && clip.startTime 
      ? clip.endTime - clip.startTime 
      : 8;
    const durationInFrames = Math.floor(clipDuration * fps);
    currentFrame += durationInFrames;
    
    return {
      startFrame,
      durationInFrames,
      clip,
      index,
    };
  });

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      {clipFrames.map(({ startFrame, durationInFrames, clip, index }) => (
        <Sequence
          key={clip.id}
          from={startFrame}
          durationInFrames={durationInFrames}
        >
          <VideoClipComponent
            clip={clip}
            index={index}
            transitionDuration={transitionDuration}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

