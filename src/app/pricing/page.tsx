import { auth } from "@clerk/nextjs/server";
import { PricingTable } from "@/components/pricing/pricing-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const metadata = {
  title: "Pricing Plans | Video Editor",
  description: "Choose the perfect plan for your video creation needs",
};

export default async function PricingPage() {
  const { userId } = await auth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Select the perfect plan for your video creation needs. 
            All plans include access to our powerful video editor.
          </p>
        </div>

        {/* Pricing Table */}
        <PricingTable userId={userId} />

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-6">
            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                What are AI credits?
              </h3>
              <p className="text-muted-foreground">
                AI credits are used for AI-powered features like storytelling generation, 
                text-to-image, video generation, and image-to-video conversion. Each generation 
                typically uses 10 credit. Credits reset monthly and don't roll over to the next month.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                Can I upgrade or downgrade my plan?
              </h3>
              <p className="text-muted-foreground">
                Yes! You can upgrade or downgrade your plan at any time. 
                When upgrading, you&apos;ll get immediate access to new features. 
                When downgrading, changes take effect at the end of your billing period.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                What&apos;s included in the Free plan?
              </h3>
              <p className="text-muted-foreground">
                The Free plan includes 20 AI credits per month for trial AI generation, 
                AI storytelling, text-to-image, and basic AI video generation. To unlock 
                image-to-video, uploads, and social media features, upgrade to a paid plan.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                Do unused credits roll over?
              </h3>
              <p className="text-muted-foreground">
                No, credits reset at the beginning of each billing cycle. 
                We recommend choosing a plan that matches your monthly usage.
              </p>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-2">
                Can I cancel my subscription?
              </h3>
              <p className="text-muted-foreground">
                Yes, you can cancel your subscription at any time. You&apos;ll continue to have 
                access to your paid features until the end of your billing period.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center">
          <div className="border rounded-lg p-8 max-w-2xl mx-auto bg-card">
            <h2 className="text-2xl font-bold mb-4">
              Still have questions?
            </h2>
            <p className="text-muted-foreground mb-6">
              Not sure which plan is right for you? Start with our Free plan 
              and upgrade anytime as your needs grow.
            </p>
            {!userId ? (
              <Link href="/">
                <Button size="lg">
                  Get Started Free
                </Button>
              </Link>
            ) : (
              <Link href="/dashboard">
                <Button size="lg">
                  Go to Dashboard
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

