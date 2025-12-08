"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import {
	uploadImageToGCP,
	type ImageUploadResult,
} from "@/lib/actions/image-upload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { VideoUploadForm } from "./video-upload-form";
import { ImageUploadForm } from "./image-upload-form";

interface UploadMediaFormProps {
	defaultValue?: string;
	triggerButton?: React.ReactNode;
	onSuccess?: (result: ImageUploadResult & { success: true }) => void;
	onError?: (error: string) => void;
}

export function UploadMediaForm({
	defaultValue,
	triggerButton,
	onSuccess,
	onError,
}: UploadMediaFormProps) {
	const [isPending, startTransition] = useTransition();
	const [uploadProgress, setUploadProgress] = useState(0);
	const [uploadStatus, setUploadStatus] = useState<string>("");
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [previewUrl, setPreviewUrl] = useState<string>("");
	const [isOpen, setIsOpen] = useState(false);
	const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

	function handleSubmit(formData: FormData) {
		setUploadStatus("Uploading...");
		setUploadProgress(0);
		setFieldErrors({});

		// Simulate progress for user feedback
		const progressInterval = setInterval(() => {
			setUploadProgress((prev) => Math.min(prev + 10, 90));
		}, 200);

		startTransition(async () => {
			try {
				const result = await uploadImageToGCP(formData);

				clearInterval(progressInterval);

				if (result.success) {
					setUploadStatus(`Upload successful!`);
					setUploadProgress(100);
					setSelectedFile(null);
					setPreviewUrl("");

					// Reset form
					const form = document.getElementById(
						"image-upload-form"
					) as HTMLFormElement;
					form?.reset();

					// Close dialog and call success callback
					setTimeout(() => {
						setIsOpen(false);
						onSuccess?.(result);
						setUploadStatus("");
						setUploadProgress(0);
					}, 1000);
				} else {
					setUploadStatus(`Upload failed: ${result.error}`);
					setUploadProgress(0);
					if (result.fieldErrors) {
						setFieldErrors(result.fieldErrors);
					}
					onError?.(result.error);
				}
			} catch (error) {
				clearInterval(progressInterval);
				const errorMessage =
					error instanceof Error ? error.message : "Unknown error";
				setUploadStatus(`Upload failed: ${errorMessage}`);
				setUploadProgress(0);
				onError?.(errorMessage);
			}
		});
	}

	const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (file) {
			setFieldErrors({});

			// Validate file size (10MB limit)
			if (file.size > 10 * 1024 * 1024) {
				setUploadStatus("File size must be less than 10MB");
				return;
			}

			// Validate file type
			if (!file.type.startsWith("image/")) {
				setUploadStatus("Please select an image file");
				return;
			}

			setSelectedFile(file);
			setUploadStatus("");

			// Create preview URL
			const reader = new FileReader();
			reader.onloadend = () => {
				setPreviewUrl(reader.result as string);
			};
			reader.readAsDataURL(file);
		}
	};

	const formatFileSize = (bytes: number): string => {
		if (bytes === 0) return "0 Bytes";
		const k = 1024;
		const sizes = ["Bytes", "KB", "MB"];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
	};

	const defaultTrigger = <Button>Upload Media</Button>;

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>{triggerButton || defaultTrigger}</DialogTrigger>
			<DialogContent className="sm:max-w-xl">
				<DialogHeader>
					<DialogTitle>Upload Media to Cloud Storage</DialogTitle>
				</DialogHeader>

				<div className="flex w-full flex-col gap-6">
					<Tabs defaultValue={defaultValue || "image"} className="w-full">
						{!defaultValue && (
							<TabsList className="w-full">
								<TabsTrigger value="image">Image</TabsTrigger>
								<TabsTrigger value="video">Video</TabsTrigger>
							</TabsList>
						)}
						<div className="py-4">
							<TabsContent value="image">
								<ImageUploadForm />
							</TabsContent>
							<TabsContent value="video">
								<VideoUploadForm />
							</TabsContent>
						</div>
					</Tabs>
				</div>
			</DialogContent>
		</Dialog>
	);
}
