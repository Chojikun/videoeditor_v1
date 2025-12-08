"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, Sparkles, Zap, Rocket, Star, Loader2 } from "lucide-react";
import { PLANS } from "@/lib/billing-constants";
import Link from "next/link";
import { updateSubscription } from "@/lib/actions/subscription-actions";
import { useRouter } from "next/navigation";
import { triggerSubscriptionRefresh } from "@/hooks/use-credits";

interface PricingTableProps {
  userId: string | null;
}

interface PlanFeature {
  text: string;
  included: boolean;
  highlight?: boolean;
}

interface PlanConfig {
  id: string;
  name: string;
  description: string;
  price: string;
  priceDetail: string;
  icon: React.ReactNode;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
  features: PlanFeature[];
  cta: string;
  ctaVariant?: "default" | "outline" | "secondary" | "ghost" | "destructive";
  popular?: boolean;
}

export function PricingTable({ userId }: PricingTableProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null);
  const router = useRouter();

  // Handle subscription upgrade
  const handleUpgrade = (planId: string) => {
    if (!userId) {
      // Redirect to sign-in if not authenticated
      router.push("/");
      return;
    }

    setError(null);
    setUpgradingPlan(planId);

    startTransition(async () => {
      try {
        const result = await updateSubscription({ plan: planId });

        if (result.success) {
          console.log("✅ Subscription upgraded successfully");
          
          // Trigger credit refresh event for all navigation components
          triggerSubscriptionRefresh();
          
          // Small delay to ensure MongoDB has updated
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Success - redirect to dashboard
          router.push("/dashboard");
        } else {
          setError(result.error || "Failed to update subscription");
          setUpgradingPlan(null);
        }
      } catch (error) {
        console.error("Upgrade error:", error);
        setError("An unexpected error occurred. Please try again.");
        setUpgradingPlan(null);
      }
    });
  };
  
  // const [billingInterval, setBillingInterval] = useState<"monthly" | "yearly">("monthly");

  const plans: PlanConfig[] = [
    {
      id: PLANS.FREE,
      name: "Free",
      description: "Entry point with limited features",
      price: "$0",
      priceDetail: "per month",
      icon: <Sparkles className="w-5 h-5" />,
      features: [
        { text: "20 AI credits/month for trial", included: true, highlight: true },
        { text: "AI generated storytelling", included: true },
        { text: "AI generated text to image", included: true },
        { text: "AI generated video", included: true },
        { text: "Trial AI video generation enabled", included: true },
        { text: "AI generated image to video", included: false },
        { text: "Upload your own Video and Images", included: false },
        { text: "Social Media Uploader", included: false },
        { text: "Scheduler for auto upload", included: false },
      ],
      cta: userId ? "Current Plan" : "Get Started",
      ctaVariant: "outline",
    },
    {
      id: PLANS.BASIC,
      name: "Basic",
      description: "Entry point for paid features",
      price: "$40",
      priceDetail: "per month",
      icon: <Zap className="w-5 h-5" />,
      badge: "Popular",
      badgeVariant: "default",
      features: [
        { text: "400 AI credits/month", included: true, highlight: true },
        { text: "AI generated storytelling", included: true },
        { text: "AI generated text to image", included: true },
        { text: "AI generated video", included: true },
        { text: "AI generated image to video", included: true, highlight: true },
        { text: "Suitable for individual creators", included: true },
        { text: "Upload your own Video and Images", included: false },
        { text: "Social Media Uploader", included: false },
        { text: "Scheduler for auto upload", included: false },
      ],
      cta: "Upgrade to Basic",
      ctaVariant: "default",
      popular: true,
    },
    {
      id: PLANS.GROWTH,
      name: "Growth",
      description: "For growing channels/businesses",
      price: "$90",
      priceDetail: "per month",
      icon: <Rocket className="w-5 h-5" />,
      features: [
        { text: "800 AI credits/month", included: true, highlight: true },
        { text: "AI generated storytelling", included: true },
        { text: "AI generated text to image", included: true },
        { text: "AI generated video", included: true },
        { text: "AI generated image to video", included: true },
        { text: "Upload your own Video and Images", included: true, highlight: true },
        { text: "More credits (800/month)", included: true },
        { text: "Social Media Uploader", included: false },
        { text: "Scheduler for auto upload", included: false },
      ],
      cta: "Upgrade to Growth",
      ctaVariant: "default",
    },
    {
      id: PLANS.PRO,
      name: "Pro",
      description: "Suitable for professionals and agencies",
      price: "$120",
      priceDetail: "per month",
      icon: <Star className="w-5 h-5" />,
      badge: "Best Value",
      badgeVariant: "secondary",
      features: [
        { text: "1000 AI credits/month", included: true, highlight: true },
        { text: "AI generated storytelling", included: true },
        { text: "AI generated text to image", included: true },
        { text: "AI generated video", included: true },
        { text: "AI generated image to video", included: true },
        { text: "Upload your own Video and Images", included: true },
        { text: "Social Media Uploader to YouTube, Instagram and TikTok", included: true, highlight: true },
        { text: "Scheduler to release automatic upload to YouTube, Instagram and TikTok", included: true, highlight: true },
      ],
      cta: "Upgrade to Pro",
      ctaVariant: "default",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Billing Toggle (Optional - can be removed if not needed) */}
      {/* <div className="flex justify-center mb-8">
        <div className="inline-flex items-center gap-2 p-1 bg-muted rounded-lg">
          <Button
            variant={billingInterval === "monthly" ? "default" : "ghost"}
            size="sm"
            onClick={() => setBillingInterval("monthly")}
          >
            Monthly
          </Button>
          <Button
            variant={billingInterval === "yearly" ? "default" : "ghost"}
            size="sm"
            onClick={() => setBillingInterval("yearly")}
          >
            Yearly
            <Badge variant="secondary" className="ml-2">Save 20%</Badge>
          </Button>
        </div>
      </div> */}

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => (
          <Card 
            key={plan.id} 
            className={`relative flex flex-col ${
              plan.popular ? "border-primary shadow-lg scale-105" : ""
            }`}
          >
            {plan.badge && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge variant={plan.badgeVariant}>{plan.badge}</Badge>
              </div>
            )}

            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  {plan.icon}
                </div>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
              </div>
              <CardDescription className="min-h-[40px]">
                {plan.description}
              </CardDescription>
              
              <div className="mt-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">/{plan.priceDetail}</span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex-1">
              <Separator className="mb-4" />
              
              <ul className="space-y-3">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    {feature.included ? (
                      <Check className={`w-5 h-5 shrink-0 mt-0.5 ${
                        feature.highlight ? "text-primary" : "text-green-600"
                      }`} />
                    ) : (
                      <div className="w-5 h-5 shrink-0 mt-0.5 text-muted-foreground">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </div>
                    )}
                    <span className={`text-sm ${
                      !feature.included ? "text-muted-foreground line-through" : ""
                    } ${feature.highlight ? "font-semibold" : ""}`}>
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>

            <CardFooter>
              {userId ? (
                // Authenticated user - show upgrade button
                plan.id === PLANS.FREE ? (
                  <Link href="/dashboard" className="w-full">
                    <Button 
                      variant={plan.ctaVariant} 
                      className="w-full"
                      size="lg"
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                ) : (
                  <Button 
                    variant={plan.ctaVariant} 
                    className="w-full"
                    size="lg"
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={isPending}
                  >
                    {isPending && upgradingPlan === plan.id ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Upgrading...
                      </>
                    ) : (
                      plan.cta
                    )}
                  </Button>
                )
              ) : (
                // Not authenticated - redirect to sign-in
                <Link href="/" className="w-full">
                  <Button 
                    variant={plan.ctaVariant} 
                    className="w-full"
                    size="lg"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Features Comparison Note */}
      <div className="text-center mt-12">
        <p className="text-sm text-muted-foreground">
          All plans include access to our core video editing features. 
          Upgrade anytime to unlock additional capabilities.
        </p>
      </div>
    </div>
  );
}

