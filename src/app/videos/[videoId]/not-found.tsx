import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { VideoIcon, ArrowLeftIcon } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container mx-auto p-6 flex items-center justify-center min-h-[50vh]">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="space-y-4">
          <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center">
            <VideoIcon className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <CardTitle className="text-2xl">Video Not Found</CardTitle>
            <CardDescription className="mt-2">
              The video you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to view it.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            This could happen if:
          </p>
          <ul className="text-sm text-muted-foreground text-left space-y-1">
            <li>• The video was deleted</li>
            <li>• You don&apos;t have access to this video</li>
            <li>• The video ID is invalid</li>
          </ul>
          <div className="pt-4">
            <Button asChild className="gap-2">
              <Link href="/dashboard">
                <ArrowLeftIcon className="h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
