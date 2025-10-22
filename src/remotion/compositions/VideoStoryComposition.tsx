/**
 * Video Story Composition for Remotion
 * 
 * This composition creates a multi-scene video story with animations.
 * Each scene includes:
 * - Fade in/out transitions
 * - Text animations
 * - Background colors
 * - Scene numbering
 */

import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
  spring,
} from 'remotion';

export interface Scene {
  prompt: string;
  duration: number; // in seconds
}

export interface VideoStoryCompositionProps {
  title: string;
  scenes: Scene[];
  backgroundColor?: string;
  textColor?: string;
}

// Individual scene component
const SceneComponent: React.FC<{
  text: string;
  sceneNumber: number;
  totalScenes: number;
}> = ({ text, sceneNumber, totalScenes }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Spring animation for entrance
  const scale = spring({
    frame,
    fps,
    config: {
      damping: 100,
      stiffness: 200,
      mass: 0.5,
    },
  });

  // Fade in at the start
  const fadeIn = interpolate(
    frame,
    [0, 30],
    [0, 1],
    {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    }
  );

  // Fade out at the end
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 30, durationInFrames],
    [1, 0],
    {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    }
  );

  const opacity = Math.min(fadeIn, fadeOut);

  // Slide up animation
  const translateY = interpolate(
    frame,
    [0, 30],
    [50, 0],
    {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    }
  );

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 80,
      }}
    >
      {/* Scene number badge */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          right: 40,
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(10px)',
          padding: '12px 24px',
          borderRadius: 50,
          opacity,
        }}
      >
        <p
          style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: 'white',
            margin: 0,
          }}
        >
          Scene {sceneNumber} / {totalScenes}
        </p>
      </div>

      {/* Main content */}
      <div
        style={{
          transform: `scale(${scale}) translateY(${translateY}px)`,
          opacity,
          textAlign: 'center',
          maxWidth: '80%',
        }}
      >
        <h1
          style={{
            fontSize: 72,
            fontWeight: 'bold',
            color: 'white',
            margin: 0,
            lineHeight: 1.2,
            textShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
          }}
        >
          {text}
        </h1>
      </div>

      {/* Progress bar at bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: 40,
          left: 80,
          right: 80,
          height: 4,
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${(frame / durationInFrames) * 100}%`,
            height: '100%',
            backgroundColor: 'white',
            transition: 'width 0.1s linear',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// Main video story composition
export const VideoStoryComposition: React.FC<VideoStoryCompositionProps> = ({
  title,
  scenes,
}) => {
  const { fps } = useVideoConfig();

  // Calculate frame positions for each scene
  let currentFrame = 0;
  const sceneFrames = scenes.map((scene) => {
    const startFrame = currentFrame;
    const durationInFrames = Math.floor(scene.duration * fps);
    currentFrame += durationInFrames;
    
    return {
      startFrame,
      durationInFrames,
      prompt: scene.prompt,
    };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {/* Title card at the beginning (first 2 seconds) */}
      <Sequence from={0} durationInFrames={fps * 2}>
        <TitleCard title={title} />
      </Sequence>

      {/* Individual scenes */}
      {sceneFrames.map((scene, index) => (
        <Sequence
          key={index}
          from={scene.startFrame + fps * 2} // Offset by title card duration
          durationInFrames={scene.durationInFrames}
        >
          <SceneComponent
            text={scene.prompt}
            sceneNumber={index + 1}
            totalScenes={scenes.length}
          />
        </Sequence>
      ))}

      {/* End card (last 2 seconds) */}
      <Sequence
        from={currentFrame + fps * 2}
        durationInFrames={fps * 2}
      >
        <EndCard totalScenes={scenes.length} />
      </Sequence>
    </AbsoluteFill>
  );
};

// Title card component
const TitleCard: React.FC<{ title: string }> = ({ title }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: {
      damping: 100,
      stiffness: 200,
    },
  });

  const opacity = interpolate(
    frame,
    [0, 20, durationInFrames - 20, durationInFrames],
    [0, 1, 1, 0],
    {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    }
  );

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          opacity,
          textAlign: 'center',
          padding: 40,
        }}
      >
        <h1
          style={{
            fontSize: 96,
            fontWeight: 'bold',
            color: 'white',
            margin: 0,
            textShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          }}
        >
          {title}
        </h1>
        <div
          style={{
            marginTop: 30,
            width: 200,
            height: 4,
            backgroundColor: 'white',
            margin: '30px auto 0',
            borderRadius: 2,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// End card component
const EndCard: React.FC<{ totalScenes: number }> = ({ totalScenes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: {
      damping: 100,
      stiffness: 200,
    },
  });

  const opacity = interpolate(
    frame,
    [0, 20],
    [0, 1],
    {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    }
  );

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          opacity,
          textAlign: 'center',
        }}
      >
        <h2
          style={{
            fontSize: 64,
            fontWeight: 'bold',
            color: 'white',
            margin: 0,
          }}
        >
          The End
        </h2>
        <p
          style={{
            fontSize: 32,
            color: 'rgba(255, 255, 255, 0.8)',
            marginTop: 20,
          }}
        >
          {totalScenes} Scenes Created
        </p>
      </div>
    </AbsoluteFill>
  );
};

