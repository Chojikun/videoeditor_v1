"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, Sparkles, Zap, Rocket, Star } from "lucide-react";
import { PLANS } from "@/lib/billing-constants";
import Link from "next/link";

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
  // const [billingInterval, setBillingInterval] = useState<"monthly" | "yearly">("monthly");

  const plans: PlanConfig[] = [
    {
      id: PLANS.FREE,
      name: "Free",
      description: "Perfect for getting started",
      price: "$0",
      priceDetail: "forever",
      icon: <Sparkles className="w-5 h-5" />,
      features: [
        { text: "3 video lists maximum", included: true },
        { text: "400 AI credits/month", included: true },
        { text: "Limited video editor", included: true },
        { text: "Community support", included: true },
        { text: "AI video generation", included: false },
        { text: "Video upload", included: false },
        { text: "Schedule upload", included: false },
        { text: "Unlimited video editor", included: false },
      ],
      cta: userId ? "Current Plan" : "Get Started",
      ctaVariant: "outline",
    },
    {
      id: PLANS.BASIC,
      name: "Basic",
      description: "Essential features for regular users",
      price: "$40",
      priceDetail: "per month",
      icon: <Zap className="w-5 h-5" />,
      badge: "Popular",
      badgeVariant: "default",
      features: [
        { text: "Unlimited video lists", included: true, highlight: true },
        { text: "600 AI credits/month", included: true, highlight: true },
        { text: "AI video generation", included: true, highlight: true },
        { text: "Video upload", included: true, highlight: true },
        { text: "Limited video editor", included: true },
        { text: "Email support", included: true },
        { text: "Schedule upload", included: false },
        { text: "Unlimited video editor", included: false },
      ],
      cta: "Upgrade to Basic",
      ctaVariant: "default",
      popular: true,
    },
    {
      id: PLANS.GROWTH,
      name: "Growth",
      description: "Advanced features for growing needs",
      price: "$90",
      priceDetail: "per month",
      icon: <Rocket className="w-5 h-5" />,
      features: [
        { text: "Unlimited video lists", included: true },
        { text: "800 AI credits/month", included: true, highlight: true },
        { text: "AI video generation", included: true },
        { text: "Video upload", included: true },
        { text: "Schedule upload", included: true, highlight: true },
        { text: "Unlimited video editor", included: true, highlight: true },
        { text: "Priority email support", included: true },
        { text: "Advanced effects & transitions", included: true, highlight: true },
      ],
      cta: "Upgrade to Growth",
      ctaVariant: "default",
    },
    {
      id: PLANS.PRO,
      name: "Pro",
      description: "Unlimited access to all features",
      price: "$120",
      priceDetail: "per month",
      icon: <Star className="w-5 h-5" />,
      badge: "Best Value",
      badgeVariant: "secondary",
      features: [
        { text: "Everything in Growth", included: true },
        { text: "1000 AI credits/month", included: true, highlight: true },
        { text: "AI video generation", included: true },
        { text: "Video upload", included: true },
        { text: "Schedule upload", included: true },
        { text: "Unlimited video editor", included: true },
        { text: "24/7 priority support", included: true, highlight: true },
        { text: "Priority processing", included: true, highlight: true },
        { text: "Advanced analytics", included: true, highlight: true },
      ],
      cta: "Upgrade to Pro",
      ctaVariant: "default",
    },
  ];

  return (
    <div className="space-y-8">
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

