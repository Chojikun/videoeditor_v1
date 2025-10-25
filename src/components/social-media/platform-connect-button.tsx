"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { Platform } from "@/lib/validations/social-media-auth";

interface PlatformConnectButtonProps {
  platform: Platform;
  isConnected: boolean;
  onDisconnect?: () => void;
  disabled?: boolean;
}

const PLATFORM_CONFIG = {
  tiktok: {
    name: "TikTok",
    color: "bg-black hover:bg-gray-900",
    icon: "🎵",
    connectPath: "/dashboard/social-media/connect/tiktok",
  },
  youtube: {
    name: "YouTube",
    color: "bg-red-600 hover:bg-red-700",
    icon: "▶️",
    connectPath: "/dashboard/social-media/connect/youtube",
  },
  instagram: {
    name: "Instagram",
    color: "bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 hover:from-purple-700 hover:via-pink-700 hover:to-orange-700",
    icon: "📷",
    connectPath: "/dashboard/social-media/connect/instagram",
  },
};

export function PlatformConnectButton({
  platform,
  isConnected,
  onDisconnect,
  disabled,
}: PlatformConnectButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const config = PLATFORM_CONFIG[platform];

  const handleConnect = () => {
    setIsLoading(true);
    router.push(config.connectPath);
  };

  const handleDisconnect = () => {
    if (onDisconnect) {
      onDisconnect();
    }
  };

  if (isConnected) {
    return (
      <Button
        variant="outline"
        onClick={handleDisconnect}
        disabled={disabled || isLoading}
        className="w-full"
      >
        <span className="mr-2">{config.icon}</span>
        Disconnect {config.name}
      </Button>
    );
  }

  return (
    <Button
      onClick={handleConnect}
      disabled={disabled || isLoading}
      className={`w-full text-white ${config.color}`}
    >
      <span className="mr-2">{config.icon}</span>
      {isLoading ? "Connecting..." : `Connect ${config.name}`}
    </Button>
  );
}

