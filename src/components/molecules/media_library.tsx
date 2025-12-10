"use client";

import { useState, useEffect } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	SearchIcon,
	ImageIcon,
	VideoIcon,
	FolderIcon,
	CheckIcon,
	EyeIcon,
	DownloadIcon,
	CalendarIcon,
} from "lucide-react";
import { getUserVideos } from "@/lib/actions/video-actions";
import type { SerializedVideo } from "@/types/video";

interface MediaLibraryProps {
	onSelectFile?: (file: SerializedVideo) => void;
	selectedFileIds?: string[];
	allowMultiSelect?: boolean;
	filterByType?: "all" | "video" | "image";
	showActions?: boolean;
	className?: string;
}

export function MediaLibrary({
	onSelectFile,
	selectedFileIds = [],
	allowMultiSelect = true,
	filterByType = "all",
	showActions = true,
	className = "",
}: MediaLibraryProps) {
	const [files, setFiles] = useState<SerializedVideo[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchQuery, setSearchQuery] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [activeFilter, setActiveFilter] = useState<"all" | "video" | "image">(
		filterByType
	);

	useEffect(() => {
		fetchFiles();
	}, []);

	const fetchFiles = async () => {
		try {
			setLoading(true);
			setError(null);
			const userVideos = await getUserVideos();

			// Filter only files with valid URLs
			const validFiles = userVideos.filter((file) => file.videoUrl);
			setFiles(validFiles);
		} catch (err) {
			setError("Failed to load files from library");
			console.error("Media library fetch error:", err);
		} finally {
			setLoading(false);
		}
	};

	const getFileType = (file: SerializedVideo): "video" | "image" => {
		// For now, all files in our schema are videos
		// In future, you can check contentType or add a fileType field
		if (file.contentType?.startsWith("image/")) {
			return "image";
		}
		return "video";
	};

	const filteredFiles = files.filter((file) => {
		// Search filter
		const matchesSearch =
			file.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
			file.listTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
			(file.description &&
				file.description.toLowerCase().includes(searchQuery.toLowerCase()));

		// Type filter
		const fileType = getFileType(file);
		const matchesType = activeFilter === "all" || activeFilter === fileType;

		return matchesSearch && matchesType;
	});

	const getFileTypeIcon = (file: SerializedVideo) => {
		const fileType = getFileType(file);
		return fileType === "image" ? (
			<ImageIcon className="h-4 w-4 text-blue-500" />
		) : (
			<VideoIcon className="h-4 w-4 text-purple-500" />
		);
	};

	const getFileTypeBadge = (file: SerializedVideo) => {
		const fileType = getFileType(file);
		return (
			<Badge
				variant="secondary"
				className={`text-xs ${
					fileType === "image"
						? "bg-blue-50 text-blue-700"
						: "bg-purple-50 text-purple-700"
				}`}>
				{fileType === "image" ? "Image" : "Video"}
			</Badge>
		);
	};

	const isFileSelected = (fileId: string) => {
		return selectedFileIds.includes(fileId);
	};

	const handleSelectFile = (file: SerializedVideo) => {
		onSelectFile?.(file);
	};

	const formatDuration = (duration: number | null) => {
		if (!duration) return null;
		const mins = Math.floor(duration / 60);
		const secs = Math.floor(duration % 60);
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	const formatFileSize = (sizeInBytes: number | null) => {
		if (!sizeInBytes) return null;
		const sizeInMB = sizeInBytes / (1024 * 1024);
		return `${sizeInMB.toFixed(1)} MB`;
	};

	const getFileStats = () => {
		const videoCount = filteredFiles.filter(
			(file) => getFileType(file) === "video"
		).length;
		const imageCount = filteredFiles.filter(
			(file) => getFileType(file) === "image"
		).length;
		return { videoCount, imageCount, totalCount: filteredFiles.length };
	};

	const stats = getFileStats();

	if (loading) {
		return (
			<Card className={className}>
				<CardContent className="flex items-center justify-center py-12">
					<div className="text-center">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
						<p className="text-muted-foreground">Loading media library...</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	if (error) {
		return (
			<Card className={className}>
				<CardContent className="flex items-center justify-center py-12">
					<div className="text-center">
						<p className="text-destructive mb-4">{error}</p>
						<Button variant="outline" onClick={fetchFiles}>
							Retry
						</Button>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<div className={`space-y-4 ${className}`}>
			{/* Header with Search and Filters */}
			<Card>
				<CardHeader className="pb-4">
					<div className="flex items-center justify-between">
						<div>
							<CardTitle className="flex items-center gap-2">
								<FolderIcon className="h-5 w-5" />
								Media Library
							</CardTitle>
							<CardDescription>
								{stats.totalCount} files total • {stats.videoCount} videos •{" "}
								{stats.imageCount} images
							</CardDescription>
						</div>
						<Button variant="outline" onClick={fetchFiles} size="sm">
							Refresh
						</Button>
					</div>
				</CardHeader>
				<CardContent className="space-y-4">
					{/* Search */}
					<div className="relative">
						<SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
						<Input
							placeholder="Search files by name, category, or description..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className="pl-10"
						/>
					</div>

					{/* Type Filter */}
					<Tabs
						value={activeFilter}
						onValueChange={(value) => setActiveFilter(value as any)}>
						<TabsList className="grid w-full grid-cols-3">
							<TabsTrigger value="all" className="gap-2">
								<FolderIcon className="h-4 w-4" />
								All Files ({stats.totalCount})
							</TabsTrigger>
							<TabsTrigger value="video" className="gap-2">
								<VideoIcon className="h-4 w-4" />
								Videos ({stats.videoCount})
							</TabsTrigger>
							<TabsTrigger value="image" className="gap-2">
								<ImageIcon className="h-4 w-4" />
								Images ({stats.imageCount})
							</TabsTrigger>
						</TabsList>
					</Tabs>
				</CardContent>
			</Card>

			{/* Files Grid */}
			{filteredFiles.length === 0 ? (
				<Card>
					<CardContent className="flex items-center justify-center py-12">
						<div className="text-center">
							<FolderIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
							<h3 className="text-lg font-semibold mb-2">No files found</h3>
							<p className="text-muted-foreground">
								{searchQuery
									? "Try adjusting your search criteria"
									: `No ${
											activeFilter === "all" ? "files" : activeFilter + "s"
									  } in your library yet`}
							</p>
						</div>
					</CardContent>
				</Card>
			) : (
				<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{filteredFiles.map((file) => {
						const isSelected = isFileSelected(file.id);
						const fileType = getFileType(file);
						const duration = formatDuration(file.duration);
						const fileSize = formatFileSize(file.fileSize);

						return (
							<Card
								key={file.id}
								className={`cursor-pointer transition-all hover:shadow-md ${
									isSelected ? "border-primary ring-2 ring-primary/20" : ""
								}`}
								onClick={() => handleSelectFile(file)}>
								<CardHeader className="pb-3">
									<div className="flex items-start justify-between gap-2">
										<div className="flex-1 min-w-0">
											<CardTitle className="text-sm line-clamp-1 flex items-center gap-2">
												{getFileTypeIcon(file)}
												{file.title}
											</CardTitle>
											<CardDescription className="text-xs mt-1">
												{file.listTitle}
											</CardDescription>
										</div>
										{isSelected && (
											<Badge variant="default" className="gap-1 shrink-0">
												<CheckIcon className="h-3 w-3" />
											</Badge>
										)}
									</div>
								</CardHeader>
								<CardContent className="pb-3">
									<div className="space-y-3">
										{/* Thumbnail */}
										{file.thumbnailUrl && (
											<div className="relative aspect-video rounded-md overflow-hidden bg-muted">
												{/* eslint-disable-next-line @next/next/no-img-element */}
												<img
													src={file.thumbnailUrl}
													alt={file.title}
													className="object-cover w-full h-full"
												/>
												<div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
													<EyeIcon className="h-6 w-6 text-white" />
												</div>
											</div>
										)}

										{/* File Metadata */}
										<div className="space-y-2">
											<div className="flex flex-wrap items-center gap-1">
												{getFileTypeBadge(file)}
												{duration && (
													<Badge variant="outline" className="text-xs">
														{duration}
													</Badge>
												)}
												{fileSize && (
													<Badge variant="outline" className="text-xs">
														{fileSize}
													</Badge>
												)}
											</div>

											<div className="flex items-center gap-1 text-xs text-muted-foreground">
												<CalendarIcon className="h-3 w-3" />
												{new Date(file.createdAt).toLocaleDateString()}
											</div>

											{file.description && (
												<p className="text-xs text-muted-foreground line-clamp-2">
													{file.description}
												</p>
											)}
										</div>

										{/* Actions */}
										{showActions && (
											<div className="flex items-center gap-2">
												<Button
													variant={isSelected ? "secondary" : "default"}
													size="sm"
													className="flex-1 gap-2"
													onClick={(e) => {
														e.stopPropagation();
														handleSelectFile(file);
													}}>
													<CheckIcon className="h-4 w-4" />
													{isSelected ? "Selected" : "Select"}
												</Button>
												{file.videoUrl && (
													<Button
														variant="outline"
														size="sm"
														className="gap-1 px-3"
														onClick={(e) => {
															e.stopPropagation();
															window.open(file.videoUrl!, "_blank");
														}}
														title="View file">
														<EyeIcon className="h-4 w-4" />
													</Button>
												)}
											</div>
										)}
									</div>
								</CardContent>
							</Card>
						);
					})}
				</div>
			)}
		</div>
	);
}
