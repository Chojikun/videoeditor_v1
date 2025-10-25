"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { saveManualInstagramCredentials, validatePlatformConnection, getSocialMediaAccounts } from "@/lib/actions/social-media-auth";

export function InstagramCredentialsForm() {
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

    const appId = formData.get("appId") as string;
    const appSecret = formData.get("appSecret") as string;
    const accessToken = formData.get("accessToken") as string;
    const instagramBusinessAccountId = formData.get("instagramBusinessAccountId") as string;
    const facebookPageId = formData.get("facebookPageId") as string;
    const expiresIn = parseInt(formData.get("expiresIn") as string) || 5184000;

    startTransition(async () => {
      try {
        const result = await saveManualInstagramCredentials({
          appId,
          appSecret,
          accessToken,
          instagramBusinessAccountId,
          facebookPageId,
          expiresIn,
        });

        if (!result.success) {
          setError(result.error || "Failed to save credentials");
          return;
        }

        setSuccess(`Instagram credentials saved successfully! Username: @${result.data?.username || "Unknown"}`);
        
        // Fetch the account to get its ID
        const accountsResult = await getSocialMediaAccounts();
        if (accountsResult.success) {
          const instagramAccount = accountsResult.data.find(acc => acc.platform === "instagram");
          if (instagramAccount?.id) {
            setSavedAccountId(instagramAccount.id);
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
        const result = await validatePlatformConnection(savedAccountId, "instagram");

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
        <CardTitle>Instagram OAuth Credentials</CardTitle>
        <CardDescription>Enter your Facebook/Instagram app credentials and OAuth tokens</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={handleSave} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="appId">App ID *</Label>
            <Input
              id="appId"
              name="appId"
              placeholder="Enter your Facebook App ID"
              required
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="appSecret">App Secret *</Label>
            <Input
              id="appSecret"
              name="appSecret"
              type="password"
              placeholder="Enter your Facebook App Secret"
              required
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="accessToken">Access Token *</Label>
            <Input
              id="accessToken"
              name="accessToken"
              placeholder="Enter your Instagram/Facebook Access Token"
              required
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="instagramBusinessAccountId">Instagram Business Account ID *</Label>
            <Input
              id="instagramBusinessAccountId"
              name="instagramBusinessAccountId"
              placeholder="Enter your Instagram Business Account ID"
              required
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="facebookPageId">Facebook Page ID *</Label>
            <Input
              id="facebookPageId"
              name="facebookPageId"
              placeholder="Enter your Facebook Page ID"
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
              placeholder="5184000"
              defaultValue="5184000"
              disabled={isPending}
            />
            <p className="text-xs text-muted-foreground">Default: 5184000 seconds (60 days)</p>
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

