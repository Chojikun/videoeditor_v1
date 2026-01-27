"use client";

/**
 * Video Story Creator V2 Component
 *
 * Enhanced version with 3-column table layout:
 * - Column 1: Scene prompt
 * - Column 2: Video preview
 * - Column 3: Download button (disabled until video is ready)
 *
 * Bottom section: Combined video preview using Remotion
 */

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
	VideoIcon,
	PlusCircleIcon,
	XCircleIcon,
	SparklesIcon,
	LoaderIcon,
	AlertCircleIcon,
	DownloadIcon,
	CheckCircleIcon,
	CloudUploadIcon,
} from "lucide-react";
import {
	createVideoStorySchema,
	type CreateVideoStoryInput,
} from "@/lib/validations";
import {
	generateVideoStory,
	type SceneGenerationResult,
} from "@/views/ai_generate/video_story/context/video-story-actions";
import { CombinedVideoPlayer } from "@/components/video/combined-video-player";
import { combineVideoScenes } from "@/lib/actions/combine-video-scenes";
import useAlertSwal2 from "@/hooks/use-alert-swal2";
import useSimpleReactValidator from "@/hooks/use-simple-react-validatort";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useCredits } from "@/hooks/use-credits";
import { Plan } from "@/lib/billing-constants";
import { useCreditCheck } from "@/hooks/use-credit-check";

type SceneInput = {
	id: string;
	prompt: string;
};

