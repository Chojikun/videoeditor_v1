"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SparklesIcon, Loader2Icon } from "lucide-react";
import { renderAndUploadVideo } from "@/lib/actions/video-render-actions";
import type { VideoClip } from "@/remotion/compositions/MultiVideoComposition";
import { AppRouting } from "@/constanta/app_routing";

interface RenderVideoDialogProps {
	clips: VideoClip[];
	children?: React.ReactNode;
}

export function RenderVideoDialog({ clips, children }: RenderVideoDialogProps) {
	const [open, setOpen] = useState(false);
	const [isPending, startTransition] = useTransition();
	const [error, setError] = useState<string | null>(null);

	console.log("🎬 RenderVideoDialog rendered with clips:", clips);

	// Calculate composition duration using actual video durations
	const calculateClipDuration = (clip: any) => {
		// Priority 1: Use endTime - startTime if both are set
		if (clip.endTime && clip.startTime) {
			console.log("Calculating clip duration from startTime and endTime:", {
				clip,
				duration: clip.endTime - clip.startTime,
			});
			return clip.endTime - clip.startTime;
		}
		// Priority 2: Use duration from database if available
		if (clip.duration && clip.duration > 0) {
			console.log("Using clip duration from database:", {
				clip,
				duration: clip.duration,
			});
			return clip.duration;
		}
		// Priority 3: Default to 8 seconds only if no duration data
		console.log("Using default 8 second duration for clip:", { clip });
		return 8;
	};

	const totalDuration = clips.reduce(
		(total, clip) => total + calculateClipDuration(clip),
		0
	);
	const cappedDuration = Math.min(totalDuration, 480); // Cap at 8 minutes

	// Format duration for display
	const formatDuration = (seconds: number) => {
		const mins = Math.floor(seconds / 60);
		const secs = Math.floor(seconds % 60);
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	function handleSubmit(formData: FormData) {
		setError(null);

		const input = {
			title: formData.get("title") as string,
			description: (formData.get("description") as string) || undefined,
			listTitle: formData.get("listTitle") as string,
			listDescription: (formData.get("listDescription") as string) || undefined,
			clips: clips.map((clip) => ({
				id: clip.id,
				videoUrl: clip.videoUrl,
				title: clip.title,
				startTime: clip.startTime,
				endTime: clip.endTime,
				duration: clip.duration, // Include duration from database
				transition: clip.transition || "fade",
				textOverlay: clip.textOverlay,
			})),
		};

		console.log("🎬 RenderDialog: Submitting render request with clips:", {
			clipsCount: clips.length,
			totalDuration,
			cappedDuration,
			inputClips: clips.map((c, i) => ({
				index: i,
				id: c.id,
				title: c.title,
				startTime: c.startTime,
				endTime: c.endTime,
				duration: calculateClipDuration(c),
			})),
		});

		startTransition(async () => {
			try {
				const result = await renderAndUploadVideo(input);
				if (result.success) {
					setOpen(false);
					// Show success message or redirect
					window.location.href =
						AppRouting.DASHBOARD.VIDEO_EDITOR + `${result.videoId}`;
				} else {
					setError(result.error || "Failed to render video");
				}
			} catch (err) {
				setError("Failed to render video. Please try again.");
				console.error(err);
			}
		});
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				{children || (
					<Button className="w-full" size="lg">
						<SparklesIcon className="h-4 w-4 mr-2" />
						Render Video
					</Button>
				)}
			</DialogTrigger>
			<DialogContent className="sm:max-w-[500px]">
				<DialogHeader>
					<DialogTitle>Render Video Composition</DialogTitle>
					<DialogDescription>
						Create a new video from your selected clips. This process may take a
						few minutes.
					</DialogDescription>
				</DialogHeader>

				<form action={handleSubmit} className="space-y-4">
					{/* List Title (Category) */}
					<div className="space-y-2">
						<Label htmlFor="listTitle">Collection *</Label>
						<Input
							id="listTitle"
							name="listTitle"
							placeholder="e.g., Marketing Videos, Tutorials, etc."
							required
							disabled={isPending}
						/>
						<p className="text-xs text-muted-foreground">
							The collection where this video will be saved
						</p>
					</div>

					{/* List Description */}
					{/* <div className="space-y-2">
						<Label htmlFor="listDescription">
							Category Description (Optional)
						</Label>
						<Textarea
							id="listDescription"
							name="listDescription"
							placeholder="Description for this category..."
							disabled={isPending}
							className="min-h-[60px]"
						/>
					</div> */}

					{/* Video Title */}
					<div className="space-y-2">
						<Label htmlFor="title">Video Title *</Label>
						<Input
							id="title"
							name="title"
							placeholder="My Awesome Video"
							required
							disabled={isPending}
						/>
					</div>

					{/* Video Description */}
					<div className="space-y-2">
						<Label htmlFor="description">Description (Optional)</Label>
						<Textarea
							id="description"
							name="description"
							placeholder="Describe your video..."
							disabled={isPending}
							className="min-h-[80px]"
						/>
					</div>

					{/* Clips Summary */}
					<div className="rounded-md bg-muted p-3">
						<div className="flex items-center justify-between mb-2">
							<p className="text-sm font-medium">Composition Summary</p>
							<div className="text-sm font-medium text-primary">
								{formatDuration(cappedDuration)}
								{totalDuration > 480 && (
									<span className="text-xs text-orange-500 ml-1">
										(capped from {formatDuration(totalDuration)})
									</span>
								)}
							</div>
						</div>
						<p className="text-xs text-muted-foreground mb-2">
							{clips.length} clip{clips.length !== 1 ? "s" : ""} selected
						</p>
						<ul className="mt-2 space-y-1">
							{clips.map((clip, index) => {
								const clipDuration = calculateClipDuration(clip);
								const isDefaultDuration =
									(!clip.endTime || !clip.startTime) && !clip.duration;

								return (
									<li
										key={clip.id}
										className="text-xs text-muted-foreground flex justify-between items-center">
										<span>
											{index + 1}. {clip.title}
										</span>
										<span className="text-xs font-medium">
											{formatDuration(clipDuration)}
											{isDefaultDuration && (
												<span className="text-muted-foreground ml-1">
													(default)
												</span>
											)}
										</span>
									</li>
								);
							})}
						</ul>
						{totalDuration > 480 && (
							<div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
								⚠️ Total composition duration ({formatDuration(totalDuration)})
								exceeds 8 minutes. Video will be capped at 8:00 for performance.
							</div>
						)}
					</div>

					{error && (
						<div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
							{error}
						</div>
					)}

					<div className="flex gap-3 pt-4">
						<Button
							type="button"
							variant="outline"
							onClick={() => setOpen(false)}
							disabled={isPending}
							className="flex-1">
							Cancel
						</Button>
						<Button type="submit" disabled={isPending} className="flex-1">
							{isPending ? (
								<>
									<Loader2Icon className="h-4 w-4 mr-2 animate-spin" />
									Rendering...
								</>
							) : (
								<>
									<SparklesIcon className="h-4 w-4 mr-2" />
									Render Video
								</>
							)}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
