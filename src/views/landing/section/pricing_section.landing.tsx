"use client";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Check, Sparkles, Zap, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const plans = [
	{
		name: "Free",
		description: "Perfect for getting started",
		price: "$0",
		priceDetail: "per month",
		icon: <Sparkles className="w-5 h-5" />,
		features: [
			"20 AI credits/month",
			"AI generated storytelling",
			"Basic video editor",
			"3 video lists maximum",
		],
	},
	{
		name: "Basic",
		description: "Most popular for creators",
		price: "$40",
		priceDetail: "per month",
		icon: <Zap className="w-5 h-5" />,
		badge: "Popular",
		features: [
			"400 AI credits/month",
			"AI generated storytelling",
			"AI video generation",
			"Upload custom videos",
			"Social media scheduling",
			"Priority support",
		],
	},
	{
		name: "Pro",
		description: "For professional creators",
		price: "$120",
		priceDetail: "per month",
		icon: <Star className="w-5 h-5" />,
		badge: "Best Value",
		features: [
			"1000 AI credits/month",
			"All Basic features",
			"Advanced video editor",
			"Custom branding",
			"API access",
			"24/7 premium support",
		],
	},
];

export default function PricingSection() {
	return (
		<section className="py-12 px-24 space-y-12">
			<div className="text-center space-y-4">
				<h2 className="text-3xl font-bold">Simple, Transparent Pricing</h2>
				<p className="text-muted-foreground text-lg max-w-2xl mx-auto">
					Choose the plan that best fits your needs. All plans include core
					features with options to unlock more capabilities.
				</p>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
				{plans.map((plan) => (
					<Card key={plan.name} className="relative flex flex-col">
						{plan.badge && (
							<div className="absolute -top-3 left-1/2 -translate-x-1/2">
								<Badge variant="default">{plan.badge}</Badge>
							</div>
						)}

						<CardHeader>
							<div className="flex items-center gap-2 mb-2">
								<div className="p-2 bg-primary/10 rounded-lg text-primary">
									{plan.icon}
								</div>
								<CardTitle className="text-2xl">{plan.name}</CardTitle>
							</div>
							<CardDescription className="min-h-[40px]">
								{plan.description}
							</CardDescription>

							<div className="mt-4">
								<div className="flex items-baseline gap-1">
									<span className="text-4xl font-bold">{plan.price}</span>
									<span className="text-muted-foreground">
										/{plan.priceDetail}
									</span>
								</div>
							</div>
						</CardHeader>

						<CardContent className="flex-1">
							<Separator className="mb-4" />
							<ul className="space-y-2">
								{plan.features.map((feature, i) => (
									<li key={i} className="flex items-start gap-2">
										<Check className="w-5 h-5 shrink-0 mt-0.5 text-primary" />
										<span>{feature}</span>
									</li>
								))}
							</ul>
						</CardContent>

						<CardFooter>
							<Button
								className="w-full"
								variant={plan.badge ? "default" : "outline"}>
								Get Started
							</Button>
						</CardFooter>
					</Card>
				))}
			</div>

			<div className="text-center space-y-4 max-w-2xl mx-auto">
				<h3 className="text-2xl font-bold">Still have questions?</h3>
				<p className="text-muted-foreground">
					Contact our support team and we'll help you find the perfect plan for
					your needs.
				</p>
				<Button variant="outline" size="lg">
					Contact Support
				</Button>
			</div>
		</section>
	);
}
