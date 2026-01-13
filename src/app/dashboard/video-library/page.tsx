import VideoLibraryPage from "@/views/video_library";

// "use client";

// import dynamic from "next/dynamic";

// const VideoLibraryPage = dynamic(() => import("@/views/video_library"), {
// 	ssr: false,
// });

export default async function VideoLibrary() {
	return <VideoLibraryPage />;
}
