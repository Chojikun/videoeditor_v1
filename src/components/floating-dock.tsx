"use client";

import React from "react";
import { FloatingDock as Dock } from "@/components/ui/floating-dock";
import {
	IconBrandGithub,
	IconBrandX,
	IconExchange,
	IconHome,
	IconNewSection,
	IconTerminal2,
} from "@tabler/icons-react";
import { AppRouting } from "@/constanta/app_routing";

export function FloatingDock() {
	const links = [
		{
			title: "Agen AI Storytelling",
			icon: (
				<IconHome className="h-full w-full text-neutral-500 dark:text-neutral-300" />
			),
			href: AppRouting.AI_GENERATE.STORYTELLING,
		},

		{
			title: "Text to Image",
			icon: (
				<IconTerminal2 className="h-full w-full text-neutral-500 dark:text-neutral-300" />
			),
			href: AppRouting.AI_GENERATE.TEXT_TO_IMAGE,
		},
		{
			title: "Text to Video",
			icon: (
				<IconNewSection className="h-full w-full text-neutral-500 dark:text-neutral-300" />
			),
			href: AppRouting.AI_GENERATE.TEXT_TO_VIDEO,
		},
		{
			title: "Image to Video",
			icon: (
				<img
					src="https://assets.aceternity.com/logo-dark.png"
					width={20}
					height={20}
					alt="Aceternity Logo"
				/>
			),
			href: AppRouting.AI_GENERATE.IMAGE_TO_VIDEO,
		},
		{
			title: "Video Story Creator",
			icon: (
				<IconExchange className="h-full w-full text-neutral-500 dark:text-neutral-300" />
			),
			href: AppRouting.AI_GENERATE.VIDEO_STORY_CREATION,
		},

		// {
		// 	title: "Twitter",
		// 	icon: (
		// 		<IconBrandX className="h-full w-full text-neutral-500 dark:text-neutral-300" />
		// 	),
		// 	href: "#",
		// },
		// {
		// 	title: "GitHub",
		// 	icon: (
		// 		<IconBrandGithub className="h-full w-full text-neutral-500 dark:text-neutral-300" />
		// 	),
		// 	href: "#",
		// },
	];
	return (
		<div className="fixed bottom-4 md:bottom-4 left-1/2 transform -translate-x-1/2 z-50">
			<Dock
				mobileClassName="translate-y-20" // only for demo, remove for production
				items={links}
			/>
		</div>
	);
}
