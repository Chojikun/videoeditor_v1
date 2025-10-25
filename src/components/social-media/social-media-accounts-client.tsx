"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlatformConnectButton } from "./platform-connect-button";
import { ConnectedAccountCard } from "./connected-account-card";
import type { Platform } from "@/lib/validations/social-media-auth";

interface SocialMediaAccountsClientProps {
  accounts: Array<{
    id: string;
    platform: Platform;
    platformUsername?: string;
    isActive: boolean;
    expiresAt: Date;
    lastRefreshed: Date;
    lastError?: {
      message: string;
      code: string;
      timestamp: Date;
    };
  }>;
}

const PLATFORMS: Platform[] = ["tiktok", "youtube", "instagram"];

export function SocialMediaAccountsClient({
  accounts: initialAccounts,
}: SocialMediaAccountsClientProps) {
  const [accounts, setAccounts] = useState(initialAccounts);

  const handleDisconnect = (accountId: string) => {
    setAccounts((prev) => prev.filter((acc) => acc.id !== accountId));
  };

  const handleRefresh = () => {
    // Refresh is handled by server action, page will revalidate
    window.location.reload();
  };

  const connectedPlatforms = new Set(accounts.map((acc) => acc.platform));

  return (
    <div className="space-y-6">
      {/* Connect New Accounts */}
      <Card>
        <CardHeader>
          <CardTitle>Connect Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PLATFORMS.map((platform) => {
              const isConnected = connectedPlatforms.has(platform);
              const account = accounts.find((acc) => acc.platform === platform);

              return (
                <div key={platform}>
                  <PlatformConnectButton
                    platform={platform}
                    isConnected={isConnected}
                    onDisconnect={
                      account
                        ? () => handleDisconnect(account.id)
                        : undefined
                    }
                  />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Connected Accounts */}
      {accounts.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Connected Accounts</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map((account) => (
              <ConnectedAccountCard
                key={account.id}
                id={account.id}
                platform={account.platform}
                platformUsername={account.platformUsername}
                expiresAt={account.expiresAt}
                lastRefreshed={account.lastRefreshed}
                isActive={account.isActive}
                lastError={account.lastError}
                onDisconnect={() => handleDisconnect(account.id)}
                onRefresh={handleRefresh}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {accounts.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <p className="text-2xl mb-2">🔗</p>
            <p className="text-muted-foreground">
              No accounts connected yet. Connect your first social media account above!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

