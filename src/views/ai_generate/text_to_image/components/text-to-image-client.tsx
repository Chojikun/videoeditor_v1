"use client";

import { useState } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
	ImageIcon,
	DownloadIcon,
	ExternalLinkIcon,
	LoaderIcon,
} from "lucide-react";
import { TextToImageForm } from "@/views/ai_generate/text_to_image/components/text-to-image-form";
import useAlertSwal2 from "@/hooks/use-alert-swal2";

interface GeneratedImageData {
	imageUrl: string;
	gcpImageUrl: string;
	width: number;
	height: number;
	seed: number;
	fileSize: number;
}

export function TextToImageClient() {
	const { successAlert, errorAlert } = useAlertSwal2();
	const [generatedImage, setGeneratedImage] =
		useState<GeneratedImageData | null>(null);
	const [isDownloading, setIsDownloading] = useState(false);

	async function handleDownload() {
		if (!generatedImage?.gcpImageUrl) {
			errorAlert({
				title: "Download Error",
				text: "No image available for download",
			});
			return;
		}

		setIsDownloading(true);

		try {
			// Show loading alert
			successAlert({
				title: "Preparing download...",
				text: "Please wait while we prepare your image for download.",
			});

			// Create a more descriptive filename
			const timestamp = new Date()
				.toISOString()
				.slice(0, 19)
				.replace(/:/g, "-");
			const urlParts = generatedImage.gcpImageUrl.split("/");
			const originalFilename = urlParts[urlParts.length - 1];
			const extension = originalFilename?.split(".").pop() || "jpg";
			const filename = `ai-generated-${timestamp}.${extension}`;

			// Fetch image with better headers
			const response = await fetch(generatedImage.gcpImageUrl, {
				method: "GET",
				headers: {
					Accept: "image/*",
				},
			});

			if (!response.ok) {
				throw new Error(
					`Failed to fetch image: ${response.status} ${response.statusText}`
				);
			}

			const blob = await response.blob();

			// Verify blob size
			if (blob.size === 0) {
				throw new Error("Downloaded file is empty");
			}

			// Create download link
			const url = window.URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = filename;
			link.style.display = "none";

			// Force download
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);

			// Clean up
			setTimeout(() => {
				window.URL.revokeObjectURL(url);
			}, 100);

			// Success feedback
			successAlert({
				title: "Download Complete",
				text: `Image downloaded successfully as ${filename}`,
			});
		} catch (error) {
			console.error("Download failed:", error);
			errorAlert({
				title: "Download Failed",
				text: "Download failed. Opening image in new tab instead.",
			});

			// Fallback: open in new tab
			window.open(generatedImage.gcpImageUrl, "_blank", "noopener,noreferrer");
		} finally {
			setIsDownloading(false);
		}
	}

	return (
		<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
			{/* Left Side - Form */}
			<div>
				<Card className="border border-white/50 bg-white/5">
					<CardHeader>
						<CardTitle className="text-2xl">Enter Your Prompt</CardTitle>
						<CardDescription>
							Describe the image you want to generate in detail. The more
							specific you are, the better the results.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<TextToImageForm
							onSuccess={(imageUrl, gcpImageUrl, metadata) => {
								setGeneratedImage({
									imageUrl,
									gcpImageUrl,
									width: metadata.width,
									height: metadata.height,
									seed: metadata.seed,
									fileSize: metadata.fileSize,
								});
							}}
						/>
					</CardContent>
				</Card>

				{/* Tips Card */}
				{/* <Card className="mt-6 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-blue-600" />
              Tips for Better Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <h4 className="font-semibold text-blue-900">Be Specific</h4>
              <p className="text-blue-800">Include details about colors, lighting, style, and composition.</p>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900">Use Descriptive Language</h4>
              <p className="text-blue-800">Words like "cinematic", "detailed", "photorealistic" help guide the AI.</p>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900">Mention Art Style</h4>
              <p className="text-blue-800">Specify styles like "oil painting", "digital art", "anime", or "photography".</p>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900">Set the Scene</h4>
              <p className="text-blue-800">Describe the environment, time of day, weather, and atmosphere.</p>
            </div>
          </CardContent>
        </Card> */}
			</div>

			{/* Right Side - Generated Image Display */}
			<div>
				<Card className="border border-white/50 h-fit flex flex-col bg-white/5">
					<CardHeader>
						<CardTitle className="text-2xl">Generated Image</CardTitle>
						<CardDescription>
							Your AI-generated image will appear here
						</CardDescription>
					</CardHeader>
					<CardContent className="flex-1 flex flex-col">
						{!generatedImage ? (
							<div className="flex-1 flex items-center justify-center">
								<div className="text-center space-y-4 text-muted-foreground">
									<div className="mx-auto w-24 h-24 bg-gradient-to-br from-pink-100 to-purple-100 rounded-full flex items-center justify-center">
										<ImageIcon className="h-12 w-12 text-pink-600" />
									</div>
									<div>
										<p className="text-lg font-medium">
											No image generated yet
										</p>
										<p className="text-sm">
											Fill out the form and click Generate Image to create your
											artwork
										</p>
									</div>
								</div>
							</div>
						) : (
							<div className="space-y-4">
								{/* Generated Image Display */}
								<div className="relative rounded-lg overflow-hidden border-2 border-green-200 bg-green-50/50">
									<img
										src={generatedImage.imageUrl}
										alt="Generated image"
										className="w-full h-auto"
									/>
								</div>

								{/* Image Metadata */}
								{/* <div className="grid grid-cols-2 gap-2 text-xs bg-white p-3 rounded-md border">
									<div>
										<span className="font-semibold text-muted-foreground">
											Dimensions:
										</span>
										<p className="text-foreground">
											{generatedImage.width}x{generatedImage.height}
										</p>
									</div>
									<div>
										<span className="font-semibold text-muted-foreground">
											Size:
										</span>
										<p className="text-foreground">
											{(generatedImage.fileSize / 1024 / 1024).toFixed(2)} MB
										</p>
									</div>
									<div>
										<span className="font-semibold text-muted-foreground">
											Seed:
										</span>
										<p className="text-foreground">{generatedImage.seed}</p>
									</div>
									<div>
										<span className="font-semibold text-muted-foreground">
											Status:
										</span>
										<p className="text-green-600 font-medium">Saved to GCP ✓</p>
									</div>
								</div> */}

								{/* Action Buttons */}
								<div className="flex gap-2">
									<Button
										onClick={handleDownload}
										disabled={isDownloading}
										variant="default"
										className="flex-1 gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50">
										{isDownloading ? (
											<LoaderIcon className="h-4 w-4 animate-spin" />
										) : (
											<DownloadIcon className="h-4 w-4" />
										)}
										{isDownloading ? "Downloading..." : "Download Image"}
									</Button>
									<Button
										onClick={() =>
											window.open(
												generatedImage.gcpImageUrl,
												"_blank",
												"noopener,noreferrer"
											)
										}
										variant="outline"
										className="flex-1 gap-2">
										<ExternalLinkIcon className="h-4 w-4" />
										View Full Size
									</Button>
								</div>

								{/* Generate Another Button */}
								<Button
									onClick={() => setGeneratedImage(null)}
									variant="ghost"
									className="w-full">
									Generate Another Image
								</Button>

								{/* GCP Info */}
								{/* <div className="text-xs text-center space-y-1 pt-2 border-t">
									<p className="text-green-700 font-medium">
										✓ Image saved to your GCP bucket and database
									</p>
									<p className="text-muted-foreground">
										GCP:{" "}
										<code className="bg-muted px-1 py-0.5 rounded text-[10px]">
											{generatedImage.gcpImageUrl.split("/").pop()}
										</code>
									</p>
								</div> */}
							</div>
						)}
					</CardContent>
				</Card>

				{/* Example Prompts Card */}
				{/* <Card className="mt-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
					<CardHeader>
						<CardTitle className="text-lg flex items-center gap-2">
							<ImageIcon className="h-5 w-5 text-purple-600" />
							Example Prompts
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-3 text-sm">
						<div className="p-3 bg-white rounded-md border border-purple-200">
							<p className="text-purple-900 italic">
								"A majestic dragon flying over a misty mountain range at sunset,
								detailed scales, cinematic lighting, fantasy art"
							</p>
						</div>
						<div className="p-3 bg-white rounded-md border border-purple-200">
							<p className="text-purple-900 italic">
								"A futuristic cyberpunk city at night with neon lights
								reflecting on wet streets, photorealistic, 4k, cinematic"
							</p>
						</div>
						<div className="p-3 bg-white rounded-md border border-purple-200">
							<p className="text-purple-900 italic">
								"A serene Japanese garden with cherry blossoms, koi pond,
								traditional architecture, soft morning light, peaceful
								atmosphere"
							</p>
						</div>
					</CardContent>
				</Card> */}
			</div>
		</div>
	);
}
