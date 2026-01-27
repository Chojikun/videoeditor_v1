"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { HomeIcon } from "lucide-react";
import { AppRouting } from "@/constanta/app_routing";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useCredits } from "@/hooks/use-credits";
import { getPlanName, Plan } from "@/lib/billing-constants";

export default function AppNavigation() {
	const { credits, isLoading, plan } = useCredits();
	return (
		<>
			<header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 right-0 z-50">
				<div className="flex h-16 items-center justify-between px-4">
					<div className="flex text-nowrap items-center space-x-6">
						<SidebarTrigger />
					</div>
					<div className="flex justify-end items-center gap-4">
						<div className="hidden xl:flex">
							<Link
								href={AppRouting.HOME}
								className="mt-1 bg-background hover:bg-accent/80 text-sm text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-md border border-border hover:border-border transition-colors flex items-center gap-2">
								Back to Home
							</Link>
						</div>
						<div className="flex items-center gap-2">
							{isLoading ? (
								"..."
							) : (
								<div className="flex flex-col items-end">
									<div className="flex text-xs gap-0.5">
										<span>Credit:</span>
										<span className="font-semibold">{credits}</span>
									</div>
									<div className="flex text-xs gap-0.5">
										<span>{getPlanName(plan as Plan)}</span>
									</div>
								</div>
							)}
							<UserButton
								afterSignOutUrl="/"
								appearance={{
									elements: {
										avatarBox: "h-8 w-8",
									},
								}}
							/>
						</div>
					</div>
				</div>
			</header>
		</>
	);
}
