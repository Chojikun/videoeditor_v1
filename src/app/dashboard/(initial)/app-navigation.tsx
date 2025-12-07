"use client";

import { UserButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { HomeIcon } from "lucide-react";
import { AppRouting } from "@/constanta/app_routing";
import { useEffect, useState } from "react";
import { checkUserCredits } from "@/lib/actions/credit-actions";
import { SidebarTrigger } from "@/components/ui/sidebar";

export default function AppNavigation() {
	const { userId } = useAuth();

	const [credit, setCredit] = useState<number>(0);
	const [creditStatus, setCreditStatus] = useState<any>(null);

	useEffect(() => {
		// Only check credits if userId exists
		if (userId) {
			checkUserCredits(userId.toString()).then((res) => {
				if (res.success && res.data) {
					setCredit(res.data.remainingCredits);
				}
			});
		}
	}, [userId]);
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
							<div className="flex text-xs gap-0.5">
								<span>Credit:</span>
								<span>{credit}</span>
							</div>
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
