import { FeatureSection } from "./section/feature_section.landing";
import { HeroSection } from "./section/hero_section.landing";
import PricingSection from "./section/pricing_section.landing";

export default async function LandingPage() {
	return (
		<div className="">
			<HeroSection />
			<FeatureSection />
			<PricingSection />
		</div>
	);
}
