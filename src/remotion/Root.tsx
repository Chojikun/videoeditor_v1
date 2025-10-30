/**
 * Remotion Root Component
 * 
 * Registers all compositions available for rendering
 */

import { Composition } from 'remotion'
import { VideoStoryComposition, type VideoStoryCompositionProps } from './compositions/VideoStoryComposition'
import { MultiVideoComposition, type MultiVideoCompositionProps, type VideoClip } from './compositions/MultiVideoComposition'

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Video Story Composition - Text-based animations */}
      <Composition<VideoStoryCompositionProps>
        id="VideoStoryComposition"
        component={VideoStoryComposition}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "My Video Story",
          scenes: [
            { prompt: "Scene 1", duration: 8 },
            { prompt: "Scene 2", duration: 8 },
            { prompt: "Scene 3", duration: 8 },
          ],
        }}
      />

      {/* Multi-Video Composition - Combines actual videos */}
      <Composition<MultiVideoCompositionProps>
        id="MultiVideoComposition"
        component={MultiVideoComposition}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          clips: [
            {
              id: "1",
              videoUrl: "https://example.com/video1.mp4",
              title: "Video 1",
              transition: 'fade',
            },
            {
              id: "2",
              videoUrl: "https://example.com/video2.mp4",
              title: "Video 2",
              transition: 'fade',
            },
          ] as VideoClip[],
          backgroundColor: '#000',
          transitionDuration: 1,
        }}
      />
    </>
  )
}

