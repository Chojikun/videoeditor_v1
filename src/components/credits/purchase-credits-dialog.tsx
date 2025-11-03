"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Check } from "lucide-react"
import { CREDIT_PURCHASE_PACKAGES, formatCredits } from "@/lib/constants/credit-costs"

interface PurchaseCreditsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PurchaseCreditsDialog({ open, onOpenChange }: PurchaseCreditsDialogProps) {
  const [loading, setLoading] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);

  async function handlePurchase(packageId: string, priceId: string) {
    setLoading(true);
    setSelectedPackage(packageId);

    try {
      // TODO: Implement Stripe checkout session creation
      // This will redirect to Stripe checkout
      console.log("Initiating purchase for package:", packageId);
      
      // Example implementation:
      // const response = await fetch('/api/checkout/create-session', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ priceId }),
      // });
      // const { url } = await response.json();
      // window.location.href = url;
      
    } catch (error) {
      console.error("Purchase failed:", error);
    } finally {
      setLoading(false);
      setSelectedPackage(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="h-6 w-6 text-primary" />
            Purchase Additional Credits
          </DialogTitle>
          <DialogDescription>
            Buy one-time credit packages that never expire. Perfect for high-volume projects.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {CREDIT_PURCHASE_PACKAGES.map((pkg) => (
            <Card 
              key={pkg.id} 
              className={`relative ${pkg.popular ? 'border-primary shadow-lg' : ''}`}
            >
              {pkg.popular && (
                <Badge 
                  className="absolute -top-3 left-1/2 -translate-x-1/2"
                  variant="default"
                >
                  Most Popular
                </Badge>
              )}
              
              <CardHeader>
                <CardTitle className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{formatCredits(pkg.credits)}</span>
                  <span className="text-sm font-normal text-muted-foreground">credits</span>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Price */}
                <div>
                  <div className="text-3xl font-bold">${pkg.price}</div>
                  <div className="text-sm text-muted-foreground">
                    ${(pkg.price / pkg.credits).toFixed(3)} per credit
                  </div>
                </div>

                {/* Features */}
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span>Never expires</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span>Use across all AI features</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span>Stacks with monthly plan</span>
                  </li>
                </ul>

                {/* Purchase Button */}
                <Button
                  onClick={() => handlePurchase(pkg.id, pkg.priceId)}
                  disabled={loading}
                  className="w-full"
                  variant={pkg.popular ? "default" : "outline"}
                >
                  {loading && selectedPackage === pkg.id ? (
                    "Processing..."
                  ) : (
                    `Buy ${formatCredits(pkg.credits)} Credits`
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Info */}
        <div className="mt-6 p-4 bg-muted rounded-lg">
          <h4 className="font-semibold mb-2">About Credit Purchases</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Purchased credits never expire</li>
            <li>• Credits are used in addition to your monthly plan allocation</li>
            <li>• Secure payment processing via Stripe</li>
            <li>• Instant credit delivery after successful payment</li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
