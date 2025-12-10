/**
 * Remotion Root Component
 *
 * Registers all compositions available for rendering
 */

import { Composition } from "remotion";
import {
	VideoStoryComposition,
	type VideoStoryCompositionProps,
} from "./compositions/VideoStoryComposition";
import {
	MultiVideoComposition,
	type MultiVideoCompositionProps,
	type VideoClip,
} from "./compositions/MultiVideoComposition";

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
				fps={30}
				width={1920}
				height={1080}
				// Calculate duration dynamically based on input props
				calculateMetadata={({ props }) => {
					const clips = props?.clips || [];
					const totalDuration = clips.reduce((total: number, clip: any) => {
						// Priority: 1. endTime-startTime, 2. database duration, 3. 8-second fallback
						let clipDuration = 8; // Default fallback

						if (clip.endTime && clip.startTime) {
							clipDuration = clip.endTime - clip.startTime;
						} else if (clip.duration) {
							clipDuration = clip.duration;
						}

						console.log(
							`📊 Root.tsx - Clip "${clip.title}" duration: ${clipDuration}s`
						);
						return total + clipDuration;
					}, 0);

					const durationInFrames = Math.floor(totalDuration * 30); // 30fps
					console.log(
						`🎬 Root.tsx calculateMetadata - Total duration: ${totalDuration}s (${durationInFrames} frames) for ${clips.length} clips`
					);

					return {
						durationInFrames: Math.max(durationInFrames, 30), // Minimum 1 second
					};
				}}
				defaultProps={{
					clips: [
						{
							id: "1",
							videoUrl: "https://example.com/video1.mp4",
							title: "Video 1",
							transition: "fade",
						},
						{
							id: "2",
							videoUrl: "https://example.com/video2.mp4",
							title: "Video 2",
							transition: "fade",
						},
					] as VideoClip[],
					backgroundColor: "#000",
					transitionDuration: 1,
				}}
			/>
		</>
	);
};
