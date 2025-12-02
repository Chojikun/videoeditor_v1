"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SocialMediaAccountsPage from "@/views/settings/social_media";
import ImageListsPage from "@/views/settings/image_list";
import ScheduleUploadPage from "@/views/settings/schedule_upload";
import VideoListsPage from "@/views/settings/video_list";
import { SignedIn, SignedOut } from "@clerk/nextjs";

export default function TabsDemo() {
	const tabs = [
		{
			title: "Social Media",
			value: "social_media",
			content: (
				<div className="bg-background p-4 rounded-lg">
					<SocialMediaAccountsPage />
				</div>
			),
		},
		{
			title: "Video Library",
			value: "video_library",
			content: (
				<div className="bg-background p-4 rounded-lg">
					<VideoListsPage />
				</div>
			),
		},
		{
			title: "Image Library",
			value: "image_library",
			content: (
				<div className="bg-background p-4 rounded-lg">
					<ImageListsPage />
				</div>
			),
		},
		{
			title: "Schedule",
			value: "schedule",
			content: (
				<div className="bg-background p-4 rounded-lg">
					<ScheduleUploadPage />
				</div>
			),
		},
		// {
		// 	title: "Random",
		// 	value: "random",
		// 	content: (
		// 		<div className="w-full overflow-hidden relative h-full rounded-2xl p-10 text-xl md:text-4xl font-bold text-white bg-gradient-to-br from-purple-700 to-violet-900">
		// 			<p>Random tab</p>
		// 			<DummyContent />
		// 		</div>
		// 	),
		// },
	];

	return (
		<>
			<SignedIn>
				<div className="min-h-screen [perspective:1000px] relative b flex flex-col max-w-5xl mx-auto w-full  items-start justify-start my-20 md:my-10">
					<Tabs defaultValue="social_media" className="w-full	">
						<TabsList className="mx-auto">
							{tabs.map((tab) => (
								<TabsTrigger
									key={tab.value}
									value={tab.value}
									className="min-w-32">
									{tab.title}
								</TabsTrigger>
							))}
						</TabsList>
						{tabs.map((tab) => (
							<TabsContent
								key={tab.value}
								value={tab.value}
								className="w-full mt-4">
								<div className="bg-white/5 p-2 rounded-xl">{tab.content}</div>
							</TabsContent>
						))}
					</Tabs>
				</div>
			</SignedIn>
			<SignedOut>
				<div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
					<h2 className="text-3xl font-bold mb-4">
						Please Sign In to Access Settings
					</h2>
					<p className="text-muted-foreground max-w-md">
						You need to be signed in to view and modify your settings. Click the
						button below to sign in or create an account.
					</p>
				</div>
			</SignedOut>
		</>
	);
}
