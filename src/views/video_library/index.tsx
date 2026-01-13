"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
	CheckCircle2,
	XCircle,
	ArrowLeft,
	Calendar,
	RefreshCwIcon,
} from "lucide-react";
import useAlertSwal2 from "@/hooks/use-alert-swal2";
import { UploadMediaForm } from "@/components/forms/upload-form";
import { AppRouting } from "@/constanta/app_routing";
import { GlowingEffect } from "@/components/ui/glowing-effect";

// Define types for our data
type VideoList = {
	id: string;
	listTitle: string;
	listDescription: string | null;
	videoCount: number;
	createdAt: Date;
};

type OAuthStatus = {
	tiktok: boolean;
	youtube: boolean;
	instagram: boolean;
};

export default function VideoLibraryPage() {
	const { userId } = useAuth();
	const router = useRouter();
	const { errorAlert } = useAlertSwal2();
	const [videoLists, setVideoLists] = useState<VideoList[]>([]);
	const [oauthStatus, setOauthStatus] = useState<OAuthStatus>({
		tiktok: false,
		youtube: false,
		instagram: false,
	});
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);

	// Handle authentication
	// useEffect(() => {
	// 	if (!userId) {
	// 		router.push("/sign-in");
	// 		return;
	// 	}
	// }, [userId, router]);

	// Load data on component mount
	useEffect(() => {
		if (userId) {
			loadData();
		}
	}, [userId]);

	const loadData = async () => {
		try {
			setLoading(true);

			// Fetch video lists data
			const fetchVideo = fetch("/api/video-lists", {
				next: { revalidate: 60 },
				// cache: "no-store",
			});

			// Fetch social media OAuth status
			const fetchSocial = fetch("/api/social-media-status", {
				next: { revalidate: 120 },
			});

			const [videoResponse, oauthResponse] = await Promise.all([
				fetchVideo,
				fetchSocial,
			]);

			if (!videoResponse.ok) {
				throw new Error("Failed to fetch video lists");
			}
			const videoData = await videoResponse.json();
			console.log("Video Lists Data:", videoData);
			setVideoLists(videoData.videoLists || []);

			if (!oauthResponse.ok) {
				throw new Error("Failed to fetch OAuth status");
			}
			const oauthData = await oauthResponse.json();
			setOauthStatus(
				oauthData.oauthStatus || {
					tiktok: false,
					youtube: false,
					instagram: false,
				}
			);
		} catch (error) {
			console.error("Failed to load data:", error);
			errorAlert({
				title: "Load Error",
				text: "Failed to load video lists data",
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
		oauthStatus.tiktok || oauthStatus.youtube || oauthStatus.instagram;

	return (
		<div className="mx-auto space-y-8 w-full">
			{/* Header */}
			<div className="flex w-full justify-between">
				<div className="flex flex-col space-y-2">
					<h1 className="text-3xl font-bold tracking-tight">Video Library</h1>
					<p className="text-muted-foreground">
						Manage your video and check upload status for social media
						platforms.
					</p>
				</div>
				<div className="flex items-end">
					<Button
						onClick={handleRefresh}
						disabled={refreshing || loading}
						variant="outline"
						size="sm"
						className="gap-2 ml-auto">
						<RefreshCwIcon
							className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
						/>
						{refreshing ? "Refreshing..." : "Refresh"}
					</Button>
				</div>
			</div>

			<Separator />

			{/* OAuth Status Summary */}
			<Card className="w-2/3">
				<CardHeader>
					<CardTitle>Upload Status</CardTitle>
				</CardHeader>
				<CardContent>
					{loading ? (
						<div className="flex items-center justify-center py-8">
							<RefreshCwIcon className="h-6 w-6 animate-spin" />
							<span className="ml-2">Loading status...</span>
						</div>
					) : (
						<>
							<div className="flex flex-wrap gap-4">
								<div className="flex items-center gap-2">
									{oauthStatus.tiktok ? (
										<CheckCircle2 className="h-5 w-5 text-green-600" />
									) : (
										<XCircle className="h-5 w-5 text-gray-400" />
									)}
									<span className="font-medium">TikTok</span>
									<Badge variant={oauthStatus.tiktok ? "default" : "secondary"}>
										{oauthStatus.tiktok ? "Connected" : "Not Connected"}
									</Badge>
								</div>

								<div className="flex items-center gap-2">
									{oauthStatus.youtube ? (
										<CheckCircle2 className="h-5 w-5 text-green-600" />
									) : (
										<XCircle className="h-5 w-5 text-gray-400" />
									)}
									<span className="font-medium">YouTube</span>
									<Badge
										variant={oauthStatus.youtube ? "default" : "secondary"}>
										{oauthStatus.youtube ? "Connected" : "Not Connected"}
									</Badge>
								</div>

								<div className="flex items-center gap-2">
									{oauthStatus.instagram ? (
										<CheckCircle2 className="h-5 w-5 text-green-600" />
									) : (
										<XCircle className="h-5 w-5 text-gray-400" />
									)}
									<span className="font-medium">Instagram</span>
									<Badge
										variant={oauthStatus.instagram ? "default" : "secondary"}>
										{oauthStatus.instagram ? "Connected" : "Not Connected"}
									</Badge>
								</div>
							</div>

							<div className="mt-4 flex gap-3">
								<Link href={AppRouting.DASHBOARD.SOCIAL_MEDIA}>
									<Button variant="outline" size="sm">
										Manage Social Media Accounts
									</Button>
								</Link>
								<Link href={AppRouting.DASHBOARD.SCHEDULE_UPLOAD}>
									<Button
										variant="default"
										size="sm"
										className="gap-2"
										disabled={!hasAnySocialMediaConnected}>
										<Calendar className="h-4 w-4" />
										Schedule Uploads
									</Button>
								</Link>
							</div>
						</>
					)}
				</CardContent>
			</Card>

			{/* Video Lists Table */}
			<Card>
				<CardHeader>
					<div className="flex justify-between">
						<CardTitle>
							Your Video Lists ({loading ? "..." : videoLists.length})
						</CardTitle>
						<UploadMediaForm
							triggerButton={<Button>Upload New Video</Button>}
							defaultValue="video"
						/>
					</div>
				</CardHeader>
				<CardContent>
					{loading ? (
						<div className="flex items-center justify-center py-12">
							<RefreshCwIcon className="h-8 w-8 animate-spin" />
							<span className="ml-2">Loading video lists...</span>
						</div>
					) : videoLists.length === 0 ? (
						<div className="text-center py-12">
							<p className="text-muted-foreground">
								No video lists yet. Create videos to see them organized here.
							</p>
							<Link href="/dashboard">
								<Button className="mt-4">Go to Dashboard</Button>
							</Link>
						</div>
					) : (
						<div className="rounded-md border">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead className="w-[250px]">List Title</TableHead>
										<TableHead className="w-[300px]">Description</TableHead>
										<TableHead className="text-center w-[100px]">
											Videos
										</TableHead>
										<TableHead className="text-center w-[150px]">
											TikTok Upload
										</TableHead>
										<TableHead className="text-center w-[150px]">
											YouTube Upload
										</TableHead>
										<TableHead className="text-center w-[150px]">
											Instagram Upload
										</TableHead>
										<TableHead className="text-center w-[150px]">
											Action
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{videoLists.map((list) => (
										<TableRow key={list.listTitle}>
											<TableCell className="font-medium">
												{list.listTitle}
											</TableCell>
											<TableCell className="text-sm text-muted-foreground">
												{list.listDescription || "—"}
											</TableCell>
											<TableCell className="text-center">
												<Badge variant="outline">{list.videoCount}</Badge>
											</TableCell>
											<TableCell className="text-center">
												{oauthStatus.tiktok ? (
													<div className="flex items-center justify-center gap-1 text-green-600">
														<CheckCircle2 className="h-5 w-5" />
														<span className="text-sm font-medium">Enabled</span>
													</div>
												) : (
													<div className="flex items-center justify-center gap-1 text-gray-400">
														<XCircle className="h-5 w-5" />
														<span className="text-sm">Disabled</span>
													</div>
												)}
											</TableCell>
											<TableCell className="text-center">
												{oauthStatus.youtube ? (
													<div className="flex items-center justify-center gap-1 text-green-600">
														<CheckCircle2 className="h-5 w-5" />
														<span className="text-sm font-medium">Enabled</span>
													</div>
												) : (
													<div className="flex items-center justify-center gap-1 text-gray-400">
														<XCircle className="h-5 w-5" />
														<span className="text-sm">Disabled</span>
													</div>
												)}
											</TableCell>
											<TableCell className="text-center">
												{oauthStatus.instagram ? (
													<div className="flex items-center justify-center gap-1 text-green-600">
														<CheckCircle2 className="h-5 w-5" />
														<span className="text-sm font-medium">Enabled</span>
													</div>
												) : (
													<div className="flex items-center justify-center gap-1 text-gray-400">
														<XCircle className="h-5 w-5" />
														<span className="text-sm">Disabled</span>
													</div>
												)}
											</TableCell>
											<TableCell className="text-center">
												<Link
													href={`${AppRouting.DASHBOARD.VIDEO_EDITOR}${list.id}`}>
													<Button variant="link" size="sm" className="p-0">
														View & Edit
													</Button>
												</Link>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					)}
				</CardContent>
			</Card>

			{/* Note about OAuth */}
			{!loading &&
				(!oauthStatus.tiktok ||
					!oauthStatus.youtube ||
					!oauthStatus.instagram) && (
					<Card className="relative bg-orange-600 text-white">
						<GlowingEffect
							spread={40}
							glow={true}
							disabled={false}
							proximity={64}
							inactiveZone={0.01}
						/>
						<CardContent>
							<p className="text-sm">
								<strong>Note:</strong> To enable uploads to a platform, you need
								to connect your account first. Visit the{" "}
								<Link
									href="/settings/social-media"
									className="underline font-semibold">
									Social Media Accounts
								</Link>{" "}
								page to connect your accounts.
							</p>
						</CardContent>
					</Card>
				)}
		</div>
	);
}
