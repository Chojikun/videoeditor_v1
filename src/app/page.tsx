import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { AuthButtons } from "@/components/auth-buttons";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import LandingPage from "@/views/landing";

export default async function Home() {
	// Redirect authenticated users to dashboard
	// const { userId } = await auth();

	// if (userId) {
	// 	redirect("/dashboard");
	// }

	return <LandingPage />;
}
