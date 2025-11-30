import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeftIcon, ImageIcon, HomeIcon } from "lucide-react";
import { TextToImageClient } from "@/views/ai_generate/text_to_image/components/text-to-image-client";
import { BackgroundRippleEffect } from "@/components/ui/background-ripple-effect";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";

export default async function TextToImagePage() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	return (
		<div>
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
								<span>Text to Image - AI Generator</span>
							</HoverBorderGradient>
						</div>
						<h2 className="relative z-10 mx-auto max-w-6xl  text-center text-2xl font-bold text-neutral-800 md:text-4xl lg:text-7xl dark:text-neutral-100">
							Create Stunning Images with AI-Powered Text to Image Generation
						</h2>
						<p className="relative z-10 mx-auto mt-4 max-w-3xl text-center text-neutral-800 dark:text-neutral-500">
							Transform your ideas into captivating images with our AI-driven
							text to image generator. Perfect for creators, marketers, and
							storytellers looking to bring their visions to life.
						</p>
					</div>
				</div>
			</div>
			<div className="container mx-auto p-6 max-w-8xl">
				<TextToImageClient />
			</div>
		</div>
	);
}
