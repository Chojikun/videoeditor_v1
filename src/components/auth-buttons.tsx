"use client"

import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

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
  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center">
      {showSignIn && (
        <SignInButton 
          mode="modal"
          forceRedirectUrl="/dashboard"
          signUpForceRedirectUrl="/dashboard"
        >
          <Button variant={variant === "default" ? "default" : "outline"} size={size}>
            Sign In
          </Button>
        </SignInButton>
      )}
      
      {showSignUp && (
        <SignUpButton 
          mode="modal"
          forceRedirectUrl="/dashboard"
          signInForceRedirectUrl="/dashboard"
        >
          <Button variant={variant === "default" ? "outline" : "default"} size={size}>
            Sign Up
          </Button>
        </SignUpButton>
      )}
    </div>
  );
}

interface HeaderAuthButtonsProps {
  className?: string;
}

export function HeaderAuthButtons({ className }: HeaderAuthButtonsProps) {
  return (
    <div className={`flex items-center space-x-4 ${className || ""}`}>
      <SignInButton 
        mode="modal"
        forceRedirectUrl="/dashboard"
        signUpForceRedirectUrl="/dashboard"
      >
        <Button variant="outline">
          Sign In
        </Button>
      </SignInButton>
      <SignUpButton 
        mode="modal"
        forceRedirectUrl="/dashboard"
        signInForceRedirectUrl="/dashboard"
      >
        <Button>
          Sign Up
        </Button>
      </SignUpButton>
    </div>
  );
}
