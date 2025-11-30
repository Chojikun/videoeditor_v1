"use client";

import { useEffect, useState } from "react";
import { getSocialMediaAccounts } from "@/lib/actions/social-media-auth";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CardDescription,
} from "@/components/ui/card";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { ProtectedRoute } from "@/components/billing/protected-route";
import { SocialMediaAccountsClient } from "@/views/social_media/components/social-media-accounts-client";
import { Separator } from "@/components/ui/separator";
import { AppRouting } from "@/constanta/app_routing";
import {
	InstagramIcon,
	LockIcon,
	Music2Icon,
	YoutubeIcon,
	RefreshCwIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import useAlertSwal2 from "@/hooks/use-alert-swal2";

export default function SocialMediaAccountsPage() {
	const { userId } = useAuth();
	const router = useRouter();
	const searchParams = useSearchParams();
	const { successAlert, errorAlert } = useAlertSwal2();
	const [accounts, setAccounts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);

	// Handle authentication
	useEffect(() => {
		if (!userId) {
			router.push("/");
			return;
		}
	}, [userId, router]);

	// Fetch accounts on component mount
	useEffect(() => {
		loadAccounts();
	}, []);

	// Handle URL params for success/error messages
	useEffect(() => {
		const success = searchParams?.get("success");
		const error = searchParams?.get("error");
		const platform = searchParams?.get("platform");

		if (success) {
			successAlert({
				title: "Connection Successful",
				text: `Successfully connected your ${platform} account!`,
			});
			// Clear URL params
			window.history.replaceState({}, "", window.location.pathname);
		}

		if (error) {
			errorAlert({
				title: "Connection Error",
				text: `Error: ${decodeURIComponent(error)}`,
			});
			// Clear URL params
			window.history.replaceState({}, "", window.location.pathname);
		}
	}, [searchParams, successAlert, errorAlert]);

	const loadAccounts = async () => {
		try {
			setLoading(true);
			const result = await getSocialMediaAccounts();
			if (result.success) {
				setAccounts(result.data);
			} else {
				errorAlert({
					title: "Load Error",
					text: "Failed to load accounts",
				});
			}
		} catch (error) {
			console.error("Failed to load accounts:", error);
			errorAlert({
				title: "Load Error",
				text: "Failed to load accounts",
			});
		} finally {
			setLoading(false);
		}
	};

	const handleRefreshAccounts = async () => {
		try {
			setRefreshing(true);
			await loadAccounts();
			successAlert({
				title: "Refresh Complete",
				text: "Accounts refreshed successfully",
			});
		} catch (error) {
			errorAlert({
				title: "Refresh Error",
				text: "Failed to refresh accounts",
			});
		} finally {
			setRefreshing(false);
		}
	};

	if (!userId) {
		return null; // Will redirect in useEffect
	}

	return (
		<div className="container mx-auto">
			<div className="space-y-8">
				{/* Header */}
				<div className="flex justify-between items-start">
					<div>
						<h1 className="text-3xl font-bold">Social Media Accounts</h1>
						<p className="text-muted-foreground mt-2">
							Connect your social media accounts to publish content directly
							from the video editor.
						</p>
					</div>
					<Button
						onClick={handleRefreshAccounts}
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
				<Separator />

				{/* Information Card */}
				<Card>
					<CardHeader>
						<CardTitle>About Connected Accounts</CardTitle>
						<CardDescription>
							Connecting your accounts allows you to:
						</CardDescription>
					</CardHeader>
					<CardContent>
						<ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
							<li>Publish videos directly to TikTok, YouTube, and Instagram</li>
							<li>Schedule posts across multiple platforms</li>
							<li>Track engagement metrics (coming soon)</li>
							<li>Manage all your content from one place</li>
						</ul>
					</CardContent>
				</Card>

				{/* Platform Setup Requirements */}
				<Card>
					<CardHeader>
						<CardTitle>Platform Requirements</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex items-center gap-3">
							<YoutubeIcon />
							<div>
								<p className="font-medium flex items-center gap-2">YouTube</p>
								<p className="text-sm text-muted-foreground">
									Requires a YouTube channel. Videos can be up to 256GB.
								</p>
							</div>
						</div>
						<div className="flex items-center gap-3">
							<Music2Icon />
							<div>
								<p className="font-medium flex items-center gap-2">TikTok</p>
								<p className="text-sm text-muted-foreground">
									Videos must be vertical (9:16), 3 seconds to 3 minutes, max
									287MB.
								</p>
							</div>
						</div>
						<div className="flex items-center gap-3">
							<InstagramIcon />
							<div>
								<p className="font-medium flex items-center gap-2">Instagram</p>
								<p className="text-sm text-muted-foreground">
									Requires Instagram Business Account connected to a Facebook
									Page.
								</p>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Client Component for Account Management */}
				{loading ? (
					<Card>
						<CardContent className="py-12 text-center">
							<RefreshCwIcon className="h-8 w-8 animate-spin mx-auto mb-4" />
							<p className="text-muted-foreground">Loading your accounts...</p>
						</CardContent>
					</Card>
				) : (
					<SocialMediaAccountsClient
						accounts={accounts}
						onAccountUpdate={loadAccounts}
					/>
				)}

				{/* Privacy & Security Info */}
				<Card className="border-blue-400 bg-blue-500">
					<CardHeader>
						<CardTitle className="text-white">
							<div className="flex gap-2 items-center">
								<LockIcon className="w-4 h-4" />
								<span>Privacy & Security</span>
							</div>
						</CardTitle>
					</CardHeader>
					<CardContent className="text-sm text-white space-y-2">
						<p>
							• Your credentials are encrypted and stored securely in our
							database.
						</p>
						<p>
							• We only request permissions necessary for publishing content.
						</p>
						<p>• You can disconnect any account at any time.</p>
						<p>• Tokens are automatically refreshed to maintain connection.</p>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
