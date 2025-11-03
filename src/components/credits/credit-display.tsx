"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { getUserCredits, getCreditUsageStats } from "@/lib/actions/credits"
import { Loader2, Sparkles, TrendingUp, Calendar, DollarSign } from "lucide-react"

/**
 * Credit Display Component
 * 
 * Shows user's current credit balance, usage, and plan information
 * Displays progress bar, plan badge, and next reset date
 */

interface CreditData {
  credits: number;
  planCredits: number;
  purchasedCredits: number;
  planType: string;
  creditsUsed: number;
  totalCreditsUsed: number;
  nextResetDate: Date;
  usagePercentage: number;
}

const PLAN_COLORS = {
  free_user_plan: "bg-gray-500",
  basic_plan: "bg-blue-500",
  growth_plan: "bg-purple-500",
  pro_plan: "bg-yellow-500",
} as const;

const PLAN_NAMES = {
  free_user_plan: "Free",
  basic_plan: "Basic",
  growth_plan: "Growth",
  pro_plan: "Pro",
} as const;

export function CreditDisplay() {
  const [loading, setLoading] = useState(true);
  const [creditData, setCreditData] = useState<CreditData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCreditData();
  }, []);

  async function loadCreditData() {
    try {
      setLoading(true);
      const result = await getCreditUsageStats();
      
      if (result.success) {
        setCreditData({
          credits: result.data.current,
          planCredits: result.data.planCredits,
          purchasedCredits: result.data.purchasedCredits,
          planType: result.data.planType,
          creditsUsed: result.data.used,
          totalCreditsUsed: result.data.totalUsed,
          nextResetDate: new Date(result.data.nextReset),
          usagePercentage: result.data.usagePercentage,
        });
      }
    } catch (err) {
      setError("Failed to load credit information");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-40">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (error || !creditData) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-red-600">{error || "Failed to load credits"}</p>
        </CardContent>
      </Card>
    );
  }

  const planColor = PLAN_COLORS[creditData.planType as keyof typeof PLAN_COLORS] || "bg-gray-500";
  const planName = PLAN_NAMES[creditData.planType as keyof typeof PLAN_NAMES] || "Unknown";

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">AI Credits</CardTitle>
          <Badge className={`${planColor} text-white`}>
            {planName} Plan
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Balance */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-medium">Available Credits</span>
            </div>
            <span className="text-2xl font-bold">{creditData.credits}</span>
          </div>
          
          {/* Progress Bar */}
          <Progress value={creditData.usagePercentage} className="h-2" />
          
          <p className="text-xs text-muted-foreground">
            {creditData.creditsUsed} used of {creditData.planCredits + creditData.purchasedCredits} total
          </p>
        </div>

        {/* Credit Breakdown */}
        <div className="grid grid-cols-2 gap-4 pt-2 border-t">
          <div>
            <p className="text-xs text-muted-foreground">Plan Credits</p>
            <p className="text-sm font-semibold">{creditData.planCredits}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Purchased</p>
            <p className="text-sm font-semibold text-green-600">
              +{creditData.purchasedCredits}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-2 pt-2 border-t">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <TrendingUp className="h-3 w-3" />
            <span>Total used: {creditData.totalCreditsUsed}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>
              Resets: {creditData.nextResetDate.toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Low Credit Warning */}
        {creditData.credits < 10 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
            <p className="text-xs font-medium text-yellow-800">
              ⚠️ Low on credits! Purchase more or upgrade your plan.
            </p>
          </div>
        )}

        {/* Action Button */}
        <Button 
          variant="outline" 
          className="w-full" 
          size="sm"
          onClick={() => window.location.href = '/dashboard/credits'}
        >
          <DollarSign className="h-4 w-4 mr-2" />
          Manage Credits
        </Button>
      </CardContent>
    </Card>
  );
}

