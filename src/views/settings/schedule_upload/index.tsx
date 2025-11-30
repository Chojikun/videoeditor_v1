"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
	ArrowLeft,
	Calendar,
	AlertCircle,
	CheckCircle2,
	Clock,
	RefreshCwIcon,
} from "lucide-react";
import { ScheduleVideoCard } from "@/components/schedule-video-card";
import useAlertSwal2 from "@/hooks/use-alert-swal2";
import type { ScheduledUpload as ScheduledUploadType } from "@/db/scheduled-upload-schema";

// Define types for our data
type UserVideo = {
	_id: string;
	title: string;
	videoUrl?: string;
	thumbnailUrl?: string;
	listTitle: string;
	createdAt: Date;
};

type ConnectedPlatforms = {
	tiktok?: any;
	youtube?: any;
	instagram?: any;
};

export default function ScheduleUploadPage() {
	const { userId } = useAuth();
	const router = useRouter();
	const { errorAlert } = useAlertSwal2();
	const [userVideos, setUserVideos] = useState<UserVideo[]>([]);
	const [connectedPlatforms, setConnectedPlatforms] =
		useState<ConnectedPlatforms>({});
	const [scheduledUploads, setScheduledUploads] = useState<
		ScheduledUploadType[]
	>([]);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);

	// Handle authentication
	useEffect(() => {
		if (!userId) {
			router.push("/sign-in");
			return;
		}
	}, [userId, router]);

	// Load data on component mount
	useEffect(() => {
		if (userId) {
			loadData();
		}
	}, [userId]);

	const loadData = async () => {
		try {
			setLoading(true);

			// Fetch user videos
			const videosResponse = await fetch("/api/schedule-upload-data");
			if (!videosResponse.ok) {
				throw new Error("Failed to fetch schedule upload data");
			}
			const data = await videosResponse.json();

			setUserVideos(data.userVideos || []);
			setConnectedPlatforms(data.connectedPlatforms || {});
			setScheduledUploads(data.scheduledUploads || []);
		} catch (error) {
			console.error("Failed to load schedule upload data:", error);
			errorAlert({
				title: "Load Error",
				text: "Failed to load schedule upload data",
			});
		} finally {
			setLoading(false);
		}
	};

	const handleRefresh = async () => {
		try {
			setRefreshing(true);
			await loadData();
		} catch (error) {
			errorAlert({
				title: "Refresh Error",
				text: "Failed to refresh data",
			});
		} finally {
			setRefreshing(false);
		}
	};

	if (!userId) {
		return null; // Will redirect in useEffect
	}

	// Check if at least one social media account is connected
	const hasAnySocialMediaConnected =
		!!connectedPlatforms.tiktok ||
		!!connectedPlatforms.youtube ||
		!!connectedPlatforms.instagram;

	// Create a map of videoId -> scheduled upload
	const scheduledUploadsMap = new Map(
		scheduledUploads.map((upload) => [upload.videoId, upload])
	);

	return (
		<div className="container mx-auto p-6 space-y-8 min-h-screen">
			{/* Header */}
			<div className="flex flex-col space-y-4">
				<div className="flex flex-col space-y-2">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-3">
							<Calendar className="h-8 w-8 text-primary" />
							<h1 className="text-3xl font-bold tracking-tight">
								Schedule Uploads
							</h1>
						</div>
						<Button
							onClick={handleRefresh}
							disabled={refreshing || loading}
							variant="outline"
							size="sm"
							className="gap-2">
							<RefreshCwIcon
								className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
							/>
							{refreshing ? "Refreshing..." : "Refresh"}
						</Button>
					</div>
					<p className="text-muted-foreground">
						Schedule your videos to be automatically uploaded to social media
						platforms at specific dates and times.
					</p>
				</div>
			</div>

			<Separator />

			{/* Connection Status Warning */}
			{loading ? (
				<Card>
					<CardContent className="flex items-center justify-center py-8">
						<RefreshCwIcon className="h-6 w-6 animate-spin mr-2" />
						<span>Loading connection status...</span>
					</CardContent>
				</Card>
			) : !hasAnySocialMediaConnected ? (
				<Card className="border-red-200 bg-red-50">
					<CardContent className="pt-6">
						<div className="flex items-start gap-3">
							<AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
							<div className="space-y-2">
								<p className="text-sm font-medium text-red-900">
									No Social Media Accounts Connected
								</p>
								<p className="text-sm text-red-700">
									You need to connect at least one social media account before
									you can schedule uploads.
								</p>
								<Link href="/settings/social-media">
									<Button variant="outline" size="sm" className="mt-2">
										Connect Social Media Accounts
									</Button>
								</Link>
							</div>
						</div>
					</CardContent>
				</Card>
			) : (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<CheckCircle2 className="h-5 w-5 text-green-600" />
							Connected Platforms
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="flex flex-wrap gap-3">
							{connectedPlatforms.tiktok && (
								<Badge className="bg-black text-white">TikTok Connected</Badge>
							)}
							{connectedPlatforms.youtube && (
								<Badge className="bg-red-600 text-white">
									YouTube Connected
								</Badge>
							)}
							{connectedPlatforms.instagram && (
								<Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
									Instagram Connected
								</Badge>
							)}
						</div>
						<Link href="/settings/social-media">
							<Button variant="outline" size="sm" className="mt-4">
								Manage Accounts
							</Button>
						</Link>
					</CardContent>
				</Card>
			)}

			{/* Scheduled Uploads Summary */}
			{scheduledUploads.length > 0 && (
				<Card className="border-blue-200 bg-blue-50">
					<CardHeader>
						<CardTitle className="flex items-center gap-2 text-blue-900">
							<Clock className="h-5 w-5" />
							Upcoming Scheduled Uploads
						</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-sm text-blue-700">
							You have <strong>{scheduledUploads.length}</strong> video
							{scheduledUploads.length !== 1 ? "s" : ""} scheduled for upload.
						</p>
					</CardContent>
				</Card>
			)}

			{/* Videos List */}
			<div className="space-y-4">
				<div className="flex items-center justify-between">
					<h2 className="text-2xl font-semibold tracking-tight">
						Your Videos ({loading ? "..." : userVideos.length})
					</h2>
				</div>

				{loading ? (
					<Card>
						<CardContent className="flex flex-col items-center justify-center py-12">
							<RefreshCwIcon className="h-8 w-8 animate-spin text-muted-foreground mb-4" />
							<p className="text-muted-foreground">Loading your videos...</p>
						</CardContent>
					</Card>
				) : userVideos.length === 0 ? (
					<Card>
						<CardContent className="flex flex-col items-center justify-center py-12">
							<Calendar className="h-12 w-12 text-muted-foreground mb-4" />
							<h3 className="text-lg font-semibold">No Videos Yet</h3>
							<p className="text-muted-foreground text-center mt-2">
								Upload or generate videos first before scheduling uploads.
							</p>
							<Link href="/dashboard">
								<Button className="mt-4">Go to Dashboard</Button>
							</Link>
						</CardContent>
					</Card>
				) : (
					<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
						{userVideos.map((video) => (
							<ScheduleVideoCard
								key={video._id}
								video={{
									_id: video._id,
									title: video.title,
									videoUrl: video.videoUrl || "",
									thumbnailUrl: video.thumbnailUrl,
									listTitle: video.listTitle,
								}}
								connectedPlatforms={connectedPlatforms}
								existingSchedule={scheduledUploadsMap.get(video._id)}
								hasAnySocialMediaConnected={hasAnySocialMediaConnected}
							/>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
