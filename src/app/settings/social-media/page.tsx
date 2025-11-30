import { getSocialMediaAccounts } from "@/lib/actions/social-media-auth";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CardDescription,
} from "@/components/ui/card";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { ProtectedRoute } from "@/components/billing/protected-route";
import { SocialMediaAccountsClient } from "@/views/social_media/components/social-media-accounts-client";
import { Separator } from "@/components/ui/separator";
import { AppRouting } from "@/constanta/app_routing";
import { InstagramIcon, LockIcon, Music2Icon, YoutubeIcon } from "lucide-react";

export default async function SocialMediaAccountsPage({
	searchParams,
}: {
	searchParams: Promise<{
		success?: string;
		error?: string;
		platform?: string;
	}>;
}) {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	// Await searchParams in Next.js 15
	const params = await searchParams;

	// Fetch connected accounts
	const accountsResult = await getSocialMediaAccounts();

	return (
		<ProtectedRoute
			route={AppRouting.SETTINGS.SOCIAL_MEDIA}
			featureName="Social Media Publishing"
			featureDescription="Connect and publish to TikTok, YouTube, and Instagram directly from the video editor. Available on Pro plan only.">
			<div className="container mx-auto">
				<div className="space-y-8">
					{/* Header */}
					<div>
						<h1 className="text-3xl font-bold">Social Media Accounts</h1>
						<p className="text-muted-foreground mt-2">
							Connect your social media accounts to publish content directly
							from the video editor.
						</p>
					</div>
					<Separator />

					{/* Success/Error Messages */}
					{params.success && (
						<Card className="border-green-200 bg-green-50">
							<CardContent className="pt-6">
								<p className="text-green-800 font-medium">
									✅ Successfully connected your {params.platform} account!
								</p>
							</CardContent>
						</Card>
					)}

					{params.error && (
						<Card className="border-red-200 bg-red-50">
							<CardContent className="pt-6">
								<p className="text-red-800 font-medium">
									❌ Error: {decodeURIComponent(params.error)}
								</p>
							</CardContent>
						</Card>
					)}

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
								<li>
									Publish videos directly to TikTok, YouTube, and Instagram
								</li>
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
									<p className="font-medium flex items-center gap-2">
										Instagram
									</p>
									<p className="text-sm text-muted-foreground">
										Requires Instagram Business Account connected to a Facebook
										Page.
									</p>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Client Component for Account Management */}
					<SocialMediaAccountsClient
						accounts={accountsResult.success ? accountsResult.data : []}
					/>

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
							<p>
								• Tokens are automatically refreshed to maintain connection.
							</p>
						</CardContent>
					</Card>
				</div>
			</div>
		</ProtectedRoute>
	);
}
