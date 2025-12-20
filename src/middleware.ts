import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
	"/dashboard(.*)",
	"/api/video-lists(.*)",
	"/api/videos(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
	if (isProtectedRoute(req)) {
		const { userId } = await auth();
		// If not authenticated, redirect to home page (which has sign-in)
		if (!userId) {
			const homeUrl = new URL("/", req.url);
			return NextResponse.redirect(homeUrl);
		}
	}
}, {
	// Disable default Clerk redirects to /sign-in and /sign-up
	// Since we're using modal-based authentication
	signInUrl: "/",
	signUpUrl: "/",
});

export const config = {
	matcher: [
		// Skip Next.js internals and all static files, unless found in search params
		"/((?!_next|[^?]*.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
		// Always run for API routes
		"/(api|trpc)(.*)",
	],
};
