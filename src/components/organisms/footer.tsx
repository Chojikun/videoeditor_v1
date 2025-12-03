import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
	Instagram,
	Youtube,
	Twitter,
	Github,
	Mail,
	MessageCircle,
} from "lucide-react";

const navigation = {
	product: [
		{ name: "Features", href: "/features" },
		{ name: "Pricing", href: "/pricing" },
		{ name: "Resources", href: "/resources" },
		{ name: "Updates", href: "/updates" },
	],
	support: [
		{ name: "Help Center", href: "/help" },
		{ name: "Documentation", href: "/docs" },
		{ name: "Contact", href: "/contact" },
		{ name: "Status", href: "/status" },
	],
	company: [
		{ name: "About", href: "/about" },
		{ name: "Blog", href: "/blog" },
		{ name: "Careers", href: "/careers" },
		{ name: "Partners", href: "/partners" },
	],
	legal: [
		{ name: "Privacy", href: "/privacy" },
		{ name: "Terms", href: "/terms" },
		{ name: "License", href: "/license" },
	],
	social: [
		{
			name: "Instagram",
			href: "https://instagram.com",
			icon: Instagram,
		},
		{
			name: "Twitter",
			href: "https://twitter.com",
			icon: Twitter,
		},
		{
			name: "YouTube",
			href: "https://youtube.com",
			icon: Youtube,
		},
		{
			name: "GitHub",
			href: "https://github.com",
			icon: Github,
		},
	],
};

export default function Footer() {
	return (
		<footer className="bg-background border-t">
			<div className="w-full">
				<div className="xl:grid xl:grid-cols-5 xl:gap-8 py-8 md:py-16 px-4 md:px-24">
					<div className="space-y-8 xl:col-span-2">
						<div>
							<Link href="/" className="text-2xl font-bold">
								Video Editor
							</Link>
							<p className="mt-2 text-sm text-muted-foreground max-w-xs">
								Transform your ideas into stunning videos with AI-powered tools
								and streamlined editing.
							</p>
						</div>
						<div className="flex space-x-5">
							{navigation.social.map((item) => (
								<Link
									key={item.name}
									href={item.href}
									className="text-muted-foreground hover:text-primary transition-colors">
									<span className="sr-only">{item.name}</span>
									<item.icon className="h-5 w-5" />
								</Link>
							))}
						</div>
					</div>

					<div className="mt-16 grid grid-cols-2 gap-8 xl:col-span-3 xl:mt-0">
						<div className="md:grid md:grid-cols-2 md:gap-8">
							<div>
								<h3 className="text-sm font-semibold">Product</h3>
								<ul className="mt-4 space-y-3">
									{navigation.product.map((item) => (
										<li key={item.name}>
											<Link
												href={item.href}
												className="text-sm text-muted-foreground hover:text-primary transition-colors">
												{item.name}
											</Link>
										</li>
									))}
								</ul>
							</div>
							<div className="mt-10 md:mt-0">
								<h3 className="text-sm font-semibold">Support</h3>
								<ul className="mt-4 space-y-3">
									{navigation.support.map((item) => (
										<li key={item.name}>
											<Link
												href={item.href}
												className="text-sm text-muted-foreground hover:text-primary transition-colors">
												{item.name}
											</Link>
										</li>
									))}
								</ul>
							</div>
						</div>
						<div className="md:grid md:grid-cols-2 md:gap-8">
							<div>
								<h3 className="text-sm font-semibold">Company</h3>
								<ul className="mt-4 space-y-3">
									{navigation.company.map((item) => (
										<li key={item.name}>
											<Link
												href={item.href}
												className="text-sm text-muted-foreground hover:text-primary transition-colors">
												{item.name}
											</Link>
										</li>
									))}
								</ul>
							</div>
							<div className="mt-10 md:mt-0">
								<h3 className="text-sm font-semibold">Legal</h3>
								<ul className="mt-4 space-y-3">
									{navigation.legal.map((item) => (
										<li key={item.name}>
											<Link
												href={item.href}
												className="text-sm text-muted-foreground hover:text-primary transition-colors">
												{item.name}
											</Link>
										</li>
									))}
								</ul>
							</div>
						</div>
					</div>
				</div>

				<div className="mt-12 py-4 border-t px-24">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
						<p className="text-xs text-muted-foreground">
							© {new Date().getFullYear()} Video Editor. All rights reserved.
						</p>
						<div className="flex gap-4 md:justify-end">
							<Button variant="ghost" size="sm">
								<Mail className="w-4 h-4 mr-2" />
								Contact Sales
							</Button>
							<Button variant="ghost" size="sm">
								<MessageCircle className="w-4 h-4 mr-2" />
								Live Chat
							</Button>
						</div>
					</div>
				</div>
			</div>
		</footer>
	);
}
