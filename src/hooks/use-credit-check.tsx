"use client";

import { useState, useCallback, useRef } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	ZapIcon,
	AlertTriangleIcon,
	CheckCircleIcon,
	XCircleIcon,
	SparklesIcon,
} from "lucide-react";
import {
	CREDIT_COSTS,
	getOperationDisplayName,
} from "@/constanta/credit-costs";

export type AICategory = keyof typeof CREDIT_COSTS;

interface CreditCheckResult {
	canProceed: boolean;
	remainingCredits: number;
	requiredCredits: number;
	subscriptionPlan: string;
	category: AICategory;
	categoryName: string;
}

interface UseCreditCheckOptions {
	onSuccess?: () => void;
	onCancel?: () => void;
	onInsufficientCredits?: () => void;
}

interface CreditData {
	credits: number;
	plan: string;
	userId?: string;
}

/**
 * Hook to check credits before submit with confirmation modal
 * Shows available credits and credits to be used
 * Supports various AI categories with different credit costs
 */
export function useCreditCheck(
	creditData: CreditData,
	options?: UseCreditCheckOptions,
) {
	const { credits, plan } = creditData;
	const [isOpen, setIsOpen] = useState(false);
	const [isChecking, setIsChecking] = useState(false);
	const [creditInfo, setCreditInfo] = useState<CreditCheckResult | null>(null);
	const [error, setError] = useState<string | null>(null);
	const resolvePromiseRef = useRef<((value: boolean) => void) | null>(null);

	/**
	 * Main function to check credits and display modal
	 * @param category AI category to be used
	 * @param multiplier Multiplier for operations requiring multiple processes (default: 1)
	 * @returns Promise<boolean> - true if user confirms and has sufficient credits
	 */
	const checkCredits = useCallback(
		async (category: AICategory, multiplier: number = 1): Promise<boolean> => {
			if (credits === undefined || credits === null) {
				setError("Loading credit information...");
				return false;
			}

			setIsChecking(true);
			setError(null);

			try {
				const requiredCredits = CREDIT_COSTS[category] * multiplier;
				const canProceed = credits >= requiredCredits;

				const creditCheckResult: CreditCheckResult = {
					canProceed,
					remainingCredits: credits,
					requiredCredits,
					subscriptionPlan: plan || "free_user_plan",
					category,
					categoryName: getOperationDisplayName(category),
				};

				setCreditInfo(creditCheckResult);
				setIsChecking(false);
				setIsOpen(true);

				console.log("🚀 Credit Check Result:", creditCheckResult);

				// Return promise that resolves when user makes a choice
				return new Promise((resolve) => {
					resolvePromiseRef.current = resolve;
				});
			} catch (err) {
				console.error("Error checking credits:", err);
				setError("An error occurred while checking credits");
				setIsChecking(false);
				return false;
			}
		},
		[credits, plan],
	);

	/**
	 * Handle user confirmation
	 */
	const handleConfirm = useCallback(() => {
		if (creditInfo?.canProceed) {
			options?.onSuccess?.();
			resolvePromiseRef.current?.(true);
		} else {
			options?.onInsufficientCredits?.();
			resolvePromiseRef.current?.(false);
		}
		setIsOpen(false);
		resolvePromiseRef.current = null;
		setCreditInfo(null);
	}, [creditInfo, options]);

	/**
	 * Handle cancel
	 */
	const handleCancel = useCallback(() => {
		options?.onCancel?.();
		resolvePromiseRef.current?.(false);
		setIsOpen(false);
		resolvePromiseRef.current = null;
		setCreditInfo(null);
	}, [options]);

	/**
	 * Function to close modal manually
	 */
	const closeModal = useCallback(() => {
		setIsOpen(false);
		setCreditInfo(null);
		setError(null);
		resolvePromiseRef.current = null;
	}, []);

	/**
	 * Function to format plan name
	 */
	const formatPlanName = useCallback((plan: string) => {
		switch (plan) {
			case "free_user_plan":
				return "Free Plan";
			case "basic_plan":
				return "Basic Plan";
			case "growth_plan":
				return "Growth Plan";
			case "pro_plan":
				return "Pro Plan";
			default:
				return "Unknown Plan";
		}
	}, []);

	/**
	 * Modal Component to display credit information
	 */
	const CreditCheckModal = () => {
		if (!creditInfo) return null;

		const {
			canProceed,
			remainingCredits,
			requiredCredits,
			subscriptionPlan,
			categoryName,
		} = creditInfo;

		return (
			<Dialog open={isOpen} onOpenChange={(open) => !open && handleCancel()}>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2">
							{canProceed ? (
								<CheckCircleIcon className="h-5 w-5 text-green-600" />
							) : (
								<XCircleIcon className="h-5 w-5 text-red-600" />
							)}
							Credit Usage Confirmation
						</DialogTitle>
						<DialogDescription>
							Check your credit information before using {categoryName}
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-4 py-4">
						{/* Feature Information */}
						<div className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-100">
							<div className="flex items-center gap-2">
								<SparklesIcon className="h-4 w-4 text-purple-600" />
								<span className="text-sm font-medium text-purple-800">
									Feature:
								</span>
							</div>
							<Badge
								variant="outline"
								className="text-purple-700 border-purple-200 bg-white">
								{categoryName}
							</Badge>
						</div>

						{/* Plan Information */}
						{/* <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
							<div className="flex items-center gap-2">
								<ZapIcon className="h-4 w-4 text-blue-600" />
								<span className="text-sm font-medium">Current Plan:</span>
							</div>
							<Badge
								variant="outline"
								className="text-blue-700 border-blue-200">
								{formatPlanName(subscriptionPlan)}
							</Badge>
						</div> */}

						{/* Credit Information */}
						<div className="space-y-3">
							<div className="flex justify-between items-center">
								<span className="text-sm text-gray-600">
									Available Credits:
								</span>
								<span className="font-semibold text-green-600">
									{remainingCredits.toLocaleString()} credits
								</span>
							</div>

							<div className="flex justify-between items-center">
								<span className="text-sm text-gray-600">Required Credits:</span>
								<span className="font-semibold text-blue-600">
									{requiredCredits.toLocaleString()} credits
								</span>
							</div>

							<div className="border-t pt-2 mt-2">
								<div className="flex justify-between items-center">
									<span className="text-sm text-gray-600">
										Remaining Credits:
									</span>
									<span
										className={`font-semibold ${
											canProceed ? "text-green-600" : "text-red-600"
										}`}>
										{canProceed
											? (remainingCredits - requiredCredits).toLocaleString()
											: remainingCredits.toLocaleString()}{" "}
										credits
									</span>
								</div>
							</div>
						</div>

						{/* Warning for insufficient credits */}
						{!canProceed && (
							<div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
								<AlertTriangleIcon className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
								<div className="space-y-2">
									<p className="text-sm font-medium text-red-800">
										Insufficient credits!
									</p>
									<p className="text-xs text-red-700">
										You need{" "}
										{(requiredCredits - remainingCredits).toLocaleString()}{" "}
										additional credits to use {categoryName}.
									</p>
								</div>
							</div>
						)}

						{/* Success message */}
						{canProceed && (
							<div className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
								<CheckCircleIcon className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
								<div>
									<p className="text-sm font-medium text-green-800">
										Sufficient credits!
									</p>
									<p className="text-xs text-green-700">
										You can proceed to use {categoryName}.
									</p>
								</div>
							</div>
						)}

						{/* Credit cost information */}
						{/* <div className="text-xs text-muted-foreground bg-gray-50 p-3 rounded-lg">
							<strong>Info:</strong> {categoryName} uses {requiredCredits}{" "}
							credits per generation.
							{requiredCredits > CREDIT_COSTS[creditInfo.category] && (
								<span>
									{" "}
									(Base: {CREDIT_COSTS[creditInfo.category]} credits ×{" "}
									{requiredCredits / CREDIT_COSTS[creditInfo.category]})
								</span>
							)}
						</div> */}
					</div>

					<DialogFooter className="flex gap-2">
						<Button variant="outline" onClick={handleCancel} className="flex-1">
							Cancel
						</Button>
						<Button
							onClick={handleConfirm}
							disabled={!canProceed}
							className="flex-1"
							variant={canProceed ? "default" : "destructive"}>
							{canProceed ? "Continue" : "Upgrade Plan"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		);
	};

	return {
		checkCredits,
		closeModal,
		isChecking,
		isOpen,
		error,
		creditInfo,
		CreditCheckModal,
		// Helper to get credit cost for specific category
		getCreditCost: (category: AICategory, multiplier: number = 1) =>
			CREDIT_COSTS[category] * multiplier,
		// Helper to check if user has enough credits without modal
		hasEnoughCredits: (category: AICategory, multiplier: number = 1) =>
			credits !== undefined &&
			credits !== null &&
			credits >= CREDIT_COSTS[category] * multiplier,
	};
}
