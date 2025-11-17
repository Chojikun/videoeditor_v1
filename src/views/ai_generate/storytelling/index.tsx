import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SimpleStoryForm } from "@/views/ai_generate/storytelling/components/simple-story-form";
import { BackgroundRippleEffect } from "@/components/ui/background-ripple-effect";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";

export default async function StorytellingPage() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	return (
		<div className="min-h-screen bg-background">
			<div className="">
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
									<span>Storytelling - AI Generator</span>
								</HoverBorderGradient>
							</div>
							<h2 className="relative z-10 mx-auto max-w-6xl  text-center text-2xl font-bold text-neutral-800 md:text-4xl lg:text-7xl dark:text-neutral-100">
								Create Engaging Stories with AI-Powered Storytelling
							</h2>
							<p className="relative z-10 mx-auto mt-4 max-w-3xl text-center text-neutral-800 dark:text-neutral-500">
								Transform your ideas into captivating multi-scene stories with
								our AI-driven story generator. Perfect for creators, marketers,
								and storytellers looking to bring their visions to life.
							</p>
						</div>
					</div>
				</div>

				<SimpleStoryForm />
			</div>
		</div>
	);
}
