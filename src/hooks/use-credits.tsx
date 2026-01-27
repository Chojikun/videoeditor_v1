"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@clerk/nextjs";
import { checkUserCredits } from "@/lib/actions/credit-actions";

/**
 * Custom hook for managing credit display and updates
 * Provides automatic refresh and manual refresh capability
 */
export function useCredits() {
	const { userId } = useAuth();
	const [credits, setCredits] = useState<number>(0);
	const [subscriptionPlan, setSubscriptionPlan] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Fetch credits from server
	const fetchCredits = useCallback(async () => {
		if (!userId) {
			setCredits(0);
			setIsLoading(false);
			return;
		}

		try {
			setIsLoading(true);
			setError(null);
			const result = await checkUserCredits(userId.toString());

			if (result.success && result.data) {
				console.log("✅ Fetched user credits:", userId, result.data);
				setCredits(result.data.remainingCredits);
				setSubscriptionPlan(result.data.subscriptionPlan || null);
			} else {
				setError(result.error || "Failed to fetch credits");
				console.error("Failed to fetch credits:", result.error);
			}
		} catch (err) {
			setError("Failed to fetch credits");
			console.error("Error fetching credits:", err);
		} finally {
			setIsLoading(false);
		}
	}, [userId]);

	// Initial fetch and when userId changes
	useEffect(() => {
		fetchCredits();
	}, [fetchCredits]);

	// Listen for credit update events
	useEffect(() => {
		const handleCreditUpdate = () => {
			console.log("🔄 Credit update event received, refreshing credits...");
			fetchCredits();
		};

		// Listen for custom credit update events
		window.addEventListener("creditsUpdated", handleCreditUpdate);
		window.addEventListener("subscriptionUpdated", handleCreditUpdate);

		return () => {
			window.removeEventListener("creditsUpdated", handleCreditUpdate);
			window.removeEventListener("subscriptionUpdated", handleCreditUpdate);
		};
	}, [fetchCredits]);

	// Refresh credits manually
	const refreshCredits = useCallback(() => {
		fetchCredits();
	}, [fetchCredits]);

	return {
		credits,
		plan: subscriptionPlan,
		isLoading,
		error,
		refreshCredits,
	};
}

/**
 * Helper function to trigger credit refresh across all components
 * Call this after any credit-changing operation
 */
export function triggerCreditRefresh() {
	console.log("🔔 Triggering credit refresh event");
	window.dispatchEvent(new CustomEvent("creditsUpdated"));
}

/**
 * Helper function to trigger refresh after subscription changes
 */
export function triggerSubscriptionRefresh() {
	console.log("🔔 Triggering subscription refresh event");
	window.dispatchEvent(new CustomEvent("subscriptionUpdated"));
}
