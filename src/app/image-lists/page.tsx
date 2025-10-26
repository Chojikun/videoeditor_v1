import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, ImageIcon, Trash2, Download } from "lucide-react";
import { db } from "@/db";
import { GeneratedImage } from "@/db/image-schema";

export default async function ImageListsPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  // Connect to database
  await db();

  // Fetch all generated images for the user from GCP
  const userImages = await GeneratedImage.find({ userId })
    .sort({ createdAt: -1 })
    .lean()
    .exec();

  // Calculate total file size
  const totalSize = userImages.reduce((acc, img) => acc + (img.fileSize || 0), 0);
  const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(2);

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col space-y-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
        
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Image Lists</h1>
          <p className="text-muted-foreground">
            Manage your AI-generated images stored in Google Cloud Storage.
          </p>
        </div>
      </div>

      <Separator />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 max-w-4xl">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Images</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userImages.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSizeMB} MB</div>
          </CardContent>
        </Card>
      </div>

      {/* Images Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Your Generated Images</h2>
          <Link href="/text-to-image">
            <Button className="gap-2">
              <ImageIcon className="h-4 w-4" />
              Generate New Image
            </Button>
          </Link>
        </div>

        {userImages.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-12">
            <CardContent className="text-center space-y-4">
              <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto" />
              <div>
                <h3 className="text-lg font-semibold">No images yet</h3>
                <p className="text-muted-foreground">
                  Generate your first AI image to get started.
                </p>
              </div>
              <Link href="/text-to-image">
                <Button className="mt-4">Generate Image</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {userImages.map((image) => (
              <Card key={image._id.toString()} className="overflow-hidden group hover:shadow-lg transition-shadow">
                <div className="relative aspect-square">
                  <img
                    src={image.imageUrl || ''}
                    alt={image.prompt}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <a
                      href={image.imageUrl || ''}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                    >
                      <Button size="sm" variant="secondary" className="gap-2">
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                    </a>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-sm line-clamp-2">
                    {image.prompt}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {image.width && image.height && (
                      <span className="px-2 py-1 bg-gray-100 rounded">
                        {image.width}x{image.height}
                      </span>
                    )}
                    {image.imageSize && (
                      <span className="px-2 py-1 bg-gray-100 rounded">
                        {image.imageSize}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {new Date(image.createdAt).toLocaleDateString()}
                    </span>
                    {image.fileSize && (
                      <span>
                        {(image.fileSize / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    )}
                  </div>
                  {image.seed && (
                    <div className="text-xs text-muted-foreground">
                      Seed: {image.seed}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Info Card */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <p className="text-sm text-blue-900">
            <strong>Note:</strong> All images are stored securely in Google Cloud Storage and are accessible only to you. 
            You can download any image by hovering over it and clicking the Download button.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

