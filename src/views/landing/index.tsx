import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { FeatureSection } from "./section/feature_section.landing";
import { HeroSection } from "./section/hero_section.landing";
import PricingSection from "./section/pricing_section.landing";

export default async function LandingPage() {
	const { userId } = await auth();

	// const [slideText, setSlideText] = useState<string>("");

	if (!userId) {
		redirect("/sign-in");
	}

	// Connect to database
	await db();

	// Fetch all user videos using Mongoose
	const userVideos = await Video.find({ userId })
		.sort({ updatedAt: -1 }) // Sort by updatedAt descending
		.lean() // Convert to plain JavaScript objects for better performance
		.exec();

	return (
		<div className="">
			{/* Quick Navigation */}
			{/* <div className="flex items-center gap-3">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="default"
                            className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg">
                            <UploadIcon className="h-4 w-4" />
                            Upload
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        <DropdownMenuItem asChild>
                            <ImageUploadForm
                                triggerButton={
                                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                                        <ImageIcon className="h-4 w-4" />
                                        Image
                                    </button>
                                }
                            />
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <VideoUploadForm
                                triggerButton={
                                    <button className="cursor-pointer w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent rounded-sm">
                                        <VideoIcon className="h-4 w-4" />
                                        Video
                                    </button>
                                }
                            />
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="gap-2">
                            <ListIcon className="h-4 w-4" />
                            Lists
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        <DropdownMenuItem asChild>
                            <Link
                                href="/image-lists"
                                className="cursor-pointer w-full flex items-center gap-2">
                                <ImageIcon className="h-4 w-4" />
                                Image Lists
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link
                                href="/video-lists"
                                className="cursor-pointer w-full flex items-center gap-2">
                                <VideoIcon className="h-4 w-4" />
                                Video Lists
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link
                                href="/schedule-upload"
                                className="cursor-pointer w-full flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Schedule Uploads
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <Link href="/pricing">
                    <Button variant="ghost" className="gap-2">
                        View Plans & Pricing
                    </Button>
                </Link>
            </div> */}

			<HeroSection />
			<FeatureSection />
			<PricingSection />
		</div>
	);
}
