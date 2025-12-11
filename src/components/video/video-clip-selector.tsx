"use client";

import { useState, useEffect } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
	PlusIcon,
	SearchIcon,
	VideoIcon,
	CheckIcon,
	XIcon,
	EyeIcon,
} from "lucide-react";
import { getUserVideos } from "@/lib/actions/video-actions";
import type { VideoClip } from "@/remotion/compositions/MultiVideoComposition";
import type { SerializedVideo } from "@/types/video";
import { UploadMediaForm } from "../forms/upload-form";
import { LibraryDialog } from "../molecules";

interface VideoClipSelectorProps {
	currentVideo: SerializedVideo;
	selectedClipIds: string[];
	onAddClip: (clip: VideoClip) => void;
	onRemoveClip: (clipId: string) => void;
}

export function VideoClipSelector({
	currentVideo,
	selectedClipIds,
	onAddClip,
	onRemoveClip,
}: VideoClipSelectorProps) {
	const [videos, setVideos] = useState<SerializedVideo[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchQuery, setSearchQuery] = useState("");
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		async function fetchVideos() {
			try {
				setLoading(true);
				const userVideos = await getUserVideos();
				// Filter out videos without URLs and the current video
				const validVideos = userVideos.filter(
					(v) =>
						(v.videoUrl && v.listTitle === currentVideo.listTitle) ||
						(selectedClipIds.includes(v.id) && v.id !== currentVideo.id)
				);

				// const categoryVideos = validVideos.filter(
				// 	(v) => v.listTitle === currentVideo.listTitle
				// );

				console.log(
					"Fetched user videos for clip selector:",
					currentVideo,
					validVideos
				);

				setVideos(validVideos);
			} catch (err) {
				setError("Failed to load videos");
				console.error(err);
			} finally {
				setLoading(false);
			}
		}

		fetchVideos();
	}, [currentVideo, selectedClipIds]);

	const filteredVideos = videos.filter(
		(video) =>
			video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
			video.listTitle.toLowerCase().includes(searchQuery.toLowerCase())
	);

	const handleAddClip = (video: SerializedVideo) => {
		if (!video.videoUrl) return;

		const clip: VideoClip = {
			id: video.id,
			videoUrl: video.videoUrl,
			title: video.title,
			transition: "fade",
			// Add duration data from video metadata
			startTime: 0,
			endTime: video.duration || 8, // Use actual video duration or default to 8 seconds
		};

		onAddClip(clip);
	};

	const isClipSelected = (videoId: string) => {
		return selectedClipIds.includes(videoId);
	};

	if (loading) {
		return (
			<Card>
				<CardContent className="flex items-center justify-center py-12">
					<div className="text-center">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
						<p className="text-muted-foreground">Loading videos...</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	if (error) {
		return (
			<Card>
				<CardContent className="flex items-center justify-center py-12">
					<div className="text-center">
						<p className="text-destructive">{error}</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader>
				<div className="flex justify-between">
					<div>
						<CardTitle>
							Found {videos.length} video{videos.length !== 1 ? "s" : ""} in "
							{currentVideo.listTitle}"
						</CardTitle>
					</div>
				</div>
			</CardHeader>
			<CardContent className="space-y-4">
				{/* Search */}
				{/* <div className="relative">
					<SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
					<Input
						placeholder="Search videos..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="pl-10"
					/>
				</div> */}

				{/* Video List */}
				{filteredVideos.length === 0 ? (
					<div className="text-center py-8">
						<VideoIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
						<h3 className="text-lg font-semibold mb-2">No videos found</h3>
						<p className="text-muted-foreground">
							{searchQuery
								? "Try a different search term"
								: "Upload videos to your library first"}
						</p>
					</div>
				) : (
					<div className="grid gap-4 md:grid-cols-2 h-full">
						{filteredVideos.map((video) => {
							const isSelected = isClipSelected(video.id);

							return (
								<Card
									key={video.id}
									className={isSelected ? "flex border-primary" : ""}>
									<CardHeader className="pb-3">
										<div className="flex items-start justify-between gap-2">
											<div className="flex-1 min-w-0">
												<CardTitle className="text-sm line-clamp-1">
													{video.title}
												</CardTitle>
												<CardDescription className="text-xs mt-1 flex items-center gap-2">
													<span>{video.listTitle}</span>
													{video.duration && (
														<Badge
															variant="outline"
															className="text-xs px-1 py-0">
															{Math.floor(video.duration / 60)}:
															{(video.duration % 60)
																.toString()
																.padStart(2, "0")}
														</Badge>
													)}
												</CardDescription>
											</div>
											{isSelected && (
												<Badge variant="secondary" className="gap-1 shrink-0">
													<CheckIcon className="h-3 w-3" />
													Added
												</Badge>
											)}
										</div>
									</CardHeader>
									<CardContent className="pb-3 h-full">
										<div className="space-y-2 h-full">
											<div className="relative aspect-video rounded-md overflow-hidden bg-muted group">
												{video.videoUrl ? (
													<>
														{video.thumbnailUrl ? (
															<>
																{/* eslint-disable-next-line @next/next/no-img-element */}
																<img
																	src={video.thumbnailUrl}
																	alt={video.title}
																	className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
																/>
															</>
														) : (
															<>
																{/* Video element untuk generate thumbnail */}
																<video
																	src={video.videoUrl}
																	className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
																	muted
																	preload="metadata"
																	onLoadedData={(e) => {
																		// Set current time to get first frame
																		const video = e.target as HTMLVideoElement;
																		video.currentTime = 0.5;
																	}}
																/>
															</>
														)}
														{/* Play Overlay */}
														<div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
															<div
																className="bg-white/90 rounded-full p-3 transform scale-90 group-hover:scale-100 transition-transform duration-300"
																onClick={(e) => {
																	e.stopPropagation();
																	window.open(video.videoUrl!, "_blank");
																}}>
																<EyeIcon className="h-6 w-6 text-black" />
															</div>
														</div>
													</>
												) : (
													<div className="w-full h-full flex items-center justify-center bg-muted-foreground/10">
														<div className="text-center">
															<VideoIcon className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
															<span className="text-xs text-muted-foreground">
																No Preview
															</span>
														</div>
													</div>
												)}{" "}
												{/* Duration Badge */}
												{video.duration && (
													<div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
														<Badge
															variant="outline"
															className="text-xs px-1 py-0">
															{Math.floor(video.duration / 60)}:
															{(video.duration % 60)
																.toString()
																.padStart(2, "0")}
														</Badge>
													</div>
												)}
												{/* Selection Indicator */}
												{/* {isSelected && (
																	<div className="absolute top-2 left-2 bg-primary text-primary-foreground rounded-full p-1">
																		<CheckIcon className="h-3 w-3" />
																	</div>
																)} */}
											</div>{" "}
											<div className="flex items-center gap-2">
												{isSelected ? (
													<>
														<Button
															variant="outline"
															size="sm"
															className="flex-1 gap-2"
															disabled>
															<CheckIcon className="h-4 w-4" />
															Added
														</Button>
														<Button
															variant="outline"
															size="sm"
															className="gap-1 px-3 text-destructive hover:text-destructive"
															onClick={() => onRemoveClip(video.id)}
															title="Remove from composition">
															<XIcon className="h-4 w-4" />
														</Button>
													</>
												) : (
													<Button
														variant="default"
														size="sm"
														className="w-full gap-2"
														onClick={() => handleAddClip(video)}>
														<PlusIcon className="h-4 w-4" />
														Add Clip
													</Button>
												)}
											</div>
											{/* Duration Display */}
											{/* <div className="text-xs text-muted-foreground text-center">
												{video.duration ? (
													<span>
														Duration: {Math.floor(video.duration / 60)}:
														{(video.duration % 60).toString().padStart(2, "0")}
														{video.duration > 480 && (
															<span className="text-orange-500 ml-1">
																(will be capped at 8:00)
															</span>
														)}
													</span>
												) : (
													<span>Duration: Unknown (default 8 seconds)</span>
												)}
											</div> */}
										</div>
									</CardContent>
								</Card>
							);
						})}
					</div>
				)}

				{/* Add From Directory */}
				<div className="pt-4 border-t">
					<div className="flex items-center justify-between mb-3">
						<h3 className="text-sm font-medium">Add from Media Library</h3>
					</div>
					<LibraryDialog
						onSelect={(selectedData) => {
							// Handle both single file and array of files
							const selectedFiles = Array.isArray(selectedData)
								? selectedData
								: [selectedData];

							selectedFiles.forEach((file) => {
								if (file.videoUrl) {
									const clip: VideoClip = {
										id: file.id,
										videoUrl: file.videoUrl,
										title: file.title,
										transition: "fade",
										startTime: 0,
										endTime: file.duration || 8,
									};
									onAddClip(clip);
								}
							});
						}}
						selectedFileIds={selectedClipIds}
						multiSelect={true}
						fileType="video"
						title="Select Videos from Library"
						description="Choose multiple videos to add to your composition"
					/>
				</div>
			</CardContent>
		</Card>
	);
}
