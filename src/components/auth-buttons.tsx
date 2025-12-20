"use client"

import { SignIn, SignUp } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface AuthButtonsProps {
  showSignIn?: boolean;
  showSignUp?: boolean;
  variant?: "default" | "outline";
  size?: "default" | "sm" | "lg";
}

export function AuthButtons({ 
  showSignIn = true, 
  showSignUp = true, 
  variant = "default",
  size = "default" 
}: AuthButtonsProps) {
  const router = useRouter();
  const [signInOpen, setSignInOpen] = useState(false);
  const [signUpOpen, setSignUpOpen] = useState(false);

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center">
      {showSignIn && (
        <Dialog open={signInOpen} onOpenChange={setSignInOpen}>
          <DialogTrigger asChild>
            <Button variant={variant === "default" ? "default" : "outline"} size={size}>
              Sign In
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogTitle className="sr-only">Sign In</DialogTitle>
            <SignIn 
              routing="hash"
              forceRedirectUrl="/dashboard"
              signUpForceRedirectUrl="/dashboard"
              fallbackRedirectUrl="/dashboard"
              signUpFallbackRedirectUrl="/dashboard"
              afterSignInUrl="/dashboard"
              afterSignUpUrl="/dashboard"
              appearance={{
                baseTheme: dark,
                elements: {
                  rootBox: "w-full",
                  card: "bg-background border-0 shadow-none w-full",
                  headerTitle: "text-foreground",
                  headerSubtitle: "text-muted-foreground",
                  socialButtonsBlockButton: "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-border",
                  formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
                  formFieldInput: "bg-input border-border text-foreground",
                  footerActionText: "text-muted-foreground",
                  footerActionLink: "text-primary hover:text-primary/90",
                  identityPreviewText: "text-foreground",
                  identityPreviewEditButton: "text-primary hover:text-primary/90",
                }
              }}
            />
          </DialogContent>
        </Dialog>
      )}
      
      {showSignUp && (
        <Dialog open={signUpOpen} onOpenChange={setSignUpOpen}>
          <DialogTrigger asChild>
            <Button variant={variant === "default" ? "outline" : "default"} size={size}>
              Sign Up
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogTitle className="sr-only">Sign Up</DialogTitle>
            <SignUp 
              routing="hash"
              forceRedirectUrl="/dashboard"
              signInForceRedirectUrl="/dashboard"
              fallbackRedirectUrl="/dashboard"
              signInFallbackRedirectUrl="/dashboard"
              afterSignInUrl="/dashboard"
              afterSignUpUrl="/dashboard"
              appearance={{
                baseTheme: dark,
                elements: {
                  rootBox: "w-full",
                  card: "bg-background border-0 shadow-none w-full",
                  headerTitle: "text-foreground",
                  headerSubtitle: "text-muted-foreground",
                  socialButtonsBlockButton: "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-border",
                  formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
                  formFieldInput: "bg-input border-border text-foreground",
                  footerActionText: "text-muted-foreground",
                  footerActionLink: "text-primary hover:text-primary/90",
                  identityPreviewText: "text-foreground",
                  identityPreviewEditButton: "text-primary hover:text-primary/90",
                }
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

interface HeaderAuthButtonsProps {
  className?: string;
}

export function HeaderAuthButtons({ className }: HeaderAuthButtonsProps) {
  const [signInOpen, setSignInOpen] = useState(false);
  const [signUpOpen, setSignUpOpen] = useState(false);

  return (
    <div className={`flex items-center space-x-4 ${className || ""}`}>
      <Dialog open={signInOpen} onOpenChange={setSignInOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">
            Sign In
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogTitle className="sr-only">Sign In</DialogTitle>
          <SignIn 
            routing="hash"
            forceRedirectUrl="/dashboard"
            signUpForceRedirectUrl="/dashboard"
            fallbackRedirectUrl="/dashboard"
            signUpFallbackRedirectUrl="/dashboard"
            afterSignInUrl="/dashboard"
            afterSignUpUrl="/dashboard"
            appearance={{
              baseTheme: dark,
              elements: {
                rootBox: "w-full",
                card: "bg-background border-0 shadow-none w-full",
                headerTitle: "text-foreground",
                headerSubtitle: "text-muted-foreground",
                socialButtonsBlockButton: "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-border",
                formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
                formFieldInput: "bg-input border-border text-foreground",
                footerActionText: "text-muted-foreground",
                footerActionLink: "text-primary hover:text-primary/90",
                identityPreviewText: "text-foreground",
                identityPreviewEditButton: "text-primary hover:text-primary/90",
              }
            }}
          />
        </DialogContent>
      </Dialog>
      
      <Dialog open={signUpOpen} onOpenChange={setSignUpOpen}>
        <DialogTrigger asChild>
          <Button>
            Sign Up
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogTitle className="sr-only">Sign Up</DialogTitle>
          <SignUp 
            routing="hash"
            forceRedirectUrl="/dashboard"
            signInForceRedirectUrl="/dashboard"
            fallbackRedirectUrl="/dashboard"
            signInFallbackRedirectUrl="/dashboard"
            afterSignInUrl="/dashboard"
            afterSignUpUrl="/dashboard"
            appearance={{
              baseTheme: dark,
              elements: {
                rootBox: "w-full",
                card: "bg-background border-0 shadow-none w-full",
                headerTitle: "text-foreground",
                headerSubtitle: "text-muted-foreground",
                socialButtonsBlockButton: "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-border",
                formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
                formFieldInput: "bg-input border-border text-foreground",
                footerActionText: "text-muted-foreground",
                footerActionLink: "text-primary hover:text-primary/90",
                identityPreviewText: "text-foreground",
                identityPreviewEditButton: "text-primary hover:text-primary/90",
              }
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
