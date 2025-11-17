import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";
import { ClerkProvider, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { HeaderAuthButtons } from "@/components/auth-buttons";
import "./globals.css";
import { FloatingDock } from "@/components/floating-dock";
import Footer from "@/components/organisms/footer";
import Navigation from "@/components/organisms/navigation";

const poppins = Poppins({
	variable: "--font-poppins",
	subsets: ["latin"],
	weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
	title: "Video Editor",
	description: "A modern video editing application built with Next.js",
};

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
			<html lang="en" className="dark">
				<body className={`${poppins.variable} antialiased font-sans`}>
					<Navigation />
					<main>
						{children}
						{/* <FloatingDock /> */}
						<Footer />
					</main>
				</body>
			</html>
		</ClerkProvider>
	);
}
