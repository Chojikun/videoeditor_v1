import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeftIcon, VideoIcon, SearchIcon } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container mx-auto p-6">
      <div className="max-w-md mx-auto mt-20">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <SearchIcon className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardTitle className="text-xl">Video List Not Found</CardTitle>
            <CardDescription>
              The video list you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to view it.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground text-center">
                This could happen if:
              </p>
              <ul className="text-xs text-muted-foreground space-y-1 pl-4">
                <li>• The video list was deleted</li>
                <li>• The link is incorrect</li>
                <li>• You don&apos;t have access to this list</li>
              </ul>
            </div>
            
            <div className="flex flex-col gap-2">
              <Link href="/dashboard">
                <Button className="w-full gap-2">
                  <ArrowLeftIcon className="h-4 w-4" />
                  Back to Dashboard
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" className="w-full gap-2">
                  <VideoIcon className="h-4 w-4" />
                  View All Video Lists
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
