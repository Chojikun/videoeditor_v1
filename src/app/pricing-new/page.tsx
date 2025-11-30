import { auth } from "@clerk/nextjs/server";
import PricingSection from "@/views/landing/section/pricing_section.landing";

export const metadata = {
	title: "Pricing - Video Editor",
	description: "Choose the perfect plan for your video creation needs.",
};

export default async function PricingPage() {
	const { userId } = await auth();

	return (
		<div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
			<div className="container mx-auto px-4">
				<div className="max-w-5xl mx-auto">
					<PricingSection />
				</div>
			</div>
		</div>
	);
}
