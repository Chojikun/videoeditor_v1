import { Button } from "@/components/ui/button";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import {
	TextHoverEffect as ATextHoverEffect,
	TextHoverEffect as BTextHoverEffect,
} from "@/components/ui/text-hover-effect";
import { BookOpenIcon, ImageIcon, SparklesIcon, FilmIcon } from "lucide-react";
import Link from "next/link";

const HeroSection = () => {
	return (
		<div className="flex flex-col items-center justify-center">
			<div className="flex items-center justify-center gap-4 my-8 w-full h-[calc(100vh-20rem)]">
				<div className="w-full flex items-center justify-center text-white">
					<ATextHoverEffect text="VIDEO" />
				</div>
				<div className="text-2xl font-light border-2 border-slate-300/20 transform rotate-15 select-none h-[30vh]"></div>
				<div className="w-full flex items-center justify-center">
					<BTextHoverEffect text="PHOTO" />
				</div>
			</div>
			<div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3 py-8">
				<Link href="/storytelling">
					<Button
						size="lg"
						className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg hover:shadow-emerald-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group">
						<BookOpenIcon className="h-4 w-4 animate-pulse" />
						+ AI Generate Storytelling
						<div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-emerald-400/20 via-teal-400/20 to-emerald-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
					</Button>
				</Link>
				<Link href="/text-to-image">
					<Button
						size="lg"
						className="gap-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white shadow-lg hover:shadow-pink-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group">
						<ImageIcon className="h-4 w-4 animate-pulse" />
						+ Text to Image
						<div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-pink-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
					</Button>
				</Link>
				<Link href="/generate">
					<Button
						size="lg"
						className="gap-2 bg-violet-600 hover:bg-violet-700 text-white shadow-lg hover:shadow-violet-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group">
						<SparklesIcon className="h-4 w-4 animate-pulse" />
						+ Generate AI Text to Video
						<div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-violet-400/20 via-purple-400/20 to-violet-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
					</Button>
				</Link>
				<Link href="/gen-image-to-video">
					<Button
						size="lg"
						className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-blue-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group">
						<ImageIcon className="h-4 w-4 animate-pulse" />
						+ Generate AI Image to Video
						<div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-blue-400/20 via-sky-400/20 to-blue-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
					</Button>
				</Link>
				<Link href="/create-video-story">
					<Button
						size="lg"
						className="gap-2 bg-orange-600 hover:bg-orange-700 text-white shadow-lg hover:shadow-orange-500/25 transition-all duration-200 hover:scale-105 relative overflow-hidden group">
						<FilmIcon className="h-4 w-4 animate-pulse" />
						+ Create Video Story
						<div className="absolute inset-0 -top-2 -bottom-2 bg-gradient-to-r from-orange-400/20 via-amber-400/20 to-orange-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
					</Button>
				</Link>
			</div>
			<div className="flex flex-col overflow-hidden">
				<ContainerScroll
					titleComponent={
						<>
							<h1 className="text-4xl font-semibold text-black dark:text-white">
								Make your own moves with AI
								<br />
								<span className="text-4xl md:text-[6rem] font-bold mt-1 leading-none">
									Effortlessly
								</span>
							</h1>
						</>
					}>
					<img
						src={`/linear.webp`}
						alt="hero"
						height={720}
						width={1400}
						className="mx-auto rounded-2xl object-cover h-full object-left-top"
						draggable={false}
					/>
				</ContainerScroll>
			</div>
		</div>
	);
};

export default HeroSection;
