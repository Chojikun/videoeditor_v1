import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { unstable_cache } from "next/cache";
import {
	VideoIcon,
	ZapIcon,
	TrendingUpIcon,
	CalendarIcon,
	ClockIcon,
	EyeIcon,
	PlayCircleIcon,
	Sparkles,
	Activity,
} from "lucide-react";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { getFeatureAccessSummary, getUserPlan } from "@/lib/feature-access";
import { UpgradePromptCard } from "@/components/billing/locked-feature";
import { PLANS, getPlanName } from "@/lib/billing-constants";
import { AppRouting } from "@/constanta/app_routing";
import { getSubscriptionData } from "@/lib/actions/credit-actions";

// Cache this page for 60 seconds
export const revalidate = 60;

// Cached function to fetch user videos
const getCachedUserVideos = unstable_cache(
	async (userId: string) => {
		await db();
		return await Video.find({ userId }).sort({ updatedAt: -1 }).lean().exec();
	},
	["user-videos"],
	{
		revalidate: 60,
		tags: ["videos"],
	},
);

export default async function Settings() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/sign-in");
	}

	// Fetch all user videos using cached function
	const userVideos = await getCachedUserVideos(userId);

	// Get user's feature access
	const featureAccess = await getFeatureAccessSummary();

	// Get user's credit information from server-side
	const creditResult = await getSubscriptionData(userId);
	const userPlan = creditResult.subscriptionData.subscriptionPlan || PLANS.FREE;
	const userCredits =
		creditResult.success && creditResult.subscriptionData
			? {
					credits: creditResult.subscriptionData.remainingCredits || 0,
					planCredits: creditResult.subscriptionData.totalCredits || 0,
					purchasedCredits: 0, // This would need to be added to the schema if needed
					creditsUsed: creditResult.subscriptionData.usedCredits || 0,
					totalCreditsUsed: creditResult.subscriptionData.usedCredits || 0,
					nextResetDate:
						creditResult.subscriptionData.creditResetDate ||
						new Date(2026, 1, 15),
				}
			: null;

	// Calculate statistics
	const totalVideos = userVideos.length;
	const videosThisMonth = userVideos.filter((video: any) => {
		const videoDate = new Date(video.updatedAt);
		const currentDate = new Date();
		return (
			videoDate.getMonth() === currentDate.getMonth() &&
			videoDate.getFullYear() === currentDate.getFullYear()
		);
	}).length;

	const videosThisWeek = userVideos.filter((video: any) => {
		const videoDate = new Date(video.updatedAt);
		const currentDate = new Date();
		const weekAgo = new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000);
		return videoDate >= weekAgo;
	}).length;

	// Recent videos (last 5)
	const recentVideos = userVideos.slice(0, 5);

	// Video type distribution (placeholder since type property doesn't exist)
	const videoTypes = {
		"ai-generated": Math.floor(totalVideos * 0.6),
		uploaded: Math.floor(totalVideos * 0.3),
		story: Math.floor(totalVideos * 0.1),
	};

	// Format date for display
	const formatDate = (date: any) => {
		try {
			return new Date(date).toLocaleDateString("en-US", {
				month: "short",
				day: "numeric",
				year: "numeric",
			});
		} catch {
			return "Unknown";
		}
	};

	// Format credits for display
	const formatCredits = (credits: number | undefined) => {
		if (credits === undefined || credits === null) return "0";
		return credits.toLocaleString();
	};

	return (
		<div className="container mx-auto p-6 space-y-8">
			{/* Quick Navigation */}
			<div className="flex items-center gap-3 flex-wrap">
				{/* Current Plan Badge */}
				<Badge
					variant="outline"
					className="px-3 py-1.5 bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200 text-violet-700 font-medium">
					<ZapIcon className="h-3 w-3 mr-1" />
					{getPlanName(userPlan)} Plan
				</Badge>

				<Link href="/pricing">
					<Button variant="ghost" className="gap-2">
						<ZapIcon className="h-4 w-4" />
						{userPlan === PLANS.FREE ? "Upgrade Plan" : "View Plans"}
					</Button>
				</Link>
			</div>

			{/* Header */}
			<div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
					<p className="text-muted-foreground">
						Welcome back! Here's a summary of your activity and content.
					</p>
				</div>
			</div>

			<Separator />

			{/* Enhanced Statistics Grid */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				{/* Credit Balance */}
				<Card className="hover:shadow-md transition-all duration-200 bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium text-green-700">
							Credits Remaining
						</CardTitle>
						<Sparkles className="h-4 w-4 text-emerald-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-emerald-600">
							{userCredits ? formatCredits(userCredits.credits) : "0"}
						</div>
						<div className="space-y-1">
							{userCredits ? (
								<>
									<p className="text-xs text-muted-foreground">
										Plan: {formatCredits(userCredits.planCredits)}/month
									</p>
									{(userCredits.purchasedCredits ?? 0) > 0 && (
										<p className="text-xs text-emerald-600 font-medium">
											+{formatCredits(userCredits.purchasedCredits)} purchased
										</p>
									)}
								</>
							) : (
								<p className="text-xs text-muted-foreground">
									Loading credit balance...
								</p>
							)}
						</div>
					</CardContent>
				</Card>

				{/* Total Videos */}
				<Card className="hover:shadow-md transition-all duration-200">
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Videos</CardTitle>
						<VideoIcon className="h-4 w-4 text-violet-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-violet-600">
							{totalVideos}
						</div>
						<p className="text-xs text-muted-foreground mt-1">
							Videos you've created
						</p>
					</CardContent>
				</Card>

				{/* Videos This Month */}
				<Card className="hover:shadow-md transition-all duration-200">
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">This Month</CardTitle>
						<CalendarIcon className="h-4 w-4 text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">
							{videosThisMonth}
						</div>
						<p className="text-xs text-muted-foreground mt-1">
							Videos created this month
						</p>
					</CardContent>
				</Card>

				{/* Videos This Week */}
				<Card className="hover:shadow-md transition-all duration-200">
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">This Week</CardTitle>
						<TrendingUpIcon className="h-4 w-4 text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{videosThisWeek}
						</div>
						<p className="text-xs text-muted-foreground mt-1">
							Videos created this week
						</p>
					</CardContent>
				</Card>

				{/* Plan Status */}
				{/* <Card className="hover:shadow-md transition-all duration-200 bg-gradient-to-br from-orange-50 to-yellow-50 border-orange-200">
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Paket Aktif</CardTitle>
						<ZapIcon className="h-4 w-4 text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{getPlanName(userPlan)}
						</div>
						<p className="text-xs text-muted-foreground mt-1">
							Paket berlangganan Anda
						</p>
					</CardContent>
				</Card> */}
			</div>

			{/* Credit Usage Statistics */}
			{userCredits && userCredits.creditsUsed > 0 && (
				<Card className="hover:shadow-md transition-all duration-200">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Activity className="h-5 w-5 text-rose-600" />
							Credit Usage
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
							<div className="text-center">
								<div className="text-lg font-semibold text-rose-600">
									{formatCredits(userCredits.creditsUsed)}
								</div>
								<p className="text-xs text-muted-foreground">
									Usage This Month
								</p>
							</div>
							<div className="text-center">
								<div className="text-lg font-semibold text-purple-600">
									{formatCredits(userCredits.totalCreditsUsed)}
								</div>
								<p className="text-xs text-muted-foreground">Total Used</p>
							</div>
							<div className="text-center">
								<div className="text-lg font-semibold text-blue-600">
									{userCredits.creditsUsed > 0 && userCredits.planCredits > 0
										? Math.round(
												(userCredits.creditsUsed / userCredits.planCredits) *
													100,
											)
										: 0}
									%
								</div>
								<p className="text-xs text-muted-foreground">Plan Usage</p>
							</div>
							<div className="text-center">
								<div className="text-lg font-semibold text-gray-600">
									{userCredits.nextResetDate
										? new Date(userCredits.nextResetDate).toLocaleDateString(
												"en-US",
												{ day: "numeric", month: "short" },
											)
										: "TBD"}
								</div>
								<p className="text-xs text-muted-foreground">Next Reset</p>
							</div>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Credit Error Fallback */}
			{!userCredits && !creditResult.success && (
				<Card className="hover:shadow-md transition-all duration-200 border-orange-200 bg-orange-50">
					<CardContent className="p-6">
						<div className="flex items-center gap-2 text-orange-700">
							<Activity className="h-5 w-5" />
							<p className="text-sm">
								Unable to load credit information. Please refresh the page.
							</p>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Video Types Distribution */}
			{/* {totalVideos > 0 && (
				<Card className="hover:shadow-md transition-all duration-200">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<FileVideoIcon className="h-5 w-5 text-purple-600" />
							Distribusi Jenis Video
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
							{Object.entries(videoTypes).map(([type, count]) => (
								<div key={type} className="text-center">
									<div className="text-lg font-semibold text-purple-600">
										{count}
									</div>
									<p className="text-xs text-muted-foreground capitalize">
										{type === "ai-generated"
											? "AI Generated"
											: type === "uploaded"
											? "Uploaded"
											: type === "story"
											? "Story"
											: "Standard"}
									</p>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)} */}

			{/* Recent Videos */}
			{recentVideos.length > 0 && (
				<Card className="hover:shadow-md transition-all duration-200">
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle className="flex items-center gap-2">
								<ClockIcon className="h-5 w-5 text-indigo-600" />
								Recent Videos
							</CardTitle>
							<Link href={AppRouting.DASHBOARD.VIDEO_LIBRARY}>
								<Button variant="outline" size="sm">
									View All
								</Button>
							</Link>
						</div>
					</CardHeader>
					<CardContent className="space-y-4">
						{recentVideos.map((video: any, index: number) => (
							<div
								key={video._id?.toString() || index}
								className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
								<div className="flex items-center gap-3">
									<div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
										<PlayCircleIcon className="h-4 w-4 text-indigo-600" />
									</div>
									<div>
										<p className="font-medium text-sm">
											{video.title || `Video ${index + 1}`}
										</p>
										<p className="text-xs text-muted-foreground">
											{formatDate(video.updatedAt)}
										</p>
									</div>
								</div>
								<div className="flex items-center gap-2">
									{/* Status placeholder - will be implemented after schema update */}
									<Badge variant="secondary" className="text-xs">
										Completed
									</Badge>
									<Button variant="ghost" size="sm" asChild>
										<Link
											href={`${AppRouting.DASHBOARD.VIDEO_EDITOR}${video._id}`}>
											<EyeIcon className="h-3 w-3" />
										</Link>
									</Button>
								</div>
							</div>
						))}
					</CardContent>
				</Card>
			)}

			{/* Action Cards */}

			{/* Upgrade Prompt - Show for Free and Basic plans */}
			{/* <div>
				{(userPlan === PLANS.FREE || userPlan === PLANS.BASIC) && (
					<UpgradePromptCard
						currentPlan={userPlan}
						recommendedPlan={
							userPlan === PLANS.FREE ? PLANS.BASIC : PLANS.GROWTH
						}
						reason={
							userPlan === PLANS.FREE
								? "Unlock AI video generation and more features"
								: "Unlock video uploads and full editor access"
						}
						benefits={
							userPlan === PLANS.FREE
								? [
										"400 AI generation credits",
										"AI Text-to-Video generation",
										"AI Image-to-Video generation",
										"Priority support",
									]
								: [
										"800 AI generation credits",
										"Upload your own videos",
										"Full video editor access",
										"Create video stories",
										"Priority support",
									]
						}
					/>
				)}
			</div> */}

			{/* Quick Actions */}
			{/* <Card className="bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200">
				<CardHeader>
					<CardTitle className="flex items-center gap-2 text-violet-700">
						<ZapIcon className="h-5 w-5" />
						Aksi Cepat
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-2 md:grid-cols-4 gap-3">
						<Link href="/dashboard/create">
							<Button
								variant="outline"
								className="w-full justify-start gap-2 h-12">
								<VideoIcon className="h-4 w-4" />
								Video Baru
							</Button>
						</Link>
						<Link href="/dashboard/templates">
							<Button
								variant="outline"
								className="w-full justify-start gap-2 h-12">
								<ImageIcon className="h-4 w-4" />
								Template
							</Button>
						</Link>
						<Link href="/dashboard/upload">
							<Button
								variant="outline"
								className="w-full justify-start gap-2 h-12">
								<DownloadIcon className="h-4 w-4" />
								Upload
							</Button>
						</Link>
						<Link href="/pricing">
							<Button
								variant="outline"
								className="w-full justify-start gap-2 h-12">
								<ZapIcon className="h-4 w-4" />
								Upgrade
							</Button>
						</Link>
					</div>
				</CardContent>
			</Card> */}
		</div>
	);
}
