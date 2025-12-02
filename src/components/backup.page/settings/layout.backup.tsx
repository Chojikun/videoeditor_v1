import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";
import { ClerkProvider, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { HeaderAuthButtons } from "@/components/auth-buttons";
import "../globals.css";
import { FloatingDock } from "@/components/floating-dock";
import Footer from "@/components/organisms/footer";
import Navigation from "@/components/organisms/navigation";
import NextTopLoader from "nextjs-toploader";
import {
	User,
	Share2,
	Settings,
	CreditCard,
	ClockAlertIcon,
	ListVideoIcon,
	HomeIcon,
	LayoutGridIcon,
} from "lucide-react";

const poppins = Poppins({
	variable: "--font-poppins",
	subsets: ["latin"],
	weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
	title: "Video Editor",
	description: "A modern video editing application built with Next.js",
};

const SettingsSidebar = [
	{
		group: "General",
		sub: [
			{ name: "Home", href: "/settings", icon: LayoutGridIcon },
			// {
			// 	name: "Subscription",
			// 	href: "/settings/subscription",
			// 	icon: CreditCard,
			// },
			{ name: "Social Media", href: "/settings/social-media", icon: Share2 },
		],
	},
	{
		group: "Social & Content",
		sub: [
			{ name: "Video List", href: "/settings/video-list", icon: ListVideoIcon },
			{ name: "Image List", href: "/settings/image-list", icon: ListVideoIcon },
			{
				name: "Schedule Upload",
				href: "/settings/schedule-upload",
				icon: ClockAlertIcon,
			},
		],
	},
];

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<ClerkProvider
			appearance={{
				baseTheme: dark,
				elements: {
					modalContent: "bg-background border border-border",
					modalCloseButton: "text-foreground hover:text-foreground/80",
					card: "bg-background border border-border shadow-lg",
					headerTitle: "text-foreground",
					headerSubtitle: "text-muted-foreground",
					formButtonPrimary:
						"bg-primary text-primary-foreground hover:bg-primary/90",
					formFieldInput: "bg-input border-border text-foreground",
					footerActionText: "text-muted-foreground",
					footerActionLink: "text-primary hover:text-primary/90",
					identityPreviewText: "text-foreground",
					identityPreviewEditButton: "text-primary hover:text-primary/90",
				},
			}}>
			<div className="dark">
				<div className="flex gap-6 max-w-7xl mx-auto py-10 px-4">
					{/* Sidebar */}
					<div className="w-1/3">
						<div className="border border-white/30 rounded-lg p-4 bg-white/5 backdrop-blur-sm space-y-4">
							{SettingsSidebar.map((item) => (
								<>
									<h3 className="text-lg font-semibold text-white mb-4">
										{item.group}
									</h3>
									<div className="flex flex-col space-y-2">
										{item.sub.map((subItem) => (
											<Link
												href={subItem.href}
												className="flex items-center gap-3 p-3 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-all duration-200 group">
												<subItem.icon className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
												<span className="font-medium">{subItem.name}</span>
											</Link>
										))}
									</div>
								</>
							))}
						</div>
					</div>
					{/* Main Content */}
					<div className="w-full">{children}</div>
				</div>
			</div>
		</ClerkProvider>
	);
}
