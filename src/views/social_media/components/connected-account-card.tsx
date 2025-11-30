"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  disconnectSocialMediaAccount,
  refreshAccountToken,
} from "@/lib/actions/social-media-auth";
import type { Platform } from "@/lib/validations/social-media-auth";

interface ConnectedAccountCardProps {
  id: string;
  platform: Platform;
  platformUsername?: string;
  expiresAt: Date;
  lastRefreshed: Date;
  isActive: boolean;
  lastError?: {
    message: string;
    code: string;
    timestamp: Date;
  };
  onDisconnect?: () => void;
  onRefresh?: () => void;
}

const PLATFORM_CONFIG = {
  tiktok: {
    name: "TikTok",
    icon: "🎵",
    color: "black",
  },
  youtube: {
    name: "YouTube",
    icon: "▶️",
    color: "red",
  },
  instagram: {
    name: "Instagram",
    icon: "📷",
    color: "purple",
  },
};

export function ConnectedAccountCard({
  id,
  platform,
  platformUsername,
  expiresAt,
  lastRefreshed,
  isActive,
  lastError,
  onDisconnect,
  onRefresh,
}: ConnectedAccountCardProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const config = PLATFORM_CONFIG[platform];

  const isExpired = new Date(expiresAt) < new Date();
  const expiresInDays = Math.floor(
    (new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      const result = await refreshAccountToken(id);

      if (!result.success) {
        throw new Error(result.error);
      }

      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      console.error("Failed to refresh token:", error);
      alert("Failed to refresh token. Please try reconnecting the account.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm(`Are you sure you want to disconnect your ${config.name} account?`)) {
      return;
    }

    try {
      setIsDisconnecting(true);
      const result = await disconnectSocialMediaAccount({
        accountId: id,
        platform,
      });

      if (!result.success) {
        throw new Error(result.error);
      }

      if (onDisconnect) {
        onDisconnect();
      }
    } catch (error) {
      console.error("Failed to disconnect account:", error);
      alert("Failed to disconnect account. Please try again.");
    } finally {
      setIsDisconnecting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="text-2xl">{config.icon}</span>
            <span>{config.name}</span>
          </CardTitle>
          {isActive && !isExpired ? (
            <Badge variant="default">Connected</Badge>
          ) : isExpired ? (
            <Badge variant="destructive">Expired</Badge>
          ) : (
            <Badge variant="secondary">Inactive</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Account Info */}
        {platformUsername && (
          <div>
            <p className="text-sm text-muted-foreground">Username</p>
            <p className="font-medium">@{platformUsername}</p>
          </div>
        )}

        {/* Token Expiration */}
        <div>
          <p className="text-sm text-muted-foreground">Token Status</p>
          {isExpired ? (
            <p className="text-red-600 font-medium">
              Expired {Math.abs(expiresInDays)} days ago
            </p>
          ) : (
            <p className="font-medium">
              Expires in {expiresInDays} days
            </p>
          )}
        </div>

        {/* Last Refreshed */}
        <div>
          <p className="text-sm text-muted-foreground">Last Refreshed</p>
          <p className="font-medium">
            {new Date(lastRefreshed).toLocaleDateString()}
          </p>
        </div>

        {/* Error Display */}
        {lastError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600 font-medium">Error</p>
            <p className="text-sm text-red-700">{lastError.message}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={isRefreshing || isDisconnecting}
            className="flex-1"
          >
            {isRefreshing ? "Refreshing..." : "Refresh Token"}
          </Button>
          <Button
            variant="destructive"
            onClick={handleDisconnect}
            disabled={isRefreshing || isDisconnecting}
            className="flex-1"
          >
            {isDisconnecting ? "Disconnecting..." : "Disconnect"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

