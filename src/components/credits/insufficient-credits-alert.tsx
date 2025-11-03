"use client"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AlertCircle, CreditCard, TrendingUp } from "lucide-react"
import Link from "next/link"

interface InsufficientCreditsAlertProps {
  required: number;
  available: number;
  operationName: string;
  onPurchaseClick?: () => void;
}

export function InsufficientCreditsAlert({
  required,
  available,
  operationName,
  onPurchaseClick,
}: InsufficientCreditsAlertProps) {
  const shortfall = required - available;

  return (
    <Alert variant="destructive" className="border-orange-500 bg-orange-50 dark:bg-orange-950">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Insufficient Credits</AlertTitle>
      <AlertDescription className="space-y-3">
        <p>
          You need <strong>{required} credits</strong> for {operationName}, but you only have{" "}
          <strong>{available} credits</strong> available.
        </p>
        <p className="text-sm">
          Shortfall: <strong className="text-orange-600">{shortfall} credits</strong>
        </p>
        
        <div className="flex gap-2 mt-4">
          <Button 
            size="sm" 
            onClick={onPurchaseClick}
            className="flex-1"
          >
            <CreditCard className="h-4 w-4 mr-2" />
            Buy Credits
          </Button>
          <Link href="/pricing" className="flex-1">
            <Button size="sm" variant="outline" className="w-full">
              <TrendingUp className="h-4 w-4 mr-2" />
              Upgrade Plan
            </Button>
          </Link>
        </div>
      </AlertDescription>
    </Alert>
  );
}

