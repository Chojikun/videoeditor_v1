"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { saveManualYouTubeCredentials, validatePlatformConnection, getSocialMediaAccounts } from "@/lib/actions/social-media-auth";

export function YouTubeCredentialsForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [savedAccountId, setSavedAccountId] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{ isValid: boolean; message: string } | null>(null);

  const handleSave = (formData: FormData) => {
    setError(null);
    setSuccess(null);
    setValidationResult(null);

    const clientId = formData.get("clientId") as string;
    const clientSecret = formData.get("clientSecret") as string;
    const accessToken = formData.get("accessToken") as string;
    const refreshToken = formData.get("refreshToken") as string;
    const expiresIn = parseInt(formData.get("expiresIn") as string) || 3600;

    startTransition(async () => {
      try {
        const result = await saveManualYouTubeCredentials({
          clientId,
          clientSecret,
          accessToken,
          refreshToken,
          expiresIn,
        });

        if (!result.success) {
          setError(result.error || "Failed to save credentials");
          return;
        }

        setSuccess(`YouTube credentials saved successfully! Channel: ${result.data?.channelName || "Unknown"}`);
        
        // Fetch the account to get its ID
        const accountsResult = await getSocialMediaAccounts();
        if (accountsResult.success) {
          const youtubeAccount = accountsResult.data.find(acc => acc.platform === "youtube");
          if (youtubeAccount?.id) {
            setSavedAccountId(youtubeAccount.id);
          }
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : "Failed to save credentials");
      }
    });
  };

  const handleValidate = () => {
    if (!savedAccountId) {
      setError("Please save credentials first before validating");
      return;
    }

    setError(null);
    setValidationResult(null);

    startTransition(async () => {
      try {
        const result = await validatePlatformConnection(savedAccountId, "youtube");

        if (!result.success) {
          setError(result.error || "Failed to validate connection");
          return;
        }

        setValidationResult({
          isValid: result.data.isValid,
          message: result.data.message,
        });
      } catch (error) {
        setError(error instanceof Error ? error.message : "Failed to validate connection");
      }
    });
  };

  const handleGoBack = () => {
    router.push("/dashboard/social-media");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>YouTube OAuth Credentials</CardTitle>
        <CardDescription>Enter your Google OAuth credentials and YouTube tokens</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={handleSave} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="clientId">Client ID *</Label>
            <Input
              id="clientId"
              name="clientId"
              placeholder="Enter your Google OAuth Client ID"
              required
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="clientSecret">Client Secret *</Label>
            <Input
              id="clientSecret"
              name="clientSecret"
              type="password"
              placeholder="Enter your Google OAuth Client Secret"
              required
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="accessToken">Access Token *</Label>
            <Input
              id="accessToken"
              name="accessToken"
              placeholder="Enter your YouTube Access Token"
              required
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="refreshToken">Refresh Token *</Label>
            <Input
              id="refreshToken"
              name="refreshToken"
              placeholder="Enter your YouTube Refresh Token"
              required
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expiresIn">Expires In (seconds)</Label>
            <Input
              id="expiresIn"
              name="expiresIn"
              type="number"
              placeholder="3600"
              defaultValue="3600"
              disabled={isPending}
            />
            <p className="text-xs text-muted-foreground">Default: 3600 seconds (1 hour)</p>
          </div>

          {error && (
            <div className="border-l-4 border-red-500 bg-red-50 p-4 rounded">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {success && (
            <div className="border-l-4 border-green-500 bg-green-50 p-4 rounded">
              <p className="text-sm text-green-800">{success}</p>
            </div>
          )}

          {validationResult && (
            <div className={`border-l-4 p-4 rounded ${
              validationResult.isValid 
                ? "border-green-500 bg-green-50" 
                : "border-red-500 bg-red-50"
            }`}>
              <p className={`text-sm ${
                validationResult.isValid ? "text-green-800" : "text-red-800"
              }`}>
                {validationResult.isValid ? "✅ " : "❌ "}
                {validationResult.message}
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <Button type="submit" disabled={isPending} className="flex-1">
              {isPending ? "Saving..." : "Save Credentials"}
            </Button>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleValidate}
          disabled={isPending || !savedAccountId}
          className="flex-1"
        >
          {isPending ? "Validating..." : "Validate Connection"}
        </Button>
        <Button type="button" variant="secondary" onClick={handleGoBack} className="flex-1">
          Back to Social Media
        </Button>
      </CardFooter>
    </Card>
  );
}

