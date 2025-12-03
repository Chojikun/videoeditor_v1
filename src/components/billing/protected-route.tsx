/**
 * Protected Route Component
 *
 * Wrapper component for protecting entire pages/routes based on feature access.
 * Shows upgrade prompt if user doesn't have access.
 */

import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LockedFeatureBanner, UpgradePromptCard } from "./locked-feature";
import { checkRouteAccessWithDetails } from "@/lib/feature-access";
import { PLANS, type Feature } from "@/lib/billing-constants";
import { TextHoverEffect } from "../ui/text-hover-effect";
import { EncryptedText } from "../ui/encrypted-text";

interface ProtectedRouteProps {
	route: string;
	children: React.ReactNode;
	redirectOnDenied?: boolean;
	redirectPath?: string;
	featureName?: string;
	featureDescription?: string;
}

/**
 * Protected Route Server Component
 *
 * Use this to wrap entire pages that require specific feature access.
 * Will show upgrade prompt if access is denied.
 *
 * @example
 * ```tsx
 * export default async function VideoGenerationPage() {
 *   return (
 *     <ProtectedRoute
 *       route="/generate"
 *       featureName="AI Video Generation"
 *       featureDescription="Generate videos from text using AI"
 *     >
 *       <VideoGenerationContent />
 *     </ProtectedRoute>
 *   );
 * }
 * ```
 */
export async function ProtectedRoute({
	route,
	children,
	redirectOnDenied = false,
	redirectPath = "/pricing",
	featureName,
	featureDescription,
}: ProtectedRouteProps) {
	const accessResult = await checkRouteAccessWithDetails(route);

	// console.log("ProtectedRoute accessResult:", accessResult);

	// If user has access, render the children
	if (accessResult.hasAccess) {
		return <>{children}</>;
	}

	// If configured to redirect, do so
	if (redirectOnDenied) {
		redirect(redirectPath);
	}

	// Otherwise, show upgrade prompt
	return (
		<div className="container mx-auto p-6">
			<div className="space-y-6">
				{/* Page Header */}
				<div className="text-center space-y-2">
					<h1 className="text-3xl font-bold tracking-tight">
						{featureName || "Premium Feature"}
					</h1>
					<p className="text-muted-foreground">
						<EncryptedText
							text={featureDescription || "Unlock premium features now!"}
							encryptedClassName="text-neutral-500"
							revealedClassName=""
							revealDelayMs={30}
						/>
					</p>
				</div>

				{/* Access Denied Banner */}
				{/* <LockedFeatureBanner
					featureName={featureName || "This Feature"}
					requiredPlan={accessResult.requiredPlan || PLANS.BASIC}
					currentPlan={accessResult.currentPlan}
					description={accessResult.message}
				/> */}

				{/* Upgrade Prompt */}
				<div className="flex w-full items-center pt-5">
					<UpgradePromptCard
						currentPlan={accessResult.currentPlan}
						recommendedPlan={accessResult.requiredPlan || PLANS.BASIC}
						reason={`Upgrade to unlock ${
							featureName || "this feature"
						} and more.`}
					/>
					<div className="flex w-full h-full flex-col items-center">
						<div className="flex w-full h-full items-center justify-center uppercase">
							<TextHoverEffect text={featureName || "CREATIVE"} />
						</div>
						{/* <div className="px-4">
							<EncryptedText
								text={featureDescription || "Unlock premium features now!"}
								encryptedClassName="text-neutral-500"
								revealedClassName="dark:text-white text-black text-xl"
								revealDelayMs={50}
							/>
						</div> */}
					</div>
				</div>

				{/* Feature Preview (optional) */}
				<Card className="opacity-80">
					<CardHeader>
						<CardTitle>Feature Preview</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4 blur-xs select-none pointer-events-none">
							{children}
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

/**
 * Protected Feature Section
 *
 * Wrapper for sections within a page that require specific feature access.
 * Shows inline upgrade prompt if access is denied.
 *
 * @example
 * ```tsx
 * <ProtectedFeatureSection
 *   feature={FEATURES.AI_VIDEO_GEN}
 *   featureName="AI Video Generation"
 * >
 *   <VideoGenerationForm />
 * </ProtectedFeatureSection>
 * ```
 */
interface ProtectedFeatureSectionProps {
	feature: Feature;
	featureName: string;
	children: React.ReactNode;
	showPreview?: boolean;
}

export async function ProtectedFeatureSection({
	feature,
	featureName,
	children,
	showPreview = false,
}: ProtectedFeatureSectionProps) {
	const { checkFeatureAccessWithDetails } = await import(
		"@/lib/feature-access"
	);
	const accessResult = await checkFeatureAccessWithDetails(feature);

	if (accessResult.hasAccess) {
		return <>{children}</>;
	}

	return (
		<div className="space-y-4">
			<LockedFeatureBanner
				featureName={featureName}
				requiredPlan={accessResult.requiredPlan || PLANS.BASIC}
				currentPlan={accessResult.currentPlan}
				description={accessResult.message}
			/>
			{showPreview && (
				<div className="opacity-50 blur-sm select-none pointer-events-none">
					{children}
				</div>
			)}
		</div>
	);
}
