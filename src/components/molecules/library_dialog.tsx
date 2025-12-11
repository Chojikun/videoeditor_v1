"use client";

import { useState, useEffect } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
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
	FolderIcon,
	SearchIcon,
	ImageIcon,
	VideoIcon,
	CheckIcon,
	DownloadIcon,
	EyeIcon,
	PlayIcon,
} from "lucide-react";
import { getUserVideos } from "@/lib/actions/video-actions";
import type { SerializedVideo } from "@/types/video";
import { UploadMediaForm } from "../forms/upload-form";
import { Folder } from "remotion";

interface LibraryDialogProps {
	children?: React.ReactNode;
	onSelect?: (files: SerializedVideo | SerializedVideo[]) => void;
	selectedFileIds?: string[];
	title?: string;
	description?: string;
	fileType?: "all" | "video" | "image";
	multiSelect?: boolean;
}

export function LibraryDialog({
	fileType = "all",
	children,
	onSelect,
	selectedFileIds = [],
	title = "Media Library",
	description = "Browse and select files from your library",
	multiSelect = false,
}: LibraryDialogProps) {
	const [open, setOpen] = useState(false);
	const [files, setFiles] = useState<SerializedVideo[]>([]);
	const [loading, setLoading] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [activeFilter, setActiveFilter] = useState<"all" | "video" | "image">(
		fileType
	);
	// Temporary state untuk menyimpan ID file yang dipilih
	const [tempSelectedIds, setTempSelectedIds] = useState<string[]>([]);

	useEffect(() => {
		if (open) {
			fetchFiles();
			// Initialize temp selected IDs dengan selectedFileIds saat ini, filter duplicates
			const uniqueSelectedIds = [...new Set(selectedFileIds)];
			setTempSelectedIds(uniqueSelectedIds);
		}
	}, [open, selectedFileIds]);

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
			console.error("Library fetch error:", err);
		} finally {
			setLoading(false);
		}
	};

	const filteredFiles = files.filter((file) => {
		// Search filter
		const matchesSearch =
			file.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
			file.listTitle.toLowerCase().includes(searchQuery.toLowerCase());

		// Type filter - for now, we'll treat all as videos since we only have videos in schema
		// In the future, you can add a fileType field to distinguish images
		const matchesType = activeFilter === "all" || activeFilter === "video"; // All current files are videos

		return matchesSearch && matchesType;
	});

	const getFileTypeIcon = (file: SerializedVideo) => {
		// For now, all files are videos. In future, check file extension or fileType field
		return <VideoIcon className="h-4 w-4" />;
	};

	const getFileTypeBadge = (file: SerializedVideo) => {
		// For now, all files are videos
		return (
			<Badge variant="secondary" className="text-xs">
				Video
			</Badge>
		);
	};

	const isFileSelected = (fileId: string) => {
		if (multiSelect) {
			return tempSelectedIds.includes(fileId);
		}
		return selectedFileIds.includes(fileId);
	};

	const handleSelectFile = (file: SerializedVideo) => {
		if (multiSelect) {
			// Toggle selection dalam temp state dengan filter duplicates
			setTempSelectedIds((prev) => {
				if (prev.includes(file.id)) {
					// Remove dari selection
					return prev.filter((id) => id !== file.id);
				} else {
					// Add ke selection, pastikan tidak ada duplikasi
					const newSelection = [...prev, file.id];
					return [...new Set(newSelection)]; // Remove duplicates
				}
			});
		} else {
			// Single select mode - langsung call onSelect dengan single file
			onSelect?.(file);
			setOpen(false);
		}
	};

	const handleSubmitSelection = () => {
		if (multiSelect && onSelect) {
			// Filter duplicates dari tempSelectedIds sebelum submit
			const uniqueSelectedIds = [...new Set(tempSelectedIds)];

			// Find file objects berdasarkan unique selected IDs
			const selectedFiles = files.filter((file) =>
				uniqueSelectedIds.includes(file.id)
			);

			// Kirim array of files untuk multi select
			onSelect(selectedFiles);
			setOpen(false);
		}
	};

	const handleCancelSelection = () => {
		// Reset temp state ke original selection, filter duplicates
		const uniqueSelectedIds = [...new Set(selectedFileIds)];
		setTempSelectedIds(uniqueSelectedIds);
		setOpen(false);
	};

	const formatDuration = (duration: number | null) => {
		if (!duration) return "Unknown";
		const mins = Math.floor(duration / 60);
		const secs = Math.floor(duration % 60);
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	const formatFileSize = (sizeInBytes: number | null) => {
		if (!sizeInBytes) return "Unknown";
		const sizeInMB = sizeInBytes / (1024 * 1024);
		return `${sizeInMB.toFixed(1)} MB`;
	};
	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<div className="flex">
					{children || (
						<Button variant="outline" className="gap-2 w-full">
							<FolderIcon className="h-4 w-4" />
							Open Library
						</Button>
					)}
					{/* {selectedFileIds.length > 0 && (
						<div>
							<span>{selectedFileIds.length} Selected</span>
						</div>
					)} */}
				</div>
			</DialogTrigger>
			<DialogContent className="min-w-6xl max-h-[80vh] overflow-hidden flex flex-col">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<FolderIcon className="h-5 w-5" />
						{title}
					</DialogTitle>
					<DialogDescription>{description}</DialogDescription>
				</DialogHeader>

				<div className="flex-1 overflow-auto">
					<div className="space-y-4 pb-20">
						{/* Search and Filter */}
						<div className="space-y-3">
							<div className="flex gap-2">
								<div className="relative w-full">
									<SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
									<Input
										placeholder="Search files..."
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
										className="pl-10"
									/>
								</div>
								<div>
									<UploadMediaForm defaultValue={activeFilter} />
								</div>
							</div>

							{/* Type Filter */}
							{fileType === "all" && (
								<Tabs
									value={activeFilter}
									onValueChange={(value) => setActiveFilter(value as any)}>
									<TabsList className="grid w-full grid-cols-3">
										<TabsTrigger value="all" className="gap-2">
											<FolderIcon className="h-4 w-4" />
											All Files
										</TabsTrigger>
										<TabsTrigger value="video" className="gap-2">
											<VideoIcon className="h-4 w-4" />
											Videos
										</TabsTrigger>
										<TabsTrigger value="image" className="gap-2">
											<ImageIcon className="h-4 w-4" />
											Images
										</TabsTrigger>
									</TabsList>
								</Tabs>
							)}
						</div>

						{/* Loading State */}
						{loading && (
							<div className="flex items-center justify-center py-12">
								<div className="text-center">
									<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
									<p className="text-muted-foreground">Loading library...</p>
								</div>
							</div>
						)}

						{/* Error State */}
						{error && (
							<div className="flex items-center justify-center py-12">
								<div className="text-center">
									<p className="text-destructive">{error}</p>
									<Button
										variant="outline"
										onClick={fetchFiles}
										className="mt-4">
										Try Again
									</Button>
								</div>
							</div>
						)}

						{/* Files Display */}
						{!loading && !error && (
							<>
								{filteredFiles.length === 0 ? (
									<div className="text-center py-12">
										<FolderIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
										<h3 className="text-lg font-semibold mb-2">
											No files found
										</h3>
										<p className="text-muted-foreground">
											{searchQuery
												? "Try a different search term"
												: `No ${
														activeFilter === "all"
															? "files"
															: activeFilter + "s"
												  } in your library`}
										</p>
									</div>
								) : (
									<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
										{filteredFiles.map((file) => {
											const isSelected = isFileSelected(file.id);

											return (
												<Card
													key={file.id}
													className={`cursor-pointer transition-all hover:shadow-md relative ${
														isSelected
															? "border-primary ring-2 ring-primary/20"
															: ""
													}`}
													onClick={() => handleSelectFile(file)}>
													<CardHeader className="pb-3">
														<div className="flex items-start justify-between gap-2">
															<div className="flex-1 min-w-0">
																<CardTitle className="text-sm line-clamp-1 flex items-center gap-2">
																	<div>{getFileTypeIcon(file)}</div>
																	{file.title}
																</CardTitle>
																<CardDescription className="text-xs mt-1 flex justify-between items-center gap-2">
																	<div className="flex">
																		<FolderIcon className="h-3 w-3 mr-1 mt-0.5 text-muted-foreground" />
																		<span>{file.listTitle}</span>
																	</div>
																	<div className="space-x-1">
																		{getFileTypeBadge(file)}

																		{file.fileSize && (
																			<Badge
																				variant="outline"
																				className="text-xs">
																				{formatFileSize(file.fileSize)}
																			</Badge>
																		)}
																	</div>
																</CardDescription>
															</div>
															{isSelected && (
																<div className="absolute top-3 right-3">
																	<Badge
																		variant="secondary"
																		className="gap-1 shrink-0">
																		<CheckIcon className="h-3 w-3" />
																		Selected
																	</Badge>
																</div>
															)}
														</div>
													</CardHeader>
													<CardContent className="pb-3">
														<div className="space-y-2">
															{/* Video Thumbnail */}
															<div className="relative aspect-video rounded-md overflow-hidden bg-muted group">
																{file.videoUrl ? (
																	<>
																		{file.thumbnailUrl ? (
																			<>
																				{/* eslint-disable-next-line @next/next/no-img-element */}
																				<img
																					src={file.thumbnailUrl}
																					alt={file.title}
																					className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
																				/>
																			</>
																		) : (
																			<>
																				{/* Video element untuk generate thumbnail */}
																				<video
																					src={file.videoUrl}
																					className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
																					muted
																					preload="metadata"
																					onLoadedData={(e) => {
																						// Set current time to get first frame
																						const video =
																							e.target as HTMLVideoElement;
																						video.currentTime = 0.5;
																					}}
																				/>
																			</>
																		)}
																		{/* Play Overlay */}
																		<div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
																			<div
																				className="bg-white/90 rounded-full p-3 transform scale-90 group-hover:scale-100 transition-transform duration-300"
																				onClick={(e) => {
																					e.stopPropagation();
																					window.open(file.videoUrl!, "_blank");
																				}}>
																				<EyeIcon className="h-6 w-6 text-black" />
																			</div>
																		</div>
																	</>
																) : (
																	<div className="w-full h-full flex items-center justify-center bg-muted-foreground/10">
																		<div className="text-center">
																			<VideoIcon className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
																			<span className="text-xs text-muted-foreground">
																				No Preview
																			</span>
																		</div>
																	</div>
																)}{" "}
																{/* Duration Badge */}
																{file.duration && (
																	<div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
																		{formatDuration(file.duration)}
																	</div>
																)}
																{/* Selection Indicator */}
																{/* {isSelected && (
																	<div className="absolute top-2 left-2 bg-primary text-primary-foreground rounded-full p-1">
																		<CheckIcon className="h-3 w-3" />
																	</div>
																)} */}
															</div>{" "}
															{/* File Actions */}
															<div className="flex items-center gap-2">
																<Button
																	variant={isSelected ? "secondary" : "default"}
																	size="sm"
																	className="flex-1 gap-2"
																	onClick={(e) => {
																		e.stopPropagation();
																		handleSelectFile(file);
																	}}>
																	{isSelected ? (
																		<>
																			<CheckIcon className="h-4 w-4" />
																			{multiSelect ? "Selected" : "Selected"}
																		</>
																	) : (
																		<>
																			<CheckIcon className="h-4 w-4" />
																			{multiSelect ? "Select" : "Select"}
																		</>
																	)}
																</Button>
																{/* {file.videoUrl && (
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
																)} */}
															</div>
															{/* File Info */}
															<div className="text-xs text-muted-foreground">
																<div>
																	Created:{" "}
																	{new Date(
																		file.createdAt
																	).toLocaleDateString()}
																</div>
																{file.description && (
																	<div className="line-clamp-2 mt-1">
																		{file.description}
																	</div>
																)}
															</div>
														</div>
													</CardContent>
												</Card>
											);
										})}
									</div>
								)}
							</>
						)}
					</div>

					{/* Submit Section untuk Multi-Select */}
					{multiSelect && (
						<div className="border-t pt-4 mt-4 flex items-center justify-between gap-3 fixed bottom-0 bg-background left-0 right-0 px-6 py-4">
							<div className="text-sm text-muted-foreground">
								{tempSelectedIds.length} file
								{tempSelectedIds.length !== 1 ? "s" : ""} selected
							</div>
							<div className="flex items-center gap-2">
								<Button variant="outline" onClick={handleCancelSelection}>
									Cancel
								</Button>
								<Button
									onClick={handleSubmitSelection}
									disabled={tempSelectedIds.length === 0}
									className="gap-2">
									<CheckIcon className="h-4 w-4" />
									Add Selected ({tempSelectedIds.length})
								</Button>
							</div>
						</div>
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
}
