"use client";

import { useState, useMemo } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	PlayIcon,
	PlusIcon,
	ScissorsIcon,
	LayersIcon,
	SparklesIcon,
	LockIcon,
	ChevronUpIcon,
	ChevronDownIcon,
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { MultiVideoPlayer } from "./multi-video-player";
import { VideoClipSelector } from "./video-clip-selector";
import { RenderVideoDialog } from "./render-video-dialog";
import type { VideoClip } from "@/remotion/compositions/MultiVideoComposition";
import type { SerializedVideo } from "@/types/video";

interface VideoEditorClientProps {
	video: SerializedVideo;
	videos: SerializedVideo[];
	hasFullEditorAccess?: boolean;
}

export function VideoEditorClient({
	video,
	videos,
	hasFullEditorAccess = false,
}: VideoEditorClientProps) {
	const [selectedClips, setSelectedClips] = useState<VideoClip[]>([]);
	const [activeTab, setActiveTab] = useState("clips");

	console.log("🎬 VideoEditorClient rendered with video:", video);
	// Initialize with the current video as the first clip
	useMemo(() => {
		if (video.aiGenerated) {
			const clips = videos.map((v) => ({
				id: v.id || crypto.randomUUID(),
				videoUrl: v.videoUrl || "",
				title: v.title,
				transition: "fade" as const,
				duration: v.duration || 8,
				listTitle: v.listTitle || "",
			}));
			// Filter unique clips by ID
			const uniqueClips = clips.filter(
				(clip, index, arr) => arr.findIndex((c) => c.id === clip.id) === index
			);
			setSelectedClips(uniqueClips);
		} else {
			setSelectedClips([
				{
					id: video.id || crypto.randomUUID(),
					videoUrl: video.videoUrl || "",
					title: video.title,
					transition: "fade",
					duration: video.duration || 8,
					listTitle: video.listTitle || "",
				},
			]);
		}
	}, [video]);

	const addClip = (clip: VideoClip) => {
		setSelectedClips((prev) => {
			// Check if clip with same ID already exists
			if (prev.some((existingClip) => existingClip.id === clip.id)) {
				return prev; // Don't add duplicate
			}
			return [...prev, clip];
		});
	};

	const removeClip = (clipId: string) => {
		setSelectedClips((prev) => prev.filter((c) => c.id !== clipId));
	};

	const reorderClips = (fromIndex: number, toIndex: number) => {
		setSelectedClips((prev) => {
			const newClips = [...prev];
			const [removed] = newClips.splice(fromIndex, 1);
			newClips.splice(toIndex, 0, removed);
			return newClips;
		});
	};

	// Function to update individual clip properties (for future features)
	// const updateClip = (clipId: string, updates: Partial<VideoClip>) => {
	//   setSelectedClips(prev =>
	//     prev.map(clip =>
	//       clip.id === clipId ? { ...clip, ...updates } : clip
	//     )
	//   );
	// };

	return (
		<div className="space-y-6">
			{/* Editor Header */}
			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<div>
							<CardTitle className="flex items-center gap-2">
								<LayersIcon className="h-5 w-5" />
								Video Editor
								{!hasFullEditorAccess && (
									<Badge
										variant="outline"
										className="gap-1 ml-2 text-amber-700 border-amber-300 bg-amber-50">
										<LockIcon className="h-3 w-3" />
										View Only
									</Badge>
								)}
							</CardTitle>
							<CardDescription>
								{hasFullEditorAccess
									? "Edit and combine videos with Remotion"
									: "Upgrade to Growth plan to unlock full video editing"}
							</CardDescription>
						</div>
						<Badge variant="secondary" className="gap-1">
							<PlayIcon className="h-3 w-3" />
							{selectedClips.length}{" "}
							{selectedClips.length === 1 ? "Clip" : "Clips"}
						</Badge>
					</div>
				</CardHeader>
			</Card>

			{/* Upgrade Prompt for FREE/BASIC Plans */}
			{!hasFullEditorAccess && (
				<Card className="bg-gradient-to-br from-violet-50 to-purple-50 border-violet-200">
					<CardContent className="pt-6">
						<div className="flex items-start gap-4">
							<div className="flex-shrink-0">
								<div className="h-10 w-10 rounded-full bg-violet-100 flex items-center justify-center">
									<LockIcon className="h-5 w-5 text-violet-600" />
								</div>
							</div>
							<div className="flex-1">
								<h3 className="font-semibold text-gray-900 mb-1">
									Full Video Editor Locked
								</h3>
								<p className="text-sm text-gray-600 mb-3">
									You&apos;re currently on{" "}
									{hasFullEditorAccess ? "Growth" : "Free/Basic"} plan. Upgrade
									to Growth plan to unlock:
								</p>
								<ul className="text-sm text-gray-600 space-y-1 mb-4 ml-4">
									<li>• Add and combine multiple video clips</li>
									<li>• Reorder and trim clips</li>
									<li>• Add transitions and effects</li>
									<li>• Export edited videos</li>
									<li>• Upload your own videos</li>
								</ul>
								<Link href="/pricing">
									<Button size="sm" className="gap-2">
										<SparklesIcon className="h-4 w-4" />
										Upgrade to Growth Plan
									</Button>
								</Link>
							</div>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Editor Tabs */}
			<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
				<TabsList
					className={`grid w-full ${
						hasFullEditorAccess ? "grid-cols-3" : "grid-cols-1"
					}`}>
					{hasFullEditorAccess && (
						<>
							<TabsTrigger value="clips" className="gap-2">
								<PlusIcon className="h-4 w-4" />
								Add Clips
							</TabsTrigger>
							<TabsTrigger value="edit" className="gap-2">
								<ScissorsIcon className="h-4 w-4" />
								Edit
							</TabsTrigger>
						</>
					)}
					<TabsTrigger value="preview" className="gap-2">
						<PlayIcon className="h-4 w-4" />
						Preview
					</TabsTrigger>
				</TabsList>

				{/* Add Clips Tab */}
				<TabsContent value="clips" className="space-y-4">
					<VideoClipSelector
						currentVideo={video}
						selectedClipIds={selectedClips.map((c) => c.id)}
						onAddClip={addClip}
						onRemoveClip={removeClip}
					/>
				</TabsContent>

				{/* Preview Tab */}
				<TabsContent value="preview" className="space-y-4">
					{selectedClips.length > 0 ? (
						<MultiVideoPlayer clips={selectedClips} />
					) : (
						<Card>
							<CardContent className="flex flex-col items-center justify-center py-12">
								<PlayIcon className="h-12 w-12 text-muted-foreground mb-4" />
								<h3 className="text-lg font-semibold mb-2">No clips added</h3>
								<p className="text-muted-foreground text-center mb-4">
									Add clips from your GCP bucket to start editing
								</p>
								<Button onClick={() => setActiveTab("clips")}>Add Clips</Button>
							</CardContent>
						</Card>
					)}
				</TabsContent>

				{/* Edit Tab */}
				<TabsContent value="edit" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Edit Clips</CardTitle>
							<CardDescription>
								Reorder, trim, and add effects to your video clips
							</CardDescription>
						</CardHeader>
						<CardContent>
							{selectedClips.length === 0 ? (
								<div className="text-center py-8 text-muted-foreground">
									Add clips to start editing
								</div>
							) : (
								<div className="space-y-3">
									<AnimatePresence mode="popLayout">
										{selectedClips.map((clip, index) => (
											<motion.div
												key={clip.id}
												layout
												initial={{ opacity: 0, y: 20 }}
												animate={{ opacity: 1, y: 0 }}
												exit={{ opacity: 0, y: -20 }}
												transition={{
													duration: 0.3,
													ease: "easeInOut",
												}}
												whileHover={{ scale: 1.02 }}
												className="will-change-transform">
												<Card className="transition-all duration-200 hover:shadow-md">
													<CardContent className="p-4">
														<div className="flex items-center justify-between">
															<div className="flex-1">
																<div className="flex items-center gap-2 mb-3">
																	<motion.div
																		initial={{ scale: 0.8 }}
																		animate={{ scale: 1 }}
																		transition={{ delay: index * 0.1 }}>
																		<Badge variant="outline">
																			Clip {index + 1}
																		</Badge>
																	</motion.div>
																	<h4 className="font-medium">{clip.title}</h4>
																</div>
																<div className="flex justify-between items-center gap-2">
																	<div className="flex items-center gap-2">
																		<motion.div
																			whileHover={{ scale: 1.05 }}
																			whileTap={{ scale: 0.95 }}>
																			<Button
																				variant="outline"
																				size="sm"
																				onClick={() => {
																					if (index > 0)
																						reorderClips(index, index - 1);
																				}}
																				disabled={index === 0}
																				className="gap-2 transition-all duration-200">
																				<ChevronUpIcon className="h-4 w-4" />
																				Move Up
																			</Button>
																		</motion.div>
																		<motion.div
																			whileHover={{ scale: 1.05 }}
																			whileTap={{ scale: 0.95 }}>
																			<Button
																				variant="outline"
																				size="sm"
																				onClick={() => {
																					if (index < selectedClips.length - 1)
																						reorderClips(index, index + 1);
																				}}
																				disabled={
																					index === selectedClips.length - 1
																				}
																				className="gap-2 transition-all duration-200">
																				<ChevronDownIcon className="h-4 w-4" />
																				Move Down
																			</Button>
																		</motion.div>
																	</div>
																	<motion.div
																		whileHover={{ scale: 1.05 }}
																		whileTap={{ scale: 0.95 }}>
																		<Button
																			variant="outline"
																			size="sm"
																			onClick={() => removeClip(clip.id)}
																			className="text-destructive hover:bg-destructive/10 transition-all duration-200">
																			Remove
																		</Button>
																	</motion.div>
																</div>
															</div>
														</div>
													</CardContent>
												</Card>
											</motion.div>
										))}
									</AnimatePresence>
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}