export function VideoStoryCreatorV2() {
	const { credits, plan } = useCredits();
	const alert = useAlertSwal2();
	const [validator, forceUpdate] = useSimpleReactValidator();
	const [isPending, startTransition] = useTransition();
	const [videoTitle, setVideoTitle] = useState("");
	const [scenes, setScenes] = useState<SceneInput[]>([
		{ id: "1", prompt: "" },
		{ id: "2", prompt: "" },
		{ id: "3", prompt: "" },
	]);
	const [error, setError] = useState<string | null>(null);
	const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
	const [isGenerating, setIsGenerating] = useState(false);
	const [progress, setProgress] = useState(0);
	const [generatedScenes, setGeneratedScenes] = useState<
		SceneGenerationResult[]
	>([]);
	const [generationComplete, setGenerationComplete] = useState(false);
	const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1">(
		"16:9",
	);
	const [agentAI, setAgentAI] = useState<"veo3" | "veo3fast" | "kling">(
		"kling",
	);
	const [resolution, setResolution] = useState<"720p" | "1080p">("720p");
	const [generateAudio, setGenerateAudio] = useState(true);

	// Combined video state
	const [isCombining, setIsCombining] = useState(false);
	const [combinedVideoUrl, setCombinedVideoUrl] = useState<string | null>(null);

	const { checkCredits, CreditCheckModal } = useCreditCheck({
		credits: credits || 0,
		plan: plan as Plan,
	});

	// Add new scene
	function addScene() {
		if (scenes.length >= 20) {
			setError("Maximum 20 scenes allowed");
			return;
		}

		const newScene: SceneInput = {
			id: Date.now().toString(),
			prompt: "",
		};
		setScenes([...scenes, newScene]);
		setError(null);
	}

	// Remove scene
	function removeScene(id: string) {
		if (scenes.length <= 3) {
			setError("Minimum 3 scenes required");
			return;
		}

		setScenes(scenes.filter((scene) => scene.id !== id));
		setError(null);
	}

	// Update scene prompt
	function updateScenePrompt(id: string, prompt: string) {
		setScenes(
			scenes.map((scene) => (scene.id === id ? { ...scene, prompt } : scene)),
		);
		// Clear field errors when user types
		if (fieldErrors[`scenes.${scenes.findIndex((s) => s.id === id)}.prompt`]) {
			const newFieldErrors = { ...fieldErrors };
			delete newFieldErrors[
				`scenes.${scenes.findIndex((s) => s.id === id)}.prompt`
			];
			setFieldErrors(newFieldErrors);
		}
	}

	// Handle form submission
	function handleSubmit() {
		if (validator.allValid()) {
			setError(null);
			setFieldErrors({});

			// Construct input object
			const input: CreateVideoStoryInput = {
				videoTitle: videoTitle.trim(),
				scenes: scenes.map((scene) => ({ prompt: scene.prompt.trim() })),
				aspectRatio,
				resolution,
				generateAudio,
				agentAI,
			};

			// Validate with Zod
			const validation = createVideoStorySchema.safeParse(input);

			if (!validation.success) {
				const errors = validation.error.flatten();
				console.log("Validation errors:", errors);
				setFieldErrors(errors.fieldErrors as Record<string, string[]>);
				// setError("Please fix the validation errors below");
				alert.errorAlert({
					title: "Validation Error",
					text: `${Object.values(errors.fieldErrors)}`,
					time: 10000,
				});
				return;
			}

			setIsGenerating(true);
			setProgress(0);
			setGeneratedScenes([]);
			setGenerationComplete(false);
			setCombinedVideoUrl(null);

			startTransition(async () => {
				try {
					// console.log("🎬 Generating video story with API:", {
					// 	title: input.videoTitle,
					// 	sceneCount: input.scenes.length,
					// 	settings: {
					// 		aspectRatio: input.aspectRatio,
					// 		resolution: input.resolution,
					// 		generateAudio: input.generateAudio,
					// 		agentAI: input.agentAI,
					// 	},
					// });

					// Call the actual video generation API
					await generateVideoStory(input)
						.then((result) => {
							if (!result.success) {
								throw new Error(result.error);
							}

							// Update progress as scenes complete
							setProgress(100);
							console.log("🎬 Video story generation result: A", result);
							setGeneratedScenes(result.scenes);
							setGenerationComplete(true);
							alert.successAlert({
								title: "Video Story Generated",
								text: "All scenes have been generated and uploaded successfully.",
								time: 2000,
							});
							setIsGenerating(false);

							console.log("✅ Video story generation complete!", {
								totalScenes: result.totalScenes,
								uploadedToGCP: result.uploadedToGCP,
								totalDuration: result.totalDuration,
							});
						})
						.catch((error) => {
							console.error("❌ Video story generation failed:", error);
							setError(
								error instanceof Error
									? error.message
									: "Failed to generate video story",
							);
							alert.errorAlert({
								title: "Generation Failed",
								text:
									error instanceof Error
										? error.message
										: "Failed to generate video story",
								time: 2000,
							});
							setIsGenerating(false);
							setProgress(0);
						});
				} catch (error) {
					console.error("❌ Video story generation failed:", error);
					setError(
						error instanceof Error
							? error.message
							: "Failed to generate video story",
					);
					alert.errorAlert({
						title: "Generation Failed",
						text:
							error instanceof Error
								? error.message
								: "Failed to generate video story",
						time: 2000,
					});
					setIsGenerating(false);
					setProgress(0);
				}
			});
		} else {
			validator.showMessages();
			forceUpdate();
		}
	}

	// Handle combining videos
	async function handleCombineVideos() {
		if (!generationComplete || generatedScenes.length === 0) {
			alert.errorAlert({
				title: "No Scenes to Combine",
				text: "Please generate videos first.",
				time: 2000,
			});
			return;
		}

		const successfulScenes = generatedScenes.filter(
			(s) => s.status === "success" && s.gcpUrl,
		);

		if (successfulScenes.length === 0) {
			alert.errorAlert({
				title: "No Successful Scenes",
				text: "There are no successfully generated scenes to combine.",
				time: 2000,
			});
			return;
		}

		setIsCombining(true);
		// setError(null);

		try {
			console.log("🎬 Combining video scenes...");

			const result = await combineVideoScenes({
				videoTitle,
				scenes: successfulScenes.map((scene) => ({
					videoUrl: scene.gcpUrl!,
					prompt: scene.prompt,
					sceneNumber: scene.sceneNumber,
				})),
				aspectRatio,
				resolution,
			});

			if (!result.success) {
				alert.errorAlert({
					title: "Combination Failed",
					text: "Failed to combine video scenes.",
					time: 2000,
				});
				throw new Error(result.error);
			}

			setCombinedVideoUrl(result.combinedVideoUrl!);

			console.log("✅ Videos combined successfully:", result.combinedVideoUrl);
		} catch (error) {
			console.error("❌ Failed to combine videos:", error);
			setError(
				error instanceof Error ? error.message : "Failed to combine videos",
			);
		} finally {
			setIsCombining(false);
		}
	}

	// Download individual scene
	function downloadScene(sceneUrl: string, sceneNumber: number) {
		const link = document.createElement("a");
		link.href = sceneUrl;
		link.download = `${videoTitle}-scene-${sceneNumber}.mp4`;
		link.target = "_blank";
		link.click();
	}

	return (
		<div className="space-y-8 px-4">
			<div className="flex justify-center">
				<Tabs defaultValue={agentAI}>
					<TabsList>
						<TabsTrigger
							value="veo3"
							className="min-w-20 md:min-w-36"
							disabled={isPending || isGenerating}
							onClick={() => setAgentAI("veo3")}>
							Veo 3
						</TabsTrigger>
						<TabsTrigger
							value="veo3fast"
							className="md:min-w-36"
							disabled={isPending || isGenerating}
							onClick={() => setAgentAI("veo3fast")}>
							Veo 3 Fast
						</TabsTrigger>
						<TabsTrigger
							value="kling"
							className="md:min-w-36"
							disabled={isPending || isGenerating}
							onClick={() => setAgentAI("kling")}>
							Kling
						</TabsTrigger>
					</TabsList>
				</Tabs>
			</div>
			<div className="flex flex-col md:flex-row gap-6">
				{/* Top Section - Input Form */}
				<Card className="md:w-1/2 flex h-full border-2 border-white/30 bg-white/5">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<SparklesIcon className="h-5 w-5 text-violet-600" />
							Create Video Story
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-6">
							{/* Video Title */}
							<div className="space-y-2">
								<Label htmlFor="videoTitle" className="text-sm font-medium">
									Video Title <span className="text-red-500">*</span>
								</Label>
								<Input
									id="videoTitle"
									name="videoTitle"
									placeholder="Enter your video title (e.g., 'A Day in the Life')"
									value={videoTitle}
									onChange={(e) => {
										setVideoTitle(e.target.value);
										if (fieldErrors.videoTitle) {
											const newFieldErrors = { ...fieldErrors };
											delete newFieldErrors.videoTitle;
											setFieldErrors(newFieldErrors);
										}
									}}
									disabled={isPending || isGenerating}
									className={fieldErrors.videoTitle ? "border-red-500" : ""}
								/>
								{fieldErrors.videoTitle && (
									<p className="text-sm text-red-600">
										{fieldErrors.videoTitle[0]}
									</p>
								)}
							</div>

							{/* Settings */}
							<div className="flex flex-col gap-4">
								<div className="space-y-2">
									<Label htmlFor="aspectRatio" className="text-sm font-medium">
										Aspect Ratio
									</Label>
									<Select
										value={aspectRatio}
										onValueChange={(value: "16:9" | "9:16" | "1:1") =>
											setAspectRatio(value)
										}
										disabled={isPending || isGenerating}>
										<SelectTrigger className="w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="16:9">16:9 (Landscape)</SelectItem>
											<SelectItem value="9:16">9:16 (Portrait)</SelectItem>
											<SelectItem value="1:1">1:1 (Square)</SelectItem>
										</SelectContent>
									</Select>
								</div>

								<div className="space-y-2">
									<Label htmlFor="resolution" className="text-sm font-medium">
										Resolution
									</Label>
									<Select
										value={resolution}
										onValueChange={(value: "720p" | "1080p") =>
											setResolution(value)
										}
										disabled={isPending || isGenerating}>
										<SelectTrigger className="w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="720p">720p (Faster)</SelectItem>
											<SelectItem value="1080p">
												1080p (Higher Quality)
											</SelectItem>
										</SelectContent>
									</Select>
								</div>

								<div className="space-y-2">
									<Label
										htmlFor="generateAudio"
										className="text-sm font-medium">
										Audio
									</Label>
									<div className="flex items-center h-9 px-3 border rounded-md">
										<Checkbox
											id="generateAudio"
											checked={generateAudio}
											onCheckedChange={(checked) =>
												setGenerateAudio(checked === true)
											}
											disabled={isPending || isGenerating}
											className="rounded border-gray-300 mr-2"
										/>
										<Label htmlFor="generateAudio">Generate Audio</Label>
									</div>
								</div>
							</div>

							{/* Generation Progress */}
							{isGenerating && (
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<LoaderIcon className="h-4 w-4 animate-spin text-violet-600" />
										<span className="text-sm font-medium">
											Generating videos with AI...
										</span>
									</div>
									<Progress value={progress} className="w-full" />
									<p className="text-xs text-muted-foreground">
										This may take several minutes. Each scene is being generated
										and uploaded to cloud storage.
									</p>
								</div>
							)}

							{/* Generation Complete */}
							{generationComplete && (
								<div className="p-3 bg-green-50 border border-green-200 rounded-lg">
									<div className="flex items-center gap-2 text-sm text-green-700 font-medium">
										<CheckCircleIcon className="h-4 w-4" />
										<span>All scenes generated and uploaded successfully!</span>
									</div>
								</div>
							)}

							{/* Error Display */}
							{error && (
								<div className="bg-red-600 border border-red-700 rounded-lg p-3 flex items-start gap-2">
									<AlertCircleIcon className="h-4 w-4 text-white mt-0.5 flex-shrink-0" />
									<div className="text-sm text-white flex gap-2">
										{error}. Please{" "}
										<div
											className="underline cursor-pointer"
											onClick={handleSubmit}>
											Try Again
										</div>
									</div>
								</div>
							)}
						</div>
					</CardContent>
				</Card>

				{/* Scenes List - replaced table with div-grid */}
				<Card className="w-full border-2 border-white/30 bg-white/5">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<VideoIcon className="h-5 w-5 text-blue-600" />
							Scene Prompts & Videos
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{/* Header Row for grid */}
							<div className="hidden md:grid grid-cols-12 gap-4 border-b pb-2 mb-4">
								<div className="col-span-8 p-2 font-medium text-sm">
									Scene Prompt
								</div>
								<div className="col-span-4 p-2 font-medium text-sm">
									Video Preview
								</div>
							</div>

							{/* Scene Rows */}
							<div className="space-y-4">
								{scenes.map((scene, index) => {
									const fieldErrorKey = `scenes.${index}.prompt`;
									const hasError = fieldErrors[fieldErrorKey];
									const generatedScene = generatedScenes.find(
										(s) => s.sceneNumber === index + 1,
									);
									const isReady =
										generatedScene?.status === "success" &&
										generatedScene.gcpUrl;

									return (
										<div
											key={scene.id}
											className="grid grid-cols-1 md:grid-cols-12 md:gap-4 border-b pb-4 items-start">
											{/* Prompt */}
											<div className="md:col-span-8 md:p-4">
												<div className="space-y-2">
													<div className="flex items-center justify-between mb-2">
														<Label
															htmlFor={`scene-${scene.id}`}
															className="text-xs font-medium text-muted-foreground">
															Scene {index + 1}
														</Label>
														{scenes.length > 3 && (
															<div
																onClick={() => removeScene(scene.id)}
																className="text-red-600 hover:text-red-700 cursor-pointer text-xs">
																Delete Scene
															</div>
														)}
													</div>
													<Textarea
														id={`scene-${scene.id}`}
														placeholder={`Describe scene ${index + 1}...`}
														value={scene.prompt}
														onChange={(e) =>
															updateScenePrompt(scene.id, e.target.value)
														}
														disabled={isPending || isGenerating}
														className={`min-h-[160px] resize-none ${
															hasError ? "border-red-500" : ""
														}`}
													/>
													<span className="text-xs text-red-400">
														{validator.message(
															`scenes`,
															scene.prompt,
															"required|min:10|max:500",
														)}
													</span>
													{hasError && (
														<p className="text-xs text-red-600">
															{fieldErrors[fieldErrorKey][0]}
														</p>
													)}
												</div>
											</div>

											{/* Preview */}
											<div className="md:col-span-4 md:p-4">
												<div className="w-full h-48 bg-muted rounded-lg overflow-hidden flex items-center justify-center">
													{isGenerating && !generatedScene && (
														<div className="text-center space-y-2">
															<LoaderIcon className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
															<p className="text-xs text-muted-foreground">
																Waiting...
															</p>
														</div>
													)}
													{isGenerating &&
														generatedScene &&
														generatedScene.status === "success" && (
															<div className="text-center space-y-2">
																<LoaderIcon className="h-8 w-8 animate-spin text-violet-600 mx-auto" />
																<p className="text-xs text-violet-600 font-medium">
																	Generating...
																</p>
															</div>
														)}
													{isReady && (
														<video
															src={generatedScene.gcpUrl}
															className="w-full h-full object-cover"
															controls
															preload="metadata"
														/>
													)}
													{generatedScene?.status === "error" && (
														<div className="text-center space-y-2 p-4">
															<AlertCircleIcon className="h-8 w-8 text-red-500 mx-auto" />
															<p className="text-xs text-red-600">
																{generatedScene.error}
															</p>
														</div>
													)}
													{!isGenerating && !generatedScene && (
														<div className="text-center space-y-2">
															<VideoIcon className="h-8 w-8 text-muted-foreground mx-auto" />
															<p className="text-xs text-muted-foreground">
																No video yet
															</p>
														</div>
													)}
												</div>
												<div className="mt-2">
													<Button
														variant="outline"
														size="sm"
														disabled={!isReady}
														onClick={() =>
															isReady &&
															downloadScene(
																generatedScene.gcpUrl!,
																generatedScene.sceneNumber,
															)
														}
														className="w-full gap-2">
														<DownloadIcon className="h-4 w-4" />
														{isReady ? "Download" : "Not Ready"}
													</Button>
													{isReady && (
														<div className="mt-2 flex items-center gap-1 text-xs text-green-600">
															<CloudUploadIcon className="h-3 w-3" />
															<span>Uploaded</span>
														</div>
													)}
												</div>
											</div>
										</div>
									);
								})}
								{/* Add Scene Button */}
								<div className="flex flex-col items-center space-y-2">
									<Label className="text-xs font-medium">
										Scene Prompts ({scenes.length}/20){" "}
										<span className="text-red-500">*</span>
									</Label>
									<Button
										type="button"
										variant="outline"
										size="lg"
										onClick={addScene}
										disabled={isPending || isGenerating || scenes.length >= 20}
										className="gap-2 w-full">
										<PlusCircleIcon className="h-4 w-4" />
										Add Scene
									</Button>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Combined Video Section */}
			{generationComplete &&
				generatedScenes.filter((s) => s.status === "success").length > 0 && (
					<>
						<Separator className="my-8" />

						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<VideoIcon className="h-5 w-5 text-purple-600" />
									Combined Video Story
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								{!combinedVideoUrl && !isCombining && (
									<div className="text-center py-8 space-y-4">
										<p className="text-sm text-muted-foreground">
											Combine all your generated scenes into a single video
											story with transitions
										</p>
										<Button
											onClick={handleCombineVideos}
											className="gap-2 bg-purple-600 hover:bg-purple-700 text-white">
											<SparklesIcon className="h-4 w-4" />
											Combine All Scenes (
											{
												generatedScenes.filter((s) => s.status === "success")
													.length
											}{" "}
											videos)
										</Button>
									</div>
								)}

								{isCombining && (
									<div className="text-center py-8 space-y-4">
										<LoaderIcon className="h-12 w-12 animate-spin text-purple-600 mx-auto" />
										<p className="text-sm font-medium">Combining videos...</p>
										<p className="text-xs text-muted-foreground">
											This process uses Remotion to stitch your scenes together
										</p>
									</div>
								)}

								{combinedVideoUrl && (
									<div className="space-y-4">
										<CombinedVideoPlayer
											videoUrl={combinedVideoUrl}
											title={videoTitle}
											sceneCount={
												generatedScenes.filter((s) => s.status === "success")
													.length
											}
										/>

										<div className="flex items-center justify-between">
											<div className="text-sm text-muted-foreground">
												<p className="font-medium">Combined video ready!</p>
												<p className="text-xs">Uploaded to cloud storage</p>
											</div>
											<Button
												onClick={() => {
													const link = document.createElement("a");
													link.href = combinedVideoUrl;
													link.download = `${videoTitle}-combined.mp4`;
													link.target = "_blank";
													link.click();
												}}
												className="gap-2 bg-green-600 hover:bg-green-700">
												<DownloadIcon className="h-4 w-4" />
												Download Combined Video
											</Button>
										</div>
									</div>
								)}
							</CardContent>
						</Card>
					</>
				)}

			{/* Generate Button at Bottom */}
			<div className="sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t pt-6 pb-4">
				<div className="">
					<Button
						onClick={() => {
							checkCredits("video-story-creation").then((canProceed) => {
								if (canProceed) {
									handleSubmit();
								}
							});
						}}
						disabled={
							isPending ||
							isGenerating ||
							!videoTitle.trim() ||
							scenes.some((s) => !s.prompt.trim())
						}
						className={cn(
							"w-full text-white gap-2 h-14 text-lg shadow-lg cursor-pointer",
							{
								"bg-orange-600 hover:bg-orange-500": !(
									isPending ||
									isGenerating ||
									!videoTitle.trim() ||
									scenes.some((s) => !s.prompt.trim())
								),
								"bg-black cursor-not-allowed":
									isPending ||
									isGenerating ||
									!videoTitle.trim() ||
									scenes.some((s) => !s.prompt.trim()),
							},
						)}
						size="lg">
						{isPending || isGenerating ? (
							<>
								<LoaderIcon className="h-5 w-5 animate-spin" />
								Generating Video Story...
							</>
						) : (
							<>
								<SparklesIcon className="h-5 w-5" />
								Generate Video Story ({scenes.length} scenes)
							</>
						)}
					</Button>
				</div>
			</div>

			<CreditCheckModal />
		</div>
	);
}
