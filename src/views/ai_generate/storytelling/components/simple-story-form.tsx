"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Copy, Check } from "lucide-react";
import { generateSimpleStory } from "@/views/ai_generate/storytelling/context/storytelling-actions";
import type { SimpleStoryInput } from "@/lib/validations/story-generation";
import { LoaderFive } from "@/components/ui/loader";
import useSimpleReactValidator from "@/hooks/use-simple-react-validatort";
import { useCreditCheck } from "@/hooks/use-credit-check";
import { useAuth } from "@clerk/nextjs";
import { useCredits } from "@/hooks/use-credits";
import { Plan } from "@/lib/billing-constants";

export function SimpleStoryForm() {
	const { credits, plan } = useCredits();
	const [isPending, startTransition] = useTransition();
	const [error, setError] = useState<string | null>(null);
	const [story, setStory] = useState<string | null>(null);
	const [isCopied, setIsCopied] = useState(false);
	const [validator, forceUpdate] = useSimpleReactValidator();
	const [form, setForm] = useState<SimpleStoryInput>({
		prompt: "",
	});

	const { checkCredits, CreditCheckModal } = useCreditCheck({
		credits: credits || 0,
		plan: plan as Plan,
	});

	function handleSubmit() {
		// alert("Form is valid and ready to submit!" + form.prompt);
		if (validator.allValid()) {
			setError(null);
			setStory(null);
			setIsCopied(false);

			const input: SimpleStoryInput = form;

			startTransition(async () => {
				try {
					const result = await generateSimpleStory(input);
					if (result.success) {
						setStory(result.data.story);
					}
				} catch (error) {
					setError("Failed to generate story. Please try again.");
				}
			});
		} else {
			validator.showMessages();
			forceUpdate();
		}
	}

	async function handleCopyText() {
		if (!story) return;

		try {
			await navigator.clipboard.writeText(story);
			setIsCopied(true);

			// Reset the copied state after 2 seconds
			setTimeout(() => {
				setIsCopied(false);
			}, 2000);
		} catch (error) {
			console.error("Failed to copy text:", error);
		}
	}

	return (
		<div className="space-y-6 gap-8 flex flex-col justify-center items-center w-full mb-20">
			{story && (
				<div className="w-4xl max-w-full">
					{/* Output Space Box */}
					{story && (
						<Card className="mt-8">
							<CardHeader className="flex flex-row items-center justify-between pb-3">
								<h3 className="text-lg font-semibold">Generated Story:</h3>
								<Button
									variant="outline"
									size="sm"
									onClick={handleCopyText}
									className="gap-2">
									{isCopied ? (
										<>
											<Check className="h-4 w-4" />
											Copied!
										</>
									) : (
										<>
											<Copy className="h-4 w-4" />
											Copy Text
										</>
									)}
								</Button>
							</CardHeader>
							<CardContent>
								<div className="prose prose-sm max-w-none">
									<p className="text-sm leading-relaxed whitespace-pre-wrap">
										{story}
									</p>
								</div>
							</CardContent>
						</Card>
					)}

					{/* Empty state when no story yet */}
					{!story && !isPending && (
						<Card className="mt-8 border-dashed">
							<CardContent className="pt-6">
								<div className="text-center text-muted-foreground py-8">
									<p className="text-sm">
										Your generated story will appear here...
									</p>
								</div>
							</CardContent>
						</Card>
					)}

					{/* Loading state */}
					{/* {isPending && (
						<Card className="mt-8">
							<CardContent className="pt-6">
								<div className="text-center py-8">
									<div className="animate-pulse space-y-3">
										<div className="h-4 bg-muted rounded w-3/4 mx-auto"></div>
										<div className="h-4 bg-muted rounded w-full"></div>
										<div className="h-4 bg-muted rounded w-5/6 mx-auto"></div>
										<div className="h-4 bg-muted rounded w-4/5 mx-auto"></div>
									</div>
									<p className="text-sm text-muted-foreground mt-4">
										Generating your story...
									</p>
								</div>
							</CardContent>
						</Card>
					)} */}
				</div>
			)}
			{isPending && <LoaderFive text="Creating story..." />}
			<form
				action={() => {
					checkCredits("storytelling").then((canProceed) => {
						if (canProceed) {
							handleSubmit();
						}
						// If canProceed is false, don't do anything (user cancelled or insufficient credits)
					});
				}}
				className="w-4xl max-w-full">
				<div>
					<Label htmlFor="prompt" className="text-lg font-medium">
						What kind of story would you like to generate?
					</Label>
					<Textarea
						id="prompt"
						name="prompt"
						placeholder="Example: A brave knight embarks on a quest to save a mystical kingdom from an ancient curse..."
						required
						disabled={isPending}
						className="min-h-[160px] mt-2"
						value={form.prompt}
						onChange={(e) => setForm({ ...form, prompt: e.target.value })}
					/>
					{validator.message(
						"prompt",
						form.prompt,
						"required|min:20|max:1000",
						{
							className: "text-red-600 text-sm mt-1",
						},
					)}
					<p className="text-xs text-muted-foreground mt-2">
						Describe the story you want AI to generate. Be as detailed or simple
						as you like.
					</p>
				</div>
				{error && (
					<div className="text-white text-sm bg-red-600 p-3 rounded-md">
						{error}
					</div>
				)}

				<Button type="submit" disabled={isPending} className="w-full mt-1">
					{isPending ? "Generating..." : "Ask OpenAI"}
				</Button>
			</form>

			<CreditCheckModal />
		</div>
	);
}
