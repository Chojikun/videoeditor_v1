import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { TikTokCredentialsForm } from "@/views/social_media/components/tiktok-credentials-form";
import Link from "next/link";
import { AppRouting } from "@/constanta/app_routing";
import { ArrowLeft } from "lucide-react";

export default async function TikTokConnectPage() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	return (
		<div className="max-w-5xl mx-auto py-8">
			<div className="">
				<Link href={AppRouting.DASHBOARD.SOCIAL_MEDIA}>
					<div className="border-2 rounded-md px-4 py-2 mb-6 inline-block text-sm cursor-pointer">
						<ArrowLeft className="inline-block mr-2" size={16} />
						Back to Settings
					</div>
				</Link>
			</div>
			<div className="bg-white/5 p-2 rounded-lg">
				<div className="mx-auto space-y-6 bg-black p-4 rounded-lg ">
					{/* Header */}
					<div>
						<h1 className="text-3xl font-bold flex items-center gap-3">
							<span>🎵</span> Connect TikTok Account
						</h1>
						<p className="text-muted-foreground mt-2">
							Enter your TikTok OAuth credentials to connect your account.
						</p>
					</div>

					{/* Instructions Card */}
					<Card>
						<CardHeader>
							<CardTitle>How to Get Your TikTok Credentials</CardTitle>
							<CardDescription>
								Follow these steps to obtain your OAuth credentials
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<p className="font-medium">
									1. Create a TikTok Developer Account
								</p>
								<p className="text-sm text-muted-foreground ml-4">
									Visit{" "}
									<a
										href="https://developers.tiktok.com"
										target="_blank"
										rel="noopener noreferrer"
										className="text-blue-600 hover:underline">
										TikTok for Developers
									</a>{" "}
									and register your application.
								</p>
							</div>

							<div className="space-y-2">
								<p className="font-medium">2. Get Your Client Key and Secret</p>
								<p className="text-sm text-muted-foreground ml-4">
									From your TikTok app dashboard, copy your Client Key and
									Client Secret.
								</p>
							</div>

							<div className="space-y-2">
								<p className="font-medium">3. Generate OAuth Tokens</p>
								<p className="text-sm text-muted-foreground ml-4">
									Complete the OAuth flow to obtain your Access Token, Refresh
									Token, and Open ID.
								</p>
							</div>

							<div className="border-l-4 border-yellow-500 bg-yellow-50 p-4 rounded">
								<p className="text-sm text-yellow-800">
									<strong>⚠️ Important:</strong> Keep your credentials secure
									and never share them publicly. These credentials give access
									to your TikTok account.
								</p>
							</div>
						</CardContent>
					</Card>

					{/* Credentials Form */}
					<TikTokCredentialsForm />
				</div>
			</div>
		</div>
	);
}
