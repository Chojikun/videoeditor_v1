import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { HeaderAuthButtons } from "@/components/auth-buttons";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Video Editor",
  description: "A modern video editing application built with Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        elements: {
          modalContent: "bg-background border border-border",
          modalCloseButton: "text-foreground hover:text-foreground/80",
          card: "bg-background border border-border shadow-lg",
          headerTitle: "text-foreground",
          headerSubtitle: "text-muted-foreground",
          formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
          formFieldInput: "bg-input border-border text-foreground",
          footerActionText: "text-muted-foreground",
          footerActionLink: "text-primary hover:text-primary/90",
          identityPreviewText: "text-foreground",
          identityPreviewEditButton: "text-primary hover:text-primary/90",
        }
      }}
    >
      <html lang="en" className="dark">
        <body
          className={`${poppins.variable} antialiased font-sans`}
        >
          <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
            <div className="container flex h-14 items-center justify-between px-4">
              <div className="flex items-center space-x-6">
                <Link href="/" className="text-lg font-semibold hover:text-primary transition-colors">
                  Video Editor
                </Link>
                <SignedIn>
                  <nav className="hidden md:flex items-center space-x-4">
                    <Link 
                      href="/dashboard" 
                      className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Dashboard
                    </Link>
                    <Link 
                      href="/generate" 
                      className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      AI Video Generator
                    </Link>
                  </nav>
                </SignedIn>
              </div>
              <div className="flex items-center space-x-4">
                <SignedOut>
                  <HeaderAuthButtons />
                </SignedOut>
                <SignedIn>
                  <UserButton 
                    afterSignOutUrl="/"
                    appearance={{
                      elements: {
                        avatarBox: "h-8 w-8"
                      }
                    }}
                  />
                </SignedIn>
              </div>
            </div>
          </header>
          <main className="flex-1">
            {children}
          </main>
        </body>
      </html>
    </ClerkProvider>
  );
}
