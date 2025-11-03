"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Sparkles, TrendingUp, Calendar } from "lucide-react"
import { getUserCredits } from "@/lib/actions/credits"
import { formatCredits } from "@/lib/constants/credit-costs"

interface CreditBalanceProps {
  showDetails?: boolean;
  showPurchaseButton?: boolean;
  onPurchaseClick?: () => void;
}

export function CreditBalanceDisplay({ 
  showDetails = true,
  showPurchaseButton = true,
  onPurchaseClick 
}: CreditBalanceProps) {
  const [credits, setCredits] = useState<{
    current: number;
    planCredits: number;
    purchasedCredits: number;
    planType: string;
    usagePercentage?: number;
    nextReset?: Date;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCredits() {
      try {
        const result = await getUserCredits();
        if (result.success) {
          setCredits({
            current: result.data.credits,
            planCredits: result.data.planCredits,
            purchasedCredits: result.data.purchasedCredits,
            planType: result.data.planType,
            nextReset: result.data.nextResetDate,
          });
        }
      } catch (error) {
        console.error("Failed to fetch credits:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchCredits();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-24"></div>
            <div className="h-8 bg-muted rounded w-32"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!credits) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-sm text-muted-foreground">Unable to load credit balance</p>
        </CardContent>
      </Card>
    );
  }

  const planDisplayNames: Record<string, string> = {
    'free_user_plan': 'Free',
    'basic_plan': 'Basic',
    'growth_plan': 'Growth',
    'pro_plan': 'Pro',
  };

  const totalAllocated = credits.planCredits + credits.purchasedCredits;
  const usagePercentage = totalAllocated > 0 
    ? Math.round(((totalAllocated - credits.current) / totalAllocated) * 100)
    : 0;

  const isLowBalance = credits.current < 10;

  return (
    <Card className={isLowBalance ? "border-orange-500" : ""}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Credit Balance
          </CardTitle>
          <Badge variant="outline">
            {planDisplayNames[credits.planType] || credits.planType}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Balance */}
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-3xl font-bold">{formatCredits(credits.current)}</span>
            {isLowBalance && (
              <Badge variant="destructive" className="text-xs">
                Low Balance
              </Badge>
            )}
          </div>
          
          {showDetails && (
            <>
              <Progress value={100 - usagePercentage} className="h-2 mb-2" />
              
              <div className="text-xs text-muted-foreground space-y-1">
                <div className="flex justify-between">
                  <span>Plan Credits:</span>
                  <span className="font-medium">{formatCredits(credits.planCredits)}/month</span>
                </div>
                {credits.purchasedCredits > 0 && (
                  <div className="flex justify-between">
                    <span>Purchased:</span>
                    <span className="font-medium text-green-600">+{formatCredits(credits.purchasedCredits)}</span>
                  </div>
                )}
                {credits.nextReset && (
                  <div className="flex items-center justify-between mt-2 pt-2 border-t">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Next Reset:
                    </span>
                    <span className="font-medium">
                      {new Date(credits.nextReset).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Purchase Button */}
        {showPurchaseButton && (
          <Button 
            onClick={onPurchaseClick}
            variant={isLowBalance ? "default" : "outline"}
            className="w-full"
            size="sm"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Buy More Credits
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

