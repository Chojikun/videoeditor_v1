import { auth } from "@clerk/nextjs/server";
import { Badge } from "@/components/ui/badge";
import { ZapIcon } from "lucide-react";
import { getUserPlan } from "@/lib/feature-access";
import { getPlanName } from "@/lib/billing-constants";

export async function HeaderPlanStatus() {
  const { userId } = await auth();
  
  if (!userId) {
    return null;
  }

  const userPlan = await getUserPlan();

  return (
    <Badge 
      variant="outline" 
      className="px-3 py-1.5 bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200 text-violet-700 font-medium"
    >
      <ZapIcon className="h-3 w-3 mr-1" />
      {getPlanName(userPlan)} Plan
    </Badge>
  );
}

