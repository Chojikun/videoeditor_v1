"use client";

import { Player, PlayerRef } from "@remotion/player";
import { useRef, useState, useCallback, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
	PlayIcon,
	PauseIcon,
	Volume2Icon,
	VolumeXIcon,
	SkipBackIcon,
	SkipForwardIcon,
	SparklesIcon,
} from "lucide-react";
import {
	MultiVideoComposition,
	type VideoClip,
} from "@/remotion/compositions/MultiVideoComposition";
import { RenderVideoDialog } from "./render-video-dialog";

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
	const [currentFrame, setCurrentFrame] = useState(0);
	const [volume, setVolume] = useState(1);
	const [isMuted, setIsMuted] = useState(false);

	// Calculate total duration and clip positions
	const { totalDuration, clipPositions } = useMemo(() => {
		let currentTime = 0;
		const positions = clips.map((clip, index) => {
			// Priority: 1. endTime-startTime, 2. database duration, 3. 8-second fallback
			let clipDuration = 8; // Default fallback

			if (clip.endTime != null && clip.startTime != null) {
				clipDuration = clip.endTime - clip.startTime;
			} else if (clip.duration != null && clip.duration > 0) {
				clipDuration = clip.duration;
			}

			console.log(`🎬 Calculating duration for clip ${index + 1}:`, {
				clip,
			});

			const startTime = currentTime;
			const endTime = currentTime + clipDuration;
			currentTime += clipDuration;

			return {
				index,
				startTime,
				endTime,
				duration: clipDuration,
				clip,
			};
		});

		return {
			totalDuration: currentTime,
			clipPositions: positions,
		};
	}, [clips]);

	const durationInFrames = Math.floor(totalDuration * fps);

	// Debug logging for duration calculation
	useEffect(() => {
		console.log("🎬 MultiVideoPlayer duration calculation:", {
			clipsCount: clips.length,
			totalDuration,
			durationInFrames,
			clipPositions: clipPositions.map((p) => ({
				index: p.index,
				duration: p.duration,
				startTime: p.startTime,
				endTime: p.endTime,
			})),
		});
	}, [clips.length, totalDuration, durationInFrames, clipPositions]);

	// Memoize inputProps to prevent unnecessary re-renders
	const inputProps = useMemo(
		() => ({
			clips,
			backgroundColor: "#000",
			transitionDuration: 1,
		}),
		[clips]
	);

	// Use useEffect to handle continuous frame updates during playback
	useEffect(() => {
		let animationFrame: number;

		const updateFrame = () => {
			if (playerRef.current && isPlaying) {
				const currentFrame = playerRef.current.getCurrentFrame();
				setCurrentFrame(currentFrame);
				animationFrame = requestAnimationFrame(updateFrame);
			}
		};

		if (isPlaying) {
			updateFrame();
		}

		return () => {
			if (animationFrame) {
				cancelAnimationFrame(animationFrame);
			}
		};
	}, [isPlaying]);

	const handlePlayPause = useCallback(() => {
		if (playerRef.current) {
			if (isPlaying) {
				playerRef.current.pause();
				setIsPlaying(false);
			} else {
				playerRef.current.play();
				setIsPlaying(true);
			}
		}
	}, [isPlaying]);

	// Calculate current time from current frame
	const currentTime = currentFrame / fps;

	const handleSeek = useCallback(
		(values: number[]) => {
			if (playerRef.current) {
				const frame = Math.floor((values[0] / 100) * durationInFrames);
				playerRef.current.seekTo(frame);
				setCurrentFrame(frame);
			}
		},
		[durationInFrames]
	);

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
			const newFrame = Math.min(currentFrame + fps * 5, durationInFrames - 1);
			playerRef.current.seekTo(newFrame);
			setCurrentFrame(newFrame);
		}
	}, [currentFrame, fps, durationInFrames]);

	const skipBackward = useCallback(() => {
		if (playerRef.current) {
			const newFrame = Math.max(currentFrame - fps * 5, 0);
			playerRef.current.seekTo(newFrame);
			setCurrentFrame(newFrame);
		}
	}, [currentFrame, fps]);

	const formatTime = useCallback((seconds: number) => {
		const mins = Math.floor(seconds / 60);
		const secs = Math.floor(seconds % 60);
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	}, []);

	const jumpToClip = useCallback(
		(clipIndex: number) => {
			if (playerRef.current && clipPositions[clipIndex]) {
				const targetFrame = Math.floor(
					clipPositions[clipIndex].startTime * fps
				);
				playerRef.current.seekTo(targetFrame);
				setCurrentFrame(targetFrame);
			}
		},
		[clipPositions, fps]
	);

	const progress = (currentFrame / durationInFrames) * 100;

	// Find current playing clip
	const currentPlayingClip = clipPositions.find(
		(pos) => currentTime >= pos.startTime && currentTime < pos.endTime
	);

	return (
		<Card className={className}>
			<CardHeader>
				<div className="flex items-center justify-between">
					<CardTitle className="flex items-center gap-2">
						Video Preview
						<Badge variant="secondary">{clips.length} Clips</Badge>
						{currentPlayingClip && (
							<Badge variant="outline">
								Clip {currentPlayingClip.index + 1}
							</Badge>
						)}
					</CardTitle>
					<div className="text-sm text-muted-foreground">
						{formatTime(currentTime)} / {formatTime(totalDuration)}
					</div>
				</div>
			</CardHeader>
			<CardContent className="space-y-4">
				{/* Video Player */}
				<div className="relative rounded-lg overflow-hidden bg-black group">
					<Player
						ref={playerRef}
						component={MultiVideoComposition}
						inputProps={inputProps}
						durationInFrames={durationInFrames}
						compositionWidth={width}
						compositionHeight={height}
						fps={fps}
						style={{
							width: "100%",
							aspectRatio: `${width}/${height}`,
						}}
						controls={false}
						loop={false}
						clickToPlay={false}
					/>

					<div className="invisible group-hover:visible absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
						<div className="flex items-center gap-3">
							<Button variant="outline" size="xl" onClick={skipBackward}>
								<SkipBackIcon className="h-8 w-8" />
							</Button>
							<Button variant="default" size="xl" onClick={handlePlayPause}>
								{isPlaying ? (
									<PauseIcon className="h-8 w-8" />
								) : (
									<PlayIcon className="h-8 w-8" />
								)}
							</Button>
							<Button variant="outline" size="xl" onClick={skipForward}>
								<SkipForwardIcon className="h-8 w-8" />
							</Button>
						</div>
					</div>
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
						<div className="w-full"></div>
						<div className="flex items-center w-full gap-2">
							<Button variant="outline" size="icon" onClick={skipBackward}>
								<SkipBackIcon className="h-4 w-4" />
							</Button>
							<Button variant="default" size="icon" onClick={handlePlayPause}>
								{isPlaying ? (
									<PauseIcon className="h-4 w-4" />
								) : (
									<PlayIcon className="h-4 w-4" />
								)}
							</Button>
							<Button variant="outline" size="icon" onClick={skipForward}>
								<SkipForwardIcon className="h-4 w-4" />
							</Button>
						</div>

						{/* Volume Controls */}
						<div className="flex items-center gap-2">
							<Button variant="ghost" size="icon" onClick={toggleMute}>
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

					{/* Clip Timeline */}
					<div className="space-y-2">
						<div className="text-sm font-medium text-muted-foreground">
							Clip Timeline
						</div>
						<div className="grid gap-2">
							{clipPositions.map((position) => (
								<div
									key={position.index}
									className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors ${
										currentPlayingClip?.index === position.index
											? "border-primary bg-primary/5"
											: "border-muted"
									}`}
									onClick={() => jumpToClip(position.index)}
									title={`Jump to ${
										position.clip.title || `Clip ${position.index + 1}`
									}`}>
									<div className="flex items-center gap-2">
										<Badge variant="outline" className="text-xs">
											{position.index + 1}
										</Badge>
										<span className="text-sm font-medium truncate max-w-32">
											{position.clip.title || `Clip ${position.index + 1}`}
										</span>
									</div>
									<div className="flex items-center gap-2 text-xs text-muted-foreground">
										<span>{formatTime(position.startTime)}</span>
										<span>-</span>
										<span>{formatTime(position.endTime)}</span>
										<Badge variant="secondary" className="text-xs">
											{formatTime(position.duration)}
										</Badge>
									</div>
								</div>
							))}
						</div>
					</div>
				</div>

				{/* Export Section */}
				{clips.length > 0 && (
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<SparklesIcon className="h-5 w-5" />
								Export Video
							</CardTitle>
							<CardDescription>
								Render your edited video composition
							</CardDescription>
						</CardHeader>
						<CardContent>
							<RenderVideoDialog
								clips={clipPositions.map((position) => {
									return {
										...position.clip,
										duration: position.duration,
									};
								})}
							/>
							<p className="text-xs text-muted-foreground text-center mt-2">
								This will create a new video with all your edits applied
							</p>
						</CardContent>
					</Card>
				)}
			</CardContent>
		</Card>
	);
}
