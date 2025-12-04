"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
	ImageIcon,
	ArrowLeftIcon,
	ImagePlusIcon,
	RefreshCwIcon,
} from "lucide-react";
import { ImageUploadForm } from "@/components/forms/image-upload-form";
import { DeleteImageButton } from "@/components/delete-image-button";
import { AppRouting } from "@/constanta/app_routing";
import useAlertSwal2 from "@/hooks/use-alert-swal2";

// Define types for our data
type UserImage = {
	_id: string;
	userId: string;
	originalFileName: string;
	gcpFileName: string;
	imageUrl: string;
	gcpFolderPath: string;
	fileSize: number;
	contentType: string;
	title?: string;
	description?: string;
	createdAt: Date;
	updatedAt: Date;
};

export default function ImageLibraryPage() {
	const { userId } = useAuth();
	const router = useRouter();
	const { errorAlert } = useAlertSwal2();
	const [userImages, setUserImages] = useState<UserImage[]>([]);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);

	// Handle authentication
	useEffect(() => {
		// if (!userId) {
		// 	router.push("/sign-in");
		// 	return;
		// }
	}, [userId, router]);

	// Load data on component mount
	useEffect(() => {
		if (userId) {
			loadImages();
		}
	}, [userId]);

	// Add periodic refresh to catch updates from uploads/deletes
	useEffect(() => {
		let interval: NodeJS.Timeout;

		if (userId && !loading) {
			// Refresh every 30 seconds to catch new uploads/deletes
			interval = setInterval(() => {
				loadImages();
			}, 30000);
		}

		return () => {
			if (interval) clearInterval(interval);
		};
	}, [userId, loading]);

	const loadImages = async () => {
		try {
			setLoading(true);

			// Fetch user images data
			const response = await fetch("/api/user-images");
			if (!response.ok) {
				throw new Error("Failed to fetch images");
			}
			const data = await response.json();
			setUserImages(data.images || []);
		} catch (error) {
			console.error("Failed to load images:", error);
			errorAlert({
				title: "Load Error",
				text: "Failed to load images data",
			});
		} finally {
			setLoading(false);
		}
	};

	const handleRefresh = async () => {
		try {
			setRefreshing(true);
			await loadImages();
		} catch (error) {
			errorAlert({
				title: "Refresh Error",
				text: "Failed to refresh data",
			});
		} finally {
			setRefreshing(false);
		}
	};

	if (!userId) {
		return null; // Will redirect in useEffect
	}

	return (
		<div className="container mx-auto p-6 space-y-8">
			{/* Header */}
			<div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
				<div className="flex justify-between  gap-4 w-full">
					<div>
						<h1 className="text-3xl font-bold tracking-tight">Your Images</h1>
						<p className="text-muted-foreground">
							Manage your uploaded images from GCP Storage.
						</p>
					</div>
					<Button
						onClick={handleRefresh}
						disabled={refreshing || loading}
						variant="outline"
						size="sm"
						className="gap-2">
						<RefreshCwIcon
							className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
						/>
						{refreshing ? "Refreshing..." : "Refresh"}
					</Button>
				</div>
			</div>

			<Separator />

			{/* Stats */}
			<Card className="max-w-xs">
				<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
					<CardTitle className="text-sm font-medium">Total Images</CardTitle>
					<ImageIcon className="h-4 w-4 text-muted-foreground" />
				</CardHeader>
				<CardContent>
					{loading ? (
						<div className="flex items-center gap-2">
							<RefreshCwIcon className="h-4 w-4 animate-spin" />
							<span className="text-sm text-muted-foreground">Loading...</span>
						</div>
					) : (
						<>
							<div className="text-2xl font-bold">{userImages.length}</div>
							<p className="text-xs text-muted-foreground mt-1">
								Stored in GCP:{" "}
								{userImages[0]?.gcpFolderPath || `images/${userId}`}
							</p>
						</>
					)}
				</CardContent>
			</Card>

			{/* Images Grid */}
			<div className="space-y-4">
				<div className="flex justify-between items-center">
					<h2 className="text-2xl font-semibold tracking-tight">
						Image Gallery
					</h2>
					<ImageUploadForm
						triggerButton={
							<Button
								size="sm"
								className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white">
								<ImagePlusIcon className="h-4 w-4" />
								Upload New Image
							</Button>
						}
					/>
				</div>

				{loading ? (
					<Card className="flex flex-col items-center justify-center py-12">
						<CardContent className="text-center space-y-4">
							<RefreshCwIcon className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
							<p className="text-muted-foreground">Loading your images...</p>
						</CardContent>
					</Card>
				) : userImages.length === 0 ? (
					<Card className="flex flex-col items-center justify-center py-12">
						<CardContent className="text-center space-y-4">
							<ImageIcon className="h-12 w-12 text-muted-foreground mx-auto" />
							<div>
								<h3 className="text-lg font-semibold">No images yet</h3>
								<p className="text-muted-foreground">
									Upload your first image to get started.
								</p>
							</div>
							<ImageUploadForm
								triggerButton={
									<Button className="gap-2">
										<ImagePlusIcon className="h-4 w-4" />
										Upload Image
									</Button>
								}
							/>
						</CardContent>
					</Card>
				) : (
					<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
						{userImages.map((image) => (
							<Card
								key={image._id}
								className="hover:shadow-lg transition-shadow overflow-hidden group">
								<div className="relative aspect-video overflow-hidden bg-muted">
									<img
										src={image.imageUrl}
										alt={image.title || image.originalFileName}
										className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
									/>
									<div className="absolute top-2 right-2">
										<DeleteImageButton imageId={image._id} />
									</div>
								</div>
								<CardHeader>
									<CardTitle className="line-clamp-1">
										{image.title || image.originalFileName}
									</CardTitle>
									{image.description && (
										<CardDescription className="line-clamp-2">
											{image.description}
										</CardDescription>
									)}
								</CardHeader>
								<CardContent>
									<div className="space-y-2 text-sm text-muted-foreground">
										<div className="flex justify-between">
											<span>Size:</span>
											<span className="font-medium">
												{(image.fileSize / 1024).toFixed(2)} KB
											</span>
										</div>
										<div className="flex justify-between">
											<span>Type:</span>
											<span className="font-medium">
												{image.contentType.split("/")[1].toUpperCase()}
											</span>
										</div>
										<div className="flex justify-between">
											<span>Uploaded:</span>
											<span className="font-medium">
												{new Date(image.createdAt).toLocaleDateString()}
											</span>
										</div>
									</div>
									<Separator className="my-4" />
									<div className="space-y-2">
										<p className="text-xs text-muted-foreground truncate">
											<span className="font-medium">GCP Path:</span>{" "}
											{image.gcpFileName}
										</p>
										<Button
											variant="outline"
											size="sm"
											className="w-full"
											asChild>
											<a
												href={image.imageUrl}
												target="_blank"
												rel="noopener noreferrer">
												View Full Size
											</a>
										</Button>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
