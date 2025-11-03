import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ZapIcon } from "lucide-react";
import { getUserPlan, getFeatureAccessSummary } from "@/lib/feature-access";
import { getPlanName, PLANS } from "@/lib/billing-constants";

export async function HeaderPlanStatus() {
  const { userId } = await auth();
  
  if (!userId) {
    return null;
  }

  const userPlan = await getUserPlan();
  const featureAccess = await getFeatureAccessSummary();

  return (
    <div className="flex items-center gap-3">
      <Badge 
        variant="outline" 
        className="px-3 py-1.5 bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200 text-violet-700 font-medium"
      >
        <ZapIcon className="h-3 w-3 mr-1" />
        {getPlanName(userPlan)} Plan
      </Badge>
      <Link href="/pricing">
        <Button 
          variant="ghost" 
          size="sm"
          className="gap-2"
        >
          <span className="text-sm">View Plans</span>
        </Button>
      </Link>
    </div>
  );
}

