import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import { ImageToVideoGenerator } from "@/views/ai_generate/image_to_video/components/image-to-video-generator";
import { VideoGenerationErrorBoundary } from "./components/video-error-boundary";
import { BackgroundRippleEffect } from "@/components/ui/background-ripple-effect";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";

export default async function ImageToVideoPage() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	return (
		<div className="">
			{/* Header */}
			<div className="container mx-auto relative flex w-full flex-col items-start justify-start overflow-hidden">
				<BackgroundRippleEffect />
				<div className=" w-full mx-auto">
					<div className="py-20">
						<div className="flex justify-center text-center pb-8">
							<HoverBorderGradient
								containerClassName="rounded-full"
								as="button"
								className="dark:bg-black bg-white text-black dark:text-white flex items-center space-x-2">
								{/* <AceternityLogo /> */}
								<span>Image to Video - AI Generator</span>
							</HoverBorderGradient>
						</div>
						<h2 className="relative z-10 mx-auto max-w-7xl  text-center text-2xl font-bold text-neutral-800 md:text-4xl lg:text-7xl dark:text-neutral-100">
							Transform Images into Dynamic Videos with AI-Powered Generation
						</h2>
						<p className="relative z-10 mx-auto mt-4 max-w-3xl text-center text-neutral-800 dark:text-neutral-500">
							Effortlessly convert your images into captivating videos using our
							AI-driven image-to-video generator. Perfect for creators,
							marketers, and storytellers looking to bring their visuals to
							life.
						</p>
					</div>
				</div>
			</div>

			{/* Main Content */}
			<div className="container mx-auto px-4 py-8">
				<VideoGenerationErrorBoundary>
					<ImageToVideoGenerator />
				</VideoGenerationErrorBoundary>
			</div>
		</div>
	);
}
